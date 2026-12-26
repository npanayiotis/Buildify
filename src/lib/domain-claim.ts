import "server-only";
import { createHmac } from "node:crypto";
import { resolveTxt } from "node:dns/promises";
import { and, eq, inArray, isNotNull, isNull, lt, or } from "drizzle-orm";
import { db, sites, type Site } from "@/lib/db";
import { emailButton, emailEnabled, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { helpPs } from "@/lib/email-blocks";
import { env, vercelEnabled } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { republishIfLive } from "@/lib/publish";
import { userT } from "@/lib/i18n/owner";
import { pairOf, registrable } from "@/lib/domains";
import * as vercel from "@/lib/vercel";

/**
 * Who a domain belongs to. Typing a domain into Syrvane proves nothing; only its DNS does, because only
 * whoever controls the domain at its provider can change it. So:
 * - a domain whose DNS never points to the site is released after PENDING_DAYS, and
 * - someone else can take a domain that another site holds by adding a TXT record only the domain's controller can add.
 */
export const PENDING_DAYS = 3;

const secret = () => process.env.CRON_SECRET || process.env.STRIPE_WEBHOOK_SECRET || "syrvane-dev-only";

/** The TXT record that proves the domain is the owner's: tied to the site that wants it. */
export function claimRecord(siteId: string, domain: string) {
  const root = registrable(domain);
  const token = createHmac("sha256", secret()).update(`claim:${siteId}:${root}`).digest("base64url").slice(0, 32);
  return { host: `_syrvane.${root}`, name: "_syrvane", value: `syrvane-verify=${token}` };
}

export async function hasClaimRecord(siteId: string, domain: string) {
  const { host, value } = claimRecord(siteId, domain);
  try {
    const records = await Promise.race([
      resolveTxt(host),
      new Promise<never>((_, r) => setTimeout(() => r(new Error("timeout")), 5000)),
    ]);
    return records.some((parts) => parts.join("").trim() === value);
  } catch {
    return false;
  }
}

/** The other sites holding this domain or its www / non-www pair. */
export async function holdersOf(domain: string, exceptSiteId: string) {
  const pair = pairOf(domain);
  const rows = await db.query.sites.findMany({ where: inArray(sites.customDomain, [domain, ...(pair ? [pair] : [])]) });
  return rows.filter((s) => s.id !== exceptSiteId);
}

/** Takes the domain off a site: off its hosting project, back to its built-in address, pages rebuilt with that address. */
export async function releaseDomain(site: Site) {
  if (!site.customDomain) return;
  if (site.vercelProjectId && vercelEnabled()) {
    await vercel.removeDomain(site.vercelProjectId, site.customDomain);
    const pair = pairOf(site.customDomain);
    if (pair) await vercel.removeDomain(site.vercelProjectId, pair);
  }
  await db
    .update(sites)
    .set({
      customDomain: null,
      domainAddedAt: null,
      domainVerifiedAt: null,
      liveUrl: site.vercelProjectId ? `https://${vercel.projectNameFor(site.slug)}.vercel.app` : site.liveUrl,
    })
    .where(eq(sites.id, site.id));
  await republishIfLive(site.id).catch((e) => console.error("republish after domain release failed", site.id, e));
}

type Reason = "expired" | "claimed";

async function tellOwner(site: Site, domain: string, reason: Reason) {
  if (!emailEnabled()) return;
  const to = await ownerEmail(site);
  if (!to) return;
  const { t, locale } = await userT(site.userId);
  const p = (s: string) => `<p style="margin:0 0 14px">${s}</p>`;
  const d = `<strong>${escapeHtml(domain)}</strong>`;
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const subject =
    reason === "expired"
      ? t("Το domain {domain} αποσυνδέθηκε", { domain })
      : t("Το domain {domain} συνδέθηκε σε άλλη σελίδα", { domain });
  const body =
    reason === "expired"
      ? p(t("Συνδέσατε το {domain} στη σελίδα {name}, αλλά οι ρυθμίσεις DNS δεν έγιναν μέσα σε {days} μέρες, οπότε το αποσυνδέσαμε.", { domain: d, name, days: String(PENDING_DAYS) })) +
        p(t("Η σελίδα σας λειτουργεί κανονικά στη δική μας διεύθυνση. Όταν είστε έτοιμοι, συνδέστε ξανά το domain από τις Ρυθμίσεις και προσθέστε αμέσως τις εγγραφές DNS που σας δείχνουμε."))
      : p(t("Ο κάτοχος του {domain} απέδειξε από τις ρυθμίσεις DNS του ότι το domain του ανήκει, και το συνέδεσε στη δική του σελίδα. Γι' αυτό αφαιρέθηκε από τη σελίδα σας {name}.", { domain: d, name })) +
        p(t("Η σελίδα σας λειτουργεί κανονικά στη δική μας διεύθυνση. Αν το domain είναι δικό σας, ελέγξτε ποιος έχει πρόσβαση στον λογαριασμό σας εκεί που το αγοράσατε, και γράψτε μας."));
  const html = emailLayout(subject, body + emailButton(`${env.appUrl}/dashboard/sites/${site.id}/settings`, t("Ρυθμίσεις σελίδας")) + helpPs(t), "Syrvane", { lang: locale });
  await sendEmail({ to, subject, html, replyTo: env.supportEmail }).catch((e) => console.error("domain email failed", site.id, e));
}

export async function releaseAndTell(site: Site, reason: Reason) {
  const domain = site.customDomain;
  if (!domain) return;
  await releaseDomain(site);
  await tellOwner(site, domain, reason);
}

/** Records the first time the domain's DNS points to the site; from then on it's no longer "pending". */
export async function markVerified(siteId: string) {
  await db.update(sites).set({ domainVerifiedAt: new Date() }).where(and(eq(sites.id, siteId), isNull(sites.domainVerifiedAt)));
}

/** Daily: domains whose DNS still doesn't point here after PENDING_DAYS are released, so nobody can hold a domain that isn't theirs. */
export async function releaseStaleDomains() {
  if (!vercelEnabled()) return { checked: 0, verified: 0, released: 0 };
  const cutoff = new Date(Date.now() - PENDING_DAYS * 86400_000);
  const rows = await db.query.sites.findMany({
    where: and(isNotNull(sites.customDomain), isNull(sites.domainVerifiedAt), or(isNull(sites.domainAddedAt), lt(sites.domainAddedAt, cutoff))),
  });
  let verified = 0;
  let released = 0;
  for (const site of rows) {
    if (!site.domainAddedAt) {
      // Connected before this rule: the clock starts now.
      await db.update(sites).set({ domainAddedAt: new Date() }).where(eq(sites.id, site.id));
      continue;
    }
    const status = site.vercelProjectId ? await vercel.domainStatus(site.vercelProjectId, site.customDomain!).catch(() => null) : null;
    // Hosting can't be reached: try again tomorrow rather than take a working domain away.
    if (site.vercelProjectId && !status) continue;
    if (status?.verified && !status.misconfigured) {
      await markVerified(site.id);
      verified++;
      continue;
    }
    await releaseAndTell(site, "expired");
    released++;
  }
  return { checked: rows.length, verified, released };
}

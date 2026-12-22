import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, isNotNull, isNull, lt } from "drizzle-orm";
import { db, partnerCommissions, partnerPayouts, partners, sessions, siteMembers, sites, users } from "@/lib/db";
import { emailEnabled, emailLayout, sendEmail } from "@/lib/email";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { hashPassword } from "@/lib/auth";
import { suspendSite } from "@/lib/publish";
import { stripe } from "@/lib/stripe";
import * as vercel from "@/lib/vercel";

/** How long a closed account stays in the archive (restorable through Support) before it is erased. */
export const ACCOUNT_KEEP_DAYS = 90;

/** The word the owner types to confirm closing, in the language they see. */
export const CONFIRM_WORD = { el: "ΚΛΕΙΣΙΜΟ", en: "CLOSE" } as const;

const p = (s: string) => `<p style="margin:0 0 14px">${s}</p>`;

export const purgeDate = (archivedAt: Date) => new Date(archivedAt.getTime() + ACCOUNT_KEEP_DAYS * 86400_000);

/**
 * The owner closes the account. Everything stops at once, nothing is deleted yet:
 * subscriptions are cancelled (no more charges), every site goes offline,
 * team members lose access, the partner link stops earning, all sign-ins end,
 * and the account moves to the archive for ACCOUNT_KEEP_DAYS.
 */
export async function closeAccount(userId: string, lang: "el" | "en" = "el") {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user || user.archivedAt) return;
  const owned = await db.query.sites.findMany({ where: eq(sites.userId, userId) });

  for (const site of owned) {
    if (site.stripeSubscriptionId && billingEnabled()) {
      await stripe()
        .subscriptions.cancel(site.stripeSubscriptionId)
        .catch((e) => console.error("close account: cancel subscription failed", site.id, e));
    }
    if (site.status === "live" || site.status === "failed" || site.status === "deploying") {
      await suspendSite(site.id).catch((e) => console.error("close account: suspend failed", site.id, e));
    }
    await db
      .update(sites)
      .set({
        status: site.status === "draft" ? "draft" : "suspended",
        subscriptionStatus: site.subscriptionStatus === "none" ? "none" : "canceled",
        cancelAtPeriodEnd: false,
        trialEndsAt: null,
        previewToken: null,
      })
      .where(eq(sites.id, site.id));
    // Team members of this owner's sites lose access.
    await db.delete(siteMembers).where(eq(siteMembers.siteId, site.id));
  }
  // The owner's own places on other people's teams.
  await db.delete(siteMembers).where(eq(siteMembers.userId, userId));
  await db.update(partners).set({ status: "paused" }).where(eq(partners.userId, userId));

  const now = new Date();
  await db.update(users).set({ archivedAt: now, emailOptOut: true }).where(eq(users.id, userId));
  await db.delete(sessions).where(eq(sessions.userId, userId));

  if (emailEnabled()) {
    const en = lang === "en";
    const day = new Intl.DateTimeFormat(en ? "en-GB" : "el-GR", { day: "numeric", month: "long", year: "numeric" }).format(purgeDate(now));
    const subject = en ? "Your Syrvane account is closed" : "Ο λογαριασμός σας στη Syrvane έκλεισε";
    const body = en
      ? p("Your account is closed. Your subscriptions are cancelled, so there will be no more charges, and your sites are offline.") +
        p(`Everything is kept in the archive until <strong>${day}</strong>. Until then you can get it all back by replying to this email. After that date your sites and personal data are deleted for good. Invoices stay with Stripe for as long as tax law requires.`)
      : p("Ο λογαριασμός σας έκλεισε. Οι συνδρομές ακυρώθηκαν, οπότε δεν θα υπάρξει άλλη χρέωση, και οι σελίδες σας είναι offline.") +
        p(`Όλα φυλάσσονται στο αρχείο μέχρι τις <strong>${day}</strong>. Ως τότε μπορείτε να τα πάρετε όλα πίσω απαντώντας σε αυτό το email. Μετά από αυτή την ημερομηνία οι σελίδες και τα προσωπικά σας δεδομένα διαγράφονται οριστικά. Τα τιμολόγια μένουν στο Stripe όσο ορίζει η φορολογική νομοθεσία.`);
    await sendEmail({ to: user.email, subject, html: emailLayout(subject, body), replyTo: env.supportEmail }).catch(() => undefined);
  }
}

/** Admin brings an archived account back. Sites stay offline until the owner publishes and pays again. */
export async function restoreAccount(userId: string) {
  await db
    .update(users)
    .set({ archivedAt: null, emailOptOut: false })
    .where(and(eq(users.id, userId), isNotNull(users.archivedAt), isNull(users.purgedAt)));
  await db.update(partners).set({ status: "active" }).where(eq(partners.userId, userId));
}

/**
 * Runs once a day. Accounts archived longer than ACCOUNT_KEEP_DAYS are erased:
 * sites (with pages, photos, messages, orders) are deleted and the person's details are removed.
 * Payment records stay (anonymous) for the accounts, and a partner's payout history stays as tax law requires.
 */
export async function purgeArchivedAccounts(now = new Date()) {
  const cutoff = new Date(now.getTime() - ACCOUNT_KEEP_DAYS * 86400_000);
  const due = await db.query.users.findMany({
    where: and(isNotNull(users.archivedAt), isNull(users.purgedAt), lt(users.archivedAt, cutoff)),
    columns: { id: true },
  });
  for (const { id } of due) {
    const owned = await db.query.sites.findMany({ where: eq(sites.userId, id), columns: { id: true, vercelProjectId: true } });
    for (const site of owned) {
      if (vercelEnabled() && site.vercelProjectId) {
        await vercel.deleteProject(site.vercelProjectId).catch((e) => console.error("purge: delete project failed", site.id, e));
      }
      await db.delete(sites).where(eq(sites.id, site.id));
    }
    const partner = await db.query.partners.findFirst({ where: eq(partners.userId, id), columns: { id: true } });
    if (partner) {
      const [hasCommission] = await db.select({ id: partnerCommissions.id }).from(partnerCommissions).where(eq(partnerCommissions.partnerId, partner.id)).limit(1);
      const [hasPayout] = await db.select({ id: partnerPayouts.id }).from(partnerPayouts).where(eq(partnerPayouts.partnerId, partner.id)).limit(1);
      if (!hasCommission && !hasPayout) await db.delete(partners).where(eq(partners.id, partner.id));
    }
    await db
      .update(users)
      .set({
        email: `deleted+${id}@syrvane.invalid`,
        name: null,
        passwordHash: await hashPassword(randomBytes(24).toString("base64url")),
        stripeCustomerId: null,
        utmSource: null,
        utmMedium: null,
        utmCampaign: null,
        refCode: null,
        referrer: null,
        landingPath: null,
        purgedAt: now,
      })
      .where(eq(users.id, id));
  }
  return due.length;
}

/** Message for someone trying to sign in, reset a password or sign up with a closed account's email. */
export const CLOSED_MESSAGE = "Αυτός ο λογαριασμός έχει κλείσει. Για να τον επαναφέρετε, γράψτε στην υποστήριξη.";


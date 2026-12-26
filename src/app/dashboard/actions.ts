"use server";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { requireUser } from "@/lib/auth";
import { db, formSubmissions, pages, sites, users } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { canPublish, canUseCustomDomain, hasActiveSubscription, publishSite, republishIfLive, TRIAL_DAYS, trialNeedsVerifiedEmail } from "@/lib/publish";
import { domainRegistered, pairOf, registrable } from "@/lib/domains";
import { claimRecord, hasClaimRecord, holdersOf, releaseAndTell } from "@/lib/domain-claim";
import { nameKey } from "@/lib/utils";
import { canDiscard, createSiteFromTemplate, getOwnedSite } from "@/lib/sites";
import { customerFor, priceFor, stripe } from "@/lib/stripe";
import { subscriptionWithdrawalUntil, withdrawSubscription } from "@/lib/subscription-withdrawal";
import * as vercel from "@/lib/vercel";
import { purgeSiteCache } from "@/lib/site-cache";
import { deleteUploads, safeUploadsOnlyIn } from "@/lib/site-uploads";
import { isAdminUser, isTemplateSellable } from "@/lib/platform";
import { getTemplate } from "@/templates";
import { SAMPLE_TEXT, sampleLeftovers } from "@/lib/sample-check";
import { countsTowardLimit, isPlanId, PLANS, planFor, type Interval, type PlanId } from "@/lib/plans";
import { getLocale, getT } from "@/lib/i18n/server";

/** `verify`: the action needs a confirmed email first (the UI offers to send the link again). */
export type ActionState =
  | { error?: string; ok?: string; verify?: boolean; warn?: string[]; claim?: { domain: string; host: string; name: string; value: string } }
  | undefined;

/** After publishing: sample reviews, team names or numbers from the template that would read as false claims. */
async function sampleWarnings(site: { id: string; templateId: string }, t: (s: string) => string) {
  const sitePages = await db.select({ path: pages.path, title: pages.title, draft: pages.draft }).from(pages).where(eq(pages.siteId, site.id));
  return sampleLeftovers(site.templateId, sitePages).map((l) => `${t(l.pageTitle)}: ${t(SAMPLE_TEXT[l.kind])}`);
}

const digitsOnly = (v: string) => v.replace(/\D/g, "");

const NAME_TAKEN = "Υπάρχει ήδη σελίδα με αυτό το όνομα. Προσθέστε κάτι που σας ξεχωρίζει, π.χ. την πόλη ή το είδος της επιχείρησης (Elena Beauty Λεμεσός).";

/** Two sites can't share a name: "Έλενα Beauty" and "elena beauty" count as the same. */
async function nameTaken(name: string, exceptSiteId?: string) {
  const key = nameKey(name);
  if (!key) return false;
  const row = await db.query.sites.findFirst({ where: eq(sites.nameKey, key), columns: { id: true } });
  return Boolean(row && row.id !== exceptSiteId);
}

function isUniqueViolation(e: unknown, constraint: string) {
  const err = (e as { cause?: { code?: string; constraint?: string } })?.cause ?? (e as { code?: string; constraint?: string });
  return err?.code === "23505" && err.constraint === constraint;
}

export async function createSite(_: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  const templateId = String(form.get("templateId") ?? "");
  if (name.length < 2) return { error: t("Γράψτε ένα όνομα για τη σελίδα (π.χ. το όνομα της επιχείρησης).") };
  if (await nameTaken(name.slice(0, 80))) return { error: t(NAME_TAKEN) };
  if (!getTemplate(templateId) || !(await isTemplateSellable(templateId))) return { error: t("Επιλέξτε ένα template.") };
  const plan = String(form.get("plan") ?? "");
  const interval = form.get("interval") === "year" ? "year" : "month";
  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max) || undefined;
  const email = text("email", 200);
  if (email && !z.string().email().safeParse(email).success) return { error: t("Το email δεν είναι σωστό.") };
  const phone = text("phone", 40);
  if (phone && digitsOnly(phone).length < 6) return { error: t("Το τηλέφωνο δεν είναι σωστό.") };
  const brand = text("brand", 7);
  const logo = text("logoUrl", 500);
  const info = {
    phone,
    email,
    address: text("address", 200),
    hours: text("hours", 300),
    brand: brand && /^#[0-9a-f]{6}$/i.test(brand) ? brand : undefined,
    // Only logos uploaded through our own upload: Vercel Blob or /media on this server.
    logoUrl: logo && (/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(logo) || logo.startsWith(`${env.appUrl}/media/`)) ? logo : undefined,
  };
  // The platform admin makes sites without paying: they work like a subscription, on the plan chosen (E-shop if none).
  const admin = isAdminUser(user);
  let site: Awaited<ReturnType<typeof createSiteFromTemplate>>;
  try {
    site = await createSiteFromTemplate(user.id, templateId, name.slice(0, 80), { plan: isPlanId(plan) ? plan : admin ? "business" : null, interval }, info);
  } catch (e) {
    // Two people creating the same name at the same moment: the database lets only one through.
    if (isUniqueViolation(e, "sites_name_key_unique")) return { error: t(NAME_TAKEN) };
    throw e;
  }
  if (admin) await db.update(sites).set({ settings: { ...(site.settings ?? {}), complimentary: true } }).where(eq(sites.id, site.id));
  redirect(`/editor/${site.id}`);
}

export async function publish(siteId: string): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (!canPublish(site)) return { error: t("Χρειάζεται ενεργή συνδρομή για να δημοσιευτεί η σελίδα.") };
  try {
    const { url } = await publishSite(site.id);
    revalidatePath(`/dashboard/sites/${siteId}`);
    const warn = await sampleWarnings(site, t).catch(() => []);
    return warn.length ? { ok: url, warn } : { ok: url };
  } catch (e) {
    revalidatePath(`/dashboard/sites/${siteId}`);
    return { error: `${t("Η δημοσίευση απέτυχε:")} ${e instanceof Error ? e.message : t("άγνωστο σφάλμα")}` };
  }
}

/** Sends the customer to Stripe Checkout for the chosen plan; the webhook publishes the site once paid. */
/**
 * Sends the owner to Stripe's secure payment page for a plan. After paying, Stripe charges the card
 * automatically every month (or year) and tells us through the webhook; the site can then be published.
 */
export async function startCheckout(siteId: string, planId: PlanId, interval: Interval = "month") {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const plan = PLANS[planId];
  if (!billingEnabled() || !plan) redirect(`/dashboard/sites/${siteId}`);
  const customer = await customerFor(user);
  const price = await priceFor(plan.id, interval === "year" ? "year" : "month");
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price, quantity: 1 }],
    subscription_data: {
      metadata: { siteId: site.id, userId: user.id, plan: plan.id },
      // Optional: a Stripe tax rate (e.g. Cyprus VAT 19%, inclusive) so invoices show the VAT line.
      ...(process.env.STRIPE_TAX_RATE_ID ? { default_tax_rates: [process.env.STRIPE_TAX_RATE_ID] } : {}),
    },
    metadata: { siteId: site.id, plan: plan.id },
    billing_address_collection: "auto",
    customer_update: { address: "auto", name: "auto" },
    tax_id_collection: { enabled: true },
    locale: await getLocale(), // Stripe Checkout speaks el, en and ru
    allow_promotion_codes: true,
    success_url: `${env.appUrl}/dashboard/sites/${site.id}?checkout=success`,
    cancel_url: `${env.appUrl}/dashboard/sites/${site.id}?checkout=cancelled`,
  });
  redirect(session.url!);
}

/** Switches plan. With an active subscription the price is swapped (prorated); without billing it just sets the plan. */
export async function changePlan(siteId: string, planId: PlanId, interval?: Interval): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const plan = PLANS[planId];
  if (!plan) return { error: t("Άγνωστο πακέτο.") };
  const wantInterval: Interval = interval ?? (site.billingInterval === "year" ? "year" : "month");
  if (plan.id === site.plan && wantInterval === site.billingInterval) return { ok: t("Είστε ήδη σε αυτό το πακέτο.") };

  const pageCount = (await db.select({ path: pages.path }).from(pages).where(eq(pages.siteId, site.id))).filter((p) => countsTowardLimit(p.path)).length;
  if (pageCount > plan.maxPages) {
    return { error: t("Το πακέτο {plan} επιτρέπει έως {max} σελίδες. Διαγράψτε πρώτα {n} σελίδες.", { plan: t(plan.name), max: plan.maxPages, n: pageCount - plan.maxPages }) };
  }

  if (billingEnabled() && site.stripeSubscriptionId) {
    const sub = await stripe().subscriptions.retrieve(site.stripeSubscriptionId);
    // A cancelled subscription can't be changed: the owner subscribes again from the plans page.
    if (sub.status === "canceled" || sub.status === "incomplete_expired") return { error: t("Η συνδρομή έχει λήξει. Ενεργοποιήστε τη ξανά από τα πακέτα.") };
    try {
      await stripe().subscriptions.update(sub.id, {
        items: [{ id: sub.items.data[0].id, price: await priceFor(plan.id, wantInterval) }],
        proration_behavior: "create_prorations",
        metadata: { ...sub.metadata, plan: plan.id },
      });
    } catch (e) {
      console.error("plan change failed", e);
      return { error: t("Το Stripe δεν δέχτηκε την αλλαγή. Δοκιμάστε ξανά ή επικοινωνήστε μαζί μας.") };
    }
  } else if (billingEnabled() && !site.settings?.complimentary) {
    // No subscription yet: the plan is chosen at checkout.
    return { error: t("Ενεργοποιήστε πρώτα τη συνδρομή.") };
  }
  await db.update(sites).set({ plan: plan.id, billingInterval: wantInterval }).where(eq(sites.id, site.id));
  // Apply the new plan's features (badge, WhatsApp, analytics) to the live site right away.
  if (site.status === "live") await publishSite(site.id).catch(() => undefined);
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Το πακέτο άλλαξε σε {plan}.", { plan: t(plan.name) }) };
}

const settingsSchema = z.object({
  gaId: z.string().trim().regex(/^(G-[A-Z0-9]{4,20})?$/i).optional(),
  metaPixelId: z.string().trim().regex(/^(\d{6,20})?$/).optional(),
  notifyEmail: z.union([z.literal(""), z.string().trim().email()]).optional(),
  // Accepts the code alone or the whole <meta name="google-site-verification" content="..."> tag.
  googleVerification: z
    .string()
    .trim()
    .transform((v) => v.match(/content=["']([^"']+)["']/)?.[1] ?? v)
    .pipe(z.string().regex(/^[\w-]{0,100}$/))
    .optional(),
});

export async function saveIntegrations(siteId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  const plan = planFor(site.plan);
  const parsed = settingsSchema.safeParse({
    gaId: form.get("gaId") ?? undefined,
    metaPixelId: form.get("metaPixelId") ?? undefined,
    notifyEmail: form.get("notifyEmail") ?? undefined,
    googleVerification: form.get("googleVerification") ?? undefined,
  });
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0]);
    return {
      error:
        field === "gaId"
          ? t("Το Google Analytics ID πρέπει να είναι της μορφής G-XXXXXXX.")
          : field === "metaPixelId"
            ? t("Το Meta Pixel ID αποτελείται μόνο από αριθμούς.")
            : field === "googleVerification"
              ? t("Επικολλήστε τον κωδικό επιβεβαίωσης του Google Search Console (μέθοδος «Ετικέτα HTML»).")
              : t("Μη έγκυρο email."),
    };
  }
  const settings = { ...site.settings };
  if (plan.analytics) {
    settings.gaId = parsed.data.gaId?.toUpperCase() || undefined;
    settings.metaPixelId = parsed.data.metaPixelId || undefined;
  }
  if (plan.emailNotifications) settings.notifyEmail = parsed.data.notifyEmail || undefined;
  if (parsed.data.googleVerification !== undefined) settings.googleVerification = parsed.data.googleVerification || undefined;
  await db.update(sites).set({ settings }).where(eq(sites.id, site.id));
  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Αποθηκεύτηκε.") };
}

/** Google reviews: the link to write a review, and whether customers get one email asking for it. */
export async function saveReviews(siteId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  const raw = String(form.get("reviewUrl") ?? "").trim();
  let reviewUrl: string | undefined;
  if (raw) {
    try {
      const u = new URL(raw);
      if (u.protocol !== "https:") throw new Error("https");
      reviewUrl = u.toString();
    } catch {
      return { error: t("Επικολλήστε ολόκληρο τον σύνδεσμο κριτικής, που ξεκινά με https://") };
    }
  }
  const reviewAsk = form.get("reviewAsk") === "on";
  if (reviewAsk && !reviewUrl) return { error: t("Για τα αυτόματα email χρειάζεται πρώτα ο σύνδεσμος κριτικής.") };
  await db.update(sites).set({ settings: { ...site.settings, reviewUrl, reviewAsk: reviewAsk || undefined } }).where(eq(sites.id, site.id));
  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Αποθηκεύτηκε.") };
}

export async function openBillingPortal(siteId: string) {
  const t = await getT();
  const user = await requireUser();
  await getOwnedSite(user.id, siteId, "owner");
  const customer = await customerFor(user);
  const session = await stripe().billingPortal.sessions.create({
    customer,
    return_url: `${env.appUrl}/dashboard/sites/${siteId}`,
  });
  redirect(session.url);
}

const domainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((d) => d.replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
  .pipe(z.string().regex(/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/, "Μη έγκυρο domain"));

export async function connectDomain(siteId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const parsed = domainSchema.safeParse(form.get("domain"));
  if (!parsed.success) return { error: t(parsed.error.issues[0]?.message ?? "Μη έγκυρο domain") };
  if (!planFor(site.plan).customDomain) return { error: t("Το δικό σας domain είναι διαθέσιμο σε όλα τα πακέτα.") };
  if (!canUseCustomDomain(site)) return { error: t("Το δικό σας domain συνδέεται μόλις ενεργοποιήσετε τη συνδρομή. Στη δωρεάν εβδομάδα η σελίδα μένει στη διεύθυνση της Syrvane.") };
  if (!vercelEnabled()) return { error: t("Τα δικά σας domains χρειάζονται ρύθμιση Vercel στον server.") };
  if (!site.vercelProjectId) return { error: t("Δημοσιεύστε πρώτα τη σελίδα και μετά συνδέστε domain.") };
  const domain = parsed.data;
  if (/(^|\.)(vercel\.app|syrvane\.[a-z]+)$/.test(domain)) return { error: t("Γράψτε ένα domain που σας ανήκει, π.χ. www.epixeirisi.com.") };
  const pair = pairOf(domain);
  if ((await holdersOf(domain, site.id)).length) {
    // Maybe it's theirs and someone else typed it in first: the DNS decides.
    return {
      error: t("Αυτό το domain είναι ήδη συνδεδεμένο σε άλλη σελίδα της Syrvane. Αν είναι δικό σας, αποδείξτε το με μια εγγραφή DNS και θα περάσει σε εσάς."),
      claim: { domain, ...claimRecord(site.id, domain) },
    };
  }
  // The domain must exist (be bought) before it can point to the site.
  if ((await domainRegistered(domain)) === "missing") {
    return { error: t("Το {domain} δεν είναι κατοχυρωμένο ακόμα. Αγοράστε το πρώτα από έναν καταχωρητή domain της επιλογής σας και μετά συνδέστε το εδώ. Ο οδηγός «Πώς βρίσκω και αγοράζω domain» δείχνει πώς.", { domain: registrable(domain) }) };
  }
  try {
    if (site.customDomain && site.customDomain !== domain) {
      await vercel.removeDomain(site.vercelProjectId, site.customDomain);
      const oldPair = pairOf(site.customDomain);
      if (oldPair) await vercel.removeDomain(site.vercelProjectId, oldPair);
    }
    await vercel.addDomain(site.vercelProjectId, domain);
    // epixeirisi.com and www.epixeirisi.com both work: the second one redirects to the first.
    if (pair) await vercel.addDomain(site.vercelProjectId, pair, domain).catch((e) => console.error("pair domain failed", e));
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (/already in use|owned by another/i.test(msg)) return { error: t("Αυτό το domain είναι ήδη συνδεδεμένο σε άλλη υπηρεσία. Αφαιρέστε το από εκεί ή επιβεβαιώστε ότι σας ανήκει με την εγγραφή TXT που θα σας δείξουμε.") };
    return { error: msg || t("Δεν ήταν δυνατή η σύνδεση του domain.") };
  }
  await db.update(sites).set({ customDomain: domain, liveUrl: `https://${domain}`, domainAddedAt: new Date(), domainVerifiedAt: null }).where(eq(sites.id, site.id));
  // Links, sitemap and Google tags must use the new address.
  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Το domain προστέθηκε. Ρυθμίστε τα DNS όπως φαίνεται παρακάτω, μέσα σε {days} μέρες.", { days: "3" }) };
}

/**
 * The owner proves with a TXT record that a domain held by another Syrvane site is theirs.
 * Only whoever controls the domain's DNS can add it, so the domain moves to them and the other owner is told.
 */
export async function claimDomain(siteId: string, domain: string): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const parsed = domainSchema.safeParse(domain);
  if (!parsed.success) return { error: t("Μη έγκυρο domain") };
  const record = { domain: parsed.data, ...claimRecord(site.id, parsed.data) };
  if (!(await hasClaimRecord(site.id, parsed.data))) {
    return {
      error: t("Δεν βλέπουμε ακόμα την εγγραφή TXT. Ελέγξτε ότι την προσθέσατε ακριβώς όπως φαίνεται και δοκιμάστε ξανά σε λίγα λεπτά."),
      claim: record,
    };
  }
  for (const other of await holdersOf(parsed.data, site.id)) await releaseAndTell(other, "claimed");
  const form = new FormData();
  form.set("domain", parsed.data);
  const res = await connectDomain(siteId, undefined, form);
  // The TXT record already proved the domain is theirs, so it isn't released after the pending days.
  if (res?.ok) await db.update(sites).set({ domainVerifiedAt: new Date() }).where(eq(sites.id, site.id));
  return res;
}

export async function disconnectDomain(siteId: string) {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  if (site.customDomain && site.vercelProjectId) {
    await vercel.removeDomain(site.vercelProjectId, site.customDomain);
    const pair = pairOf(site.customDomain);
    if (pair) await vercel.removeDomain(site.vercelProjectId, pair);
  }
  await db
    .update(sites)
    .set({ customDomain: null, domainAddedAt: null, domainVerifiedAt: null, liveUrl: site.vercelProjectId ? `https://${vercel.projectNameFor(site.slug)}.vercel.app` : site.liveUrl })
    .where(eq(sites.id, site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
}

/**
 * One free week online before paying (once per account). When the week ends without a subscription
 * the site goes offline; the owner can still pay and it comes straight back.
 */
export async function startTrial(siteId: string): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  if (hasActiveSubscription(site) || env.allowFreePublish) return publish(siteId);
  const account = await db.query.users.findFirst({ where: eq(users.id, user.id), columns: { trialUsedAt: true, emailVerifiedAt: true, email: true } });
  if (account?.trialUsedAt) return { error: t("Έχετε ήδη χρησιμοποιήσει τη δωρεάν εβδομάδα. Διαλέξτε πακέτο για να βγει online.") };
  if (trialNeedsVerifiedEmail() && !account?.emailVerifiedAt) {
    return {
      verify: true,
      error: t("Για τη δωρεάν εβδομάδα επιβεβαιώστε πρώτα το email σας: πατήστε τον σύνδεσμο που σας στείλαμε στο {email}.", { email: account?.email ?? user.email }),
    };
  }
  const ends = new Date();
  ends.setDate(ends.getDate() + TRIAL_DAYS);
  // Claim the trial first, so two clicks can't start two trials.
  const [claimed] = await db
    .update(users)
    .set({ trialUsedAt: new Date() })
    .where(and(eq(users.id, user.id), isNull(users.trialUsedAt)))
    .returning({ id: users.id });
  if (!claimed) return { error: t("Έχετε ήδη χρησιμοποιήσει τη δωρεάν εβδομάδα. Διαλέξτε πακέτο για να βγει online.") };
  await db.update(sites).set({ trialEndsAt: ends, emailLog: { ...(site.emailLog ?? {}), trialReminder: undefined, trialEnded: undefined, trialDeleteWarn: undefined } }).where(eq(sites.id, site.id));
  try {
    const { url } = await publishSite(site.id);
    revalidatePath(`/dashboard/sites/${siteId}`);
    const warn = await sampleWarnings(site, t).catch(() => []);
    return warn.length ? { ok: url, warn } : { ok: url };
  } catch (e) {
    revalidatePath(`/dashboard/sites/${siteId}`);
    return { error: `${t("Η δημοσίευση απέτυχε:")} ${e instanceof Error ? e.message : t("άγνωστο σφάλμα")}` };
  }
}

/** Turns on a share link to the unpublished site (or returns the one that exists). */
export async function createPreviewLink(siteId: string): Promise<{ url?: string; error?: string }> {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "manage");
  const token = site.previewToken ?? randomBytes(18).toString("base64url");
  if (!site.previewToken) await db.update(sites).set({ previewToken: token }).where(eq(sites.id, site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { url: `${env.appUrl}/share/${token}` };
}

/** Switches the share link off; anyone who has it gets "not found" from now on. */
export async function removePreviewLink(siteId: string) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "manage");
  await db.update(sites).set({ previewToken: null }).where(eq(sites.id, site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
}

export async function renameSite(siteId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  await getOwnedSite(user.id, siteId);
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (name.length < 2) return { error: t("Το όνομα είναι πολύ μικρό.") };
  if (await nameTaken(name, siteId)) return { error: t(NAME_TAKEN) };
  try {
    await db.update(sites).set({ name, nameKey: nameKey(name) || null }).where(eq(sites.id, siteId));
  } catch (e) {
    if (isUniqueViolation(e, "sites_name_key_unique")) return { error: t(NAME_TAKEN) };
    throw e;
  }
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Αποθηκεύτηκε.") };
}

export async function deleteSite(siteId: string, form: FormData) {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  if (String(form.get("confirm") ?? "").trim() !== site.name) return;
  if (site.stripeSubscriptionId && billingEnabled()) {
    await stripe().subscriptions.cancel(site.stripeSubscriptionId).catch(() => undefined);
  }
  if (site.vercelProjectId && vercelEnabled()) await vercel.deleteProject(site.vercelProjectId);
  const uploads = await safeUploadsOnlyIn(site.id);
  await db.delete(sites).where(eq(sites.id, site.id));
  await purgeSiteCache(site.id);
  after(() => deleteUploads(uploads));
  redirect("/dashboard");
}

/** «Απόρριψη»: throw away a business that was only tried out, then pick another template. */
export async function discardSite(siteId: string): Promise<ActionState | void> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  if (!canDiscard(site)) return { error: t("Αυτή η σελίδα έχει δημοσιευτεί ή πληρωθεί. Τη διαγράφετε από τις Ρυθμίσεις.") };
  if (site.vercelProjectId && vercelEnabled()) await vercel.deleteProject(site.vercelProjectId).catch(() => undefined);
  const uploads = await safeUploadsOnlyIn(site.id);
  await db.delete(sites).where(eq(sites.id, site.id));
  after(() => deleteUploads(uploads));
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/new?discarded=1");
}

export async function markSubmissionRead(siteId: string, submissionId: string) {
  const t = await getT();
  const user = await requireUser();
  await getOwnedSite(user.id, siteId, "operate");
  await db
    .update(formSubmissions)
    .set({ read: true })
    .where(and(eq(formSubmissions.id, submissionId), eq(formSubmissions.siteId, siteId)));
  revalidatePath(`/dashboard/sites/${siteId}`);
}

/** «Επιβεβαίωση υπαναχώρησης»: withdrawal from a new subscription within 14 days, with a full refund. */
export async function withdrawFromSubscription(siteId: string): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  if (!(await subscriptionWithdrawalUntil(site))) return { error: t("Οι 14 ημέρες για υπαναχώρηση έχουν περάσει. Μπορείτε ακόμα να ακυρώσετε τη συνδρομή για να μη χρεωθείτε ξανά.") };
  let refunded = false;
  try {
    ({ refunded } = await withdrawSubscription(site, user));
  } catch (e) {
    console.error("withdrawal failed", e);
    return { error: t("Κάτι πήγε στραβά. Δοκιμάστε ξανά ή γράψτε μας από την Υποστήριξη.") };
  }
  revalidatePath(`/dashboard/sites/${siteId}`, "layout");
  // The settings page shows the confirmation (the withdrawal button itself is gone once the subscription ended).
  redirect(`/dashboard/sites/${siteId}/settings?withdrawn=${refunded ? "refunded" : "pending"}`);
}

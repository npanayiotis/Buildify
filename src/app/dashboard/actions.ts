"use server";

import { and, eq, inArray } from "drizzle-orm";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db, formSubmissions, pages, sites } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { canPublish, publishSite, republishIfLive } from "@/lib/publish";
import { domainRegistered, pairOf, registrable } from "@/lib/domains";
import { createSiteFromTemplate, getOwnedSite } from "@/lib/sites";
import { customerFor, stripe } from "@/lib/stripe";
import * as vercel from "@/lib/vercel";
import { isTemplateSellable } from "@/lib/platform";
import { getTemplate } from "@/templates";
import { PLANS, planFor, type PlanId } from "@/lib/plans";
import { getT } from "@/lib/i18n/server";

export type ActionState = { error?: string; ok?: string } | undefined;

export async function createSite(_: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  const templateId = String(form.get("templateId") ?? "");
  if (name.length < 2) return { error: t("Γράψτε ένα όνομα για τη σελίδα (π.χ. το όνομα της επιχείρησης).") };
  if (!getTemplate(templateId) || !(await isTemplateSellable(templateId))) return { error: t("Επιλέξτε ένα template.") };
  const site = await createSiteFromTemplate(user.id, templateId, name.slice(0, 80));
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
    return { ok: url };
  } catch (e) {
    revalidatePath(`/dashboard/sites/${siteId}`);
    return { error: `${t("Η δημοσίευση απέτυχε:")} ${e instanceof Error ? e.message : t("άγνωστο σφάλμα")}` };
  }
}

/** Sends the customer to Stripe Checkout for the chosen plan; the webhook publishes the site once paid. */
export async function startCheckout(siteId: string, planId: PlanId) {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const plan = PLANS[planId];
  if (!billingEnabled() || !plan?.stripePriceId) redirect(`/dashboard/sites/${siteId}`);
  const customer = await customerFor(user);
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price: plan.stripePriceId, quantity: 1 }],
    subscription_data: { metadata: { siteId: site.id, userId: user.id } },
    metadata: { siteId: site.id, plan: plan.id },
    allow_promotion_codes: true,
    success_url: `${env.appUrl}/dashboard/sites/${site.id}?checkout=success`,
    cancel_url: `${env.appUrl}/dashboard/sites/${site.id}?checkout=cancelled`,
  });
  redirect(session.url!);
}

/** Switches plan. With an active subscription the price is swapped (prorated); without billing it just sets the plan. */
export async function changePlan(siteId: string, planId: PlanId): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const plan = PLANS[planId];
  if (!plan) return { error: t("Άγνωστο πακέτο.") };
  if (plan.id === site.plan) return { ok: t("Είστε ήδη σε αυτό το πακέτο.") };

  const pageCount = (await db.select({ id: pages.id }).from(pages).where(eq(pages.siteId, site.id))).length;
  if (pageCount > plan.maxPages) {
    return { error: t("Το πακέτο {plan} επιτρέπει έως {max} σελίδες. Διαγράψτε πρώτα {n} σελίδες.", { plan: plan.name, max: plan.maxPages, n: pageCount - plan.maxPages }) };
  }

  if (billingEnabled() && site.stripeSubscriptionId) {
    if (!plan.stripePriceId) return { error: t("Το πακέτο δεν είναι διαθέσιμο αυτή τη στιγμή.") };
    const sub = await stripe().subscriptions.retrieve(site.stripeSubscriptionId);
    await stripe().subscriptions.update(sub.id, {
      items: [{ id: sub.items.data[0].id, price: plan.stripePriceId }],
      proration_behavior: "create_prorations",
    });
  } else if (billingEnabled()) {
    // No subscription yet: the plan is chosen at checkout.
    return { error: t("Ενεργοποιήστε πρώτα τη συνδρομή.") };
  }
  await db.update(sites).set({ plan: plan.id }).where(eq(sites.id, site.id));
  // Apply the new plan's features (badge, WhatsApp, analytics) to the live site right away.
  if (site.status === "live") await publishSite(site.id).catch(() => undefined);
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Το πακέτο άλλαξε σε {plan}.", { plan: plan.name }) };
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
  if (!planFor(site.plan).customDomain) return { error: t("Το δικό σας domain είναι διαθέσιμο στα πακέτα Pro και Business.") };
  if (!vercelEnabled()) return { error: t("Τα δικά σας domains χρειάζονται ρύθμιση Vercel στον server.") };
  if (!site.vercelProjectId) return { error: t("Δημοσιεύστε πρώτα τη σελίδα και μετά συνδέστε domain.") };
  const domain = parsed.data;
  if (/(^|\.)(vercel\.app|monderna\.[a-z]+)$/.test(domain)) return { error: t("Γράψτε ένα domain που σας ανήκει, π.χ. www.epixeirisi.com.") };
  const pair = pairOf(domain);
  const taken = await db.query.sites.findFirst({ where: inArray(sites.customDomain, [domain, ...(pair ? [pair] : [])]), columns: { id: true } });
  if (taken && taken.id !== site.id) return { error: t("Αυτό το domain χρησιμοποιείται ήδη από άλλη σελίδα.") };
  // The domain must exist (be bought) before it can point to the site.
  if ((await domainRegistered(domain)) === "missing") {
    return { error: t("Το {domain} δεν είναι κατοχυρωμένο ακόμα. Αγοράστε το πρώτα από έναν πάροχο domain (π.χ. Papaki, GoDaddy ή, για .com.cy, έναν πάροχο στην Κύπρο) και μετά συνδέστε το εδώ.", { domain: registrable(domain) }) };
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
  await db.update(sites).set({ customDomain: domain, liveUrl: `https://${domain}` }).where(eq(sites.id, site.id));
  // Links, sitemap and Google tags must use the new address.
  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: t("Το domain προστέθηκε. Ρυθμίστε τα DNS όπως φαίνεται παρακάτω.") };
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
    .set({ customDomain: null, liveUrl: site.vercelProjectId ? `https://${vercel.projectNameFor(site.slug)}.vercel.app` : site.liveUrl })
    .where(eq(sites.id, site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
}

export async function renameSite(siteId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const t = await getT();
  const user = await requireUser();
  await getOwnedSite(user.id, siteId);
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (name.length < 2) return { error: t("Το όνομα είναι πολύ μικρό.") };
  await db.update(sites).set({ name }).where(eq(sites.id, siteId));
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
  await db.delete(sites).where(eq(sites.id, site.id));
  redirect("/dashboard");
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

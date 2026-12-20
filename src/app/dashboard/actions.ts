"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db, formSubmissions, sites } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { canPublish, publishSite } from "@/lib/publish";
import { createSiteFromTemplate, getOwnedSite } from "@/lib/sites";
import { customerFor, stripe } from "@/lib/stripe";
import * as vercel from "@/lib/vercel";
import { getTemplate } from "@/templates";

export type ActionState = { error?: string; ok?: string } | undefined;

export async function createSite(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  const templateId = String(form.get("templateId") ?? "");
  if (name.length < 2) return { error: "Γράψτε ένα όνομα για τη σελίδα (π.χ. το όνομα της επιχείρησης)." };
  if (!getTemplate(templateId)) return { error: "Επιλέξτε ένα template." };
  const site = await createSiteFromTemplate(user.id, templateId, name.slice(0, 80));
  redirect(`/editor/${site.id}`);
}

export async function publish(siteId: string): Promise<ActionState> {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (!canPublish(site)) return { error: "Χρειάζεται ενεργή συνδρομή για να δημοσιευτεί η σελίδα." };
  try {
    const { url } = await publishSite(site.id);
    revalidatePath(`/dashboard/sites/${siteId}`);
    return { ok: url };
  } catch (e) {
    revalidatePath(`/dashboard/sites/${siteId}`);
    return { error: `Η δημοσίευση απέτυχε: ${e instanceof Error ? e.message : "άγνωστο σφάλμα"}` };
  }
}

/** Sends the customer to Stripe Checkout; the webhook publishes the site once paid. */
export async function startCheckout(siteId: string) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (!billingEnabled()) redirect(`/dashboard/sites/${siteId}`);
  const customer = await customerFor(user);
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price: env.stripePriceId!, quantity: 1 }],
    subscription_data: { metadata: { siteId: site.id, userId: user.id } },
    metadata: { siteId: site.id },
    allow_promotion_codes: true,
    success_url: `${env.appUrl}/dashboard/sites/${site.id}?checkout=success`,
    cancel_url: `${env.appUrl}/dashboard/sites/${site.id}?checkout=cancelled`,
  });
  redirect(session.url!);
}

export async function openBillingPortal(siteId: string) {
  const user = await requireUser();
  await getOwnedSite(user.id, siteId);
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
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  const parsed = domainSchema.safeParse(form.get("domain"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (!vercelEnabled()) return { error: "Τα δικά σας domains χρειάζονται ρύθμιση Vercel στον server." };
  if (!site.vercelProjectId) return { error: "Δημοσιεύστε πρώτα τη σελίδα και μετά συνδέστε domain." };
  const domain = parsed.data;
  const taken = await db.query.sites.findFirst({ where: eq(sites.customDomain, domain), columns: { id: true } });
  if (taken && taken.id !== site.id) return { error: "Αυτό το domain χρησιμοποιείται ήδη." };
  try {
    if (site.customDomain && site.customDomain !== domain) await vercel.removeDomain(site.vercelProjectId, site.customDomain);
    await vercel.addDomain(site.vercelProjectId, domain);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Δεν ήταν δυνατή η σύνδεση του domain." };
  }
  await db.update(sites).set({ customDomain: domain, liveUrl: `https://${domain}` }).where(eq(sites.id, site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: "Το domain προστέθηκε. Ρυθμίστε τα DNS όπως φαίνεται παρακάτω." };
}

export async function disconnectDomain(siteId: string) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (site.customDomain && site.vercelProjectId) await vercel.removeDomain(site.vercelProjectId, site.customDomain);
  await db
    .update(sites)
    .set({ customDomain: null, liveUrl: site.vercelProjectId ? `https://${vercel.projectNameFor(site.slug)}.vercel.app` : site.liveUrl })
    .where(eq(sites.id, site.id));
  revalidatePath(`/dashboard/sites/${siteId}`);
}

export async function renameSite(siteId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  await getOwnedSite(user.id, siteId);
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (name.length < 2) return { error: "Το όνομα είναι πολύ μικρό." };
  await db.update(sites).set({ name }).where(eq(sites.id, siteId));
  revalidatePath(`/dashboard/sites/${siteId}`);
  return { ok: "Αποθηκεύτηκε." };
}

export async function deleteSite(siteId: string, form: FormData) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (String(form.get("confirm") ?? "").trim() !== site.name) return;
  if (site.stripeSubscriptionId && billingEnabled()) {
    await stripe().subscriptions.cancel(site.stripeSubscriptionId).catch(() => undefined);
  }
  if (site.vercelProjectId && vercelEnabled()) await vercel.deleteProject(site.vercelProjectId);
  await db.delete(sites).where(eq(sites.id, site.id));
  redirect("/dashboard");
}

export async function markSubmissionRead(siteId: string, submissionId: string) {
  const user = await requireUser();
  await getOwnedSite(user.id, siteId);
  await db
    .update(formSubmissions)
    .set({ read: true })
    .where(and(eq(formSubmissions.id, submissionId), eq(formSubmissions.siteId, siteId)));
  revalidatePath(`/dashboard/sites/${siteId}`);
}

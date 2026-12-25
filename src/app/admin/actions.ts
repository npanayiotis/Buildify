"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, setSetting, templateAvailability } from "@/lib/platform";
import { getTemplate } from "@/templates";
import { and, eq } from "drizzle-orm";
import { db, partnerCommissions, partners } from "@/lib/db";
import { payableCommissions } from "@/lib/partners";
import { purgeSiteCache } from "@/lib/site-cache";

export async function setTemplateEnabled(id: string, enabled: boolean) {
  await requireAdmin();
  if (!getTemplate(id)) return;
  const current = await templateAvailability();
  await setSetting("templates.enabled", { ...current, [id]: enabled });
  revalidatePath("/admin/templates");
  revalidatePath("/templates");
  revalidatePath("/");
}

/** Brings in subscription payments from Stripe that were made before the webhook started recording them. */
export async function importStripePayments(): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const { env } = await import("@/lib/env");
  if (!env.stripeSecretKey) return { error: "Το Stripe δεν έχει συνδεθεί ακόμα (λείπει το STRIPE_SECRET_KEY)." };
  try {
    const { importInvoices } = await import("@/lib/payments");
    const n = await importInvoices(100);
    revalidatePath("/admin/payments");
    revalidatePath("/admin");
    return { ok: `Ενημερώθηκαν ${n} πληρωμές από το Stripe.` };
  } catch (e) {
    console.error("import invoices failed", e);
    return { error: "Η φόρτωση από το Stripe απέτυχε. Δοκιμάστε ξανά σε λίγο." };
  }
}

/** Records money spent on a channel in a month (euro, VAT included as paid). */
export async function addAdSpend(_: unknown, form: FormData): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const { db, adSpend } = await import("@/lib/db");
  const { CHANNELS } = await import("@/lib/attribution");
  const month = String(form.get("month") ?? "");
  const channel = String(form.get("channel") ?? "");
  const amount = Math.round(Number(String(form.get("amount") ?? "").replace(",", ".")) * 100);
  const note = String(form.get("note") ?? "").trim().slice(0, 120) || null;
  if (!/^\d{4}-\d{2}$/.test(month)) return { error: "Διαλέξτε μήνα." };
  if (!(channel in CHANNELS)) return { error: "Διαλέξτε κανάλι." };
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) return { error: "Γράψτε ποσό σε ευρώ, π.χ. 150." };
  await db.insert(adSpend).values({ month, channel, amount, note });
  revalidatePath("/admin/sources");
  return { ok: "Η δαπάνη καταχωρήθηκε." };
}

export async function deleteAdSpend(id: string) {
  await requireAdmin();
  const { db, adSpend } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  await db.delete(adSpend).where(eq(adSpend.id, id));
  revalidatePath("/admin/sources");
}

/** Records a bank transfer to a partner and marks the commissions it covers as paid. */
export async function recordPartnerPayout(partnerId: string, _prev: unknown, form: FormData): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const due = await payableCommissions(partnerId);
  const total = due.reduce((a, c) => a + c.amount, 0);
  if (total <= 0) return { error: total < 0 ? "Το υπόλοιπο είναι αρνητικό λόγω επιστροφής χρημάτων. Θα συμψηφιστεί με τα επόμενα κέρδη." : "Δεν υπάρχει ποσό προς πληρωμή." };
  const partner = await db.query.partners.findFirst({ where: eq(partners.id, partnerId) });
  if (!partner) return { error: "Δεν βρέθηκε ο συνεργάτης." };
  const reference = String(form.get("reference") ?? "").trim().slice(0, 120) || null;
  const { settlePayout } = await import("@/lib/partner-payouts");
  await settlePayout(partner, due, { reference });
  revalidatePath("/admin/partners");
  return { ok: `Καταγράφηκε πληρωμή €${(total / 100).toFixed(2)}.` };
}

/** Pays one partner through Stripe (their connected account). */
export async function payPartnerStripe(partnerId: string, _prev?: unknown): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const { payPartnerByStripe } = await import("@/lib/partner-payouts");
  const r = await payPartnerByStripe(partnerId);
  revalidatePath("/admin/partners");
  return { ok: r.ok, error: r.error };
}

/** The "Pay everyone through Stripe" button. */
export async function payAllPartnersStripe(_prev?: unknown): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const { payAllPartnersByStripe } = await import("@/lib/partner-payouts");
  const results = await payAllPartnersByStripe();
  revalidatePath("/admin/partners");
  if (!results.length) return { error: "Κανένας συνεργάτης με λογαριασμό Stripe δεν έχει ποσό προς πληρωμή." };
  const paid = results.filter((r) => r.ok);
  const total = paid.reduce((a, r) => a + (r.amount ?? 0), 0);
  const failed = results.filter((r) => r.error);
  const msg = `Πληρώθηκαν ${paid.length} συνεργάτες, σύνολο €${(total / 100).toFixed(2).replace(".", ",")}.`;
  return failed.length ? { ok: paid.length ? msg : undefined, error: `${failed.length} δεν πληρώθηκαν: ${failed[0].error}` } : { ok: msg };
}

/** Cancels one commission by hand (abuse, or a refund made outside Stripe). Refunds in Stripe adjust commissions on their own. */
export async function voidCommission(id: string) {
  await requireAdmin();
  await db.update(partnerCommissions).set({ status: "void" }).where(and(eq(partnerCommissions.id, id), eq(partnerCommissions.status, "pending")));
  revalidatePath("/admin/partners");
}

/** Pauses or resumes a partner: paused partners earn nothing on new payments. */
export async function setPartnerStatus(id: string, status: "active" | "paused") {
  await requireAdmin();
  await db.update(partners).set({ status }).where(eq(partners.id, id));
  revalidatePath("/admin/partners");
}


/**
 * Makes a site free of charge (it works as if it had a subscription), or takes that away. Taking it away from a live
 * site without a paid subscription takes the site offline, as when a subscription ends.
 */
export async function setComplimentary(siteId: string, on: boolean) {
  await requireAdmin();
  const { db: d, sites } = await import("@/lib/db");
  const site = await d.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site) return;
  await d.update(sites).set({ settings: { ...(site.settings ?? {}), complimentary: on || undefined } }).where(eq(sites.id, siteId));
  await purgeSiteCache(siteId);
  if (!on) {
    const { hasActiveSubscription, suspendSite } = await import("@/lib/publish");
    const fresh = await d.query.sites.findFirst({ where: eq(sites.id, siteId) });
    if (fresh && !hasActiveSubscription(fresh) && fresh.status === "live") await suspendSite(siteId);
  }
  revalidatePath("/admin/sites");
}

/** Brings a closed account back from the archive. Its sites stay offline until the owner publishes and pays again. */
export async function restoreArchivedAccount(userId: string) {
  await requireAdmin();
  const { restoreAccount } = await import("@/lib/account");
  await restoreAccount(userId);
  revalidatePath("/admin/users");
}

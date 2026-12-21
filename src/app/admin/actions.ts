"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, setSetting, templateAvailability } from "@/lib/platform";
import { getTemplate } from "@/templates";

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

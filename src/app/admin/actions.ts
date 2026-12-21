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

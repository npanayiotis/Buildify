import "server-only";
import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, payments, sites, users } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { recordCommission } from "@/lib/partners";

/** The subscription an invoice belongs to (newer Stripe API versions keep it under `parent`). */
function subscriptionOf(inv: Stripe.Invoice): string | null {
  const sub = inv.parent?.subscription_details?.subscription ?? (inv as unknown as { subscription?: string | { id: string } | null }).subscription ?? null;
  if (!sub) return null;
  return typeof sub === "string" ? sub : sub.id;
}

/**
 * Records a subscription payment (paid or failed) so the admin panel can list it.
 * Called by the Stripe webhook; safe to call twice for the same invoice.
 */
export async function recordInvoice(inv: Stripe.Invoice, status: "paid" | "failed") {
  if (!inv.id) return;
  const subId = subscriptionOf(inv);
  const site = subId ? await db.query.sites.findFirst({ where: eq(sites.stripeSubscriptionId, subId) }) : null;
  const owner = site ? await db.query.users.findFirst({ where: eq(users.id, site.userId) }) : null;
  const amount = status === "paid" ? inv.amount_paid : inv.amount_due;
  if (!amount) return; // e.g. a €0 invoice at the start of a trial
  const at = (status === "paid" ? inv.status_transitions?.paid_at : null) ?? inv.created;
  const row = {
    stripeInvoiceId: inv.id,
    siteId: site?.id ?? null,
    userId: owner?.id ?? null,
    email: owner?.email ?? inv.customer_email ?? null,
    amount,
    currency: (inv.currency ?? "eur").toUpperCase(),
    status,
    plan: site?.plan ?? null,
    interval: site?.billingInterval ?? null,
    invoiceUrl: inv.hosted_invoice_url ?? null,
    createdAt: new Date(at * 1000),
  };
  await db
    .insert(payments)
    .values(row)
    .onConflictDoUpdate({ target: payments.stripeInvoiceId, set: { status: row.status, amount: row.amount, invoiceUrl: row.invoiceUrl, siteId: row.siteId, userId: row.userId } });
  // The partner who brought this customer earns their share of every paid invoice.
  if (status === "paid") await recordCommission(inv, owner, site).catch((e) => console.error("partner commission failed", e));
}

/** Imports the latest subscription invoices from Stripe (for payments made before the webhook recorded them). */
export async function importInvoices(limit = 100) {
  let n = 0;
  for await (const inv of stripe().invoices.list({ limit: Math.min(limit, 100) })) {
    if (n >= limit) break;
    if (!subscriptionOf(inv)) continue;
    if (inv.status === "paid") await recordInvoice(inv, "paid");
    else if (inv.status === "open" && inv.attempt_count > 0) await recordInvoice(inv, "failed");
    else continue;
    n++;
  }
  return n;
}

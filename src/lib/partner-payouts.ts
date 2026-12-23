import "server-only";
import { createHash } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import type Stripe from "stripe";
import { db, partnerCommissions, partnerPayouts, partners } from "@/lib/db";
import { env } from "@/lib/env";
import { MIN_PAYOUT, partnerMail, payableCommissions, type Partner } from "@/lib/partners";
import { stripe } from "@/lib/stripe";

/** Countries a partner's Stripe account can be in (the euro area countries we serve first). */
export const PARTNER_COUNTRIES = { CY: "Κύπρος", GR: "Ελλάδα" } as const;
export type PartnerCountry = keyof typeof PARTNER_COUNTRIES;

const eur = (cents: number) => `€${(cents / 100).toFixed(2).replace(".", ",")}`;

/**
 * Creates the partner's own Stripe account, which only receives transfers from Syrvane.
 * The partner gives Stripe their identity and bank account; we never see the bank details.
 */
export async function createPartnerStripeAccount(partner: Partner, email: string, country: PartnerCountry) {
  const base = { type: "express" as const, country, email, business_type: "individual" as const, metadata: { partnerId: partner.id } };
  let account: Stripe.Account;
  try {
    // Receives money only: the lightest sign-up Stripe offers.
    account = await stripe().accounts.create({ ...base, capabilities: { transfers: { requested: true } }, tos_acceptance: { service_agreement: "recipient" } });
  } catch {
    // Some country pairs need the standard agreement; transfers still work the same way.
    account = await stripe().accounts.create({ ...base, capabilities: { transfers: { requested: true }, card_payments: { requested: true } } });
  }
  await db.update(partners).set({ stripeAccountId: account.id, stripeReady: false }).where(eq(partners.id, partner.id));
  return account.id;
}

export const accountCanReceive = (a: Pick<Stripe.Account, "capabilities" | "payouts_enabled">) =>
  a.capabilities?.transfers === "active" && Boolean(a.payouts_enabled);

/** Re-reads the partner's Stripe account and stores whether it can receive payouts. */
export async function syncPartnerStripe(partner: Partner) {
  if (!partner.stripeAccountId || !env.stripeSecretKey) return partner.stripeReady;
  const account = await stripe().accounts.retrieve(partner.stripeAccountId);
  const ready = accountCanReceive(account);
  if (ready !== partner.stripeReady) await db.update(partners).set({ stripeReady: ready }).where(eq(partners.id, partner.id));
  return ready;
}

/** Marks the commissions as paid in one payout and tells the partner. Used by both the Stripe button and a bank transfer by hand. */
export async function settlePayout(
  partner: Pick<Partner, "id" | "userId" | "payoutIban">,
  due: { id: string; amount: number }[],
  how: { reference: string | null; stripeTransferId?: string },
) {
  const total = due.reduce((a, c) => a + c.amount, 0);
  if (how.stripeTransferId) {
    const existing = await db.query.partnerPayouts.findFirst({ where: eq(partnerPayouts.stripeTransferId, how.stripeTransferId) });
    if (existing) return total; // already recorded (a retry after a crash)
  }
  await db.transaction(async (tx) => {
    const [payout] = await tx
      .insert(partnerPayouts)
      .values({ partnerId: partner.id, amount: total, reference: how.reference, stripeTransferId: how.stripeTransferId ?? null })
      .returning();
    await tx
      .update(partnerCommissions)
      .set({ status: "paid", payoutId: payout.id })
      .where(and(eq(partnerCommissions.partnerId, partner.id), inArray(partnerCommissions.id, due.map((c) => c.id)), eq(partnerCommissions.status, "pending")));
  });
  const iban = partner.payoutIban?.replace(/\s+/g, "").slice(-4);
  await partnerMail(partner, (t, eur) => ({
    subject: t("Σας στείλαμε την πληρωμή σας"),
    paragraphs: [
      how.stripeTransferId
        ? t("Στείλαμε {amount} στον λογαριασμό σας στο Stripe. Το Stripe τα μεταφέρει στην τράπεζά σας, συνήθως μέσα σε λίγες εργάσιμες.", { amount: `<strong>${eur(total)}</strong>` })
        : iban
          ? t("Στείλαμε {amount} με τραπεζική μεταφορά στον λογαριασμό που λήγει σε {iban}. Συνήθως φτάνει σε 1–2 εργάσιμες.", { amount: `<strong>${eur(total)}</strong>`, iban })
          : t("Στείλαμε {amount} με τραπεζική μεταφορά. Συνήθως φτάνει σε 1–2 εργάσιμες.", { amount: `<strong>${eur(total)}</strong>` }),
      ...(how.reference && !how.stripeTransferId ? [t("Αιτιολογία μεταφοράς: {ref}", { ref: how.reference.replace(/[<>&]/g, "") })] : []),
    ],
  }));
  return total;
}

/**
 * Pays one partner everything that is payable, straight to their Stripe account.
 * Safe to press twice: Stripe receives the same idempotency key for the same set of commissions.
 */
export async function payPartnerByStripe(partnerId: string): Promise<{ ok?: string; error?: string; amount?: number }> {
  if (!env.stripeSecretKey) return { error: "Το Stripe δεν έχει συνδεθεί ακόμα." };
  const partner = await db.query.partners.findFirst({ where: eq(partners.id, partnerId) });
  if (!partner) return { error: "Δεν βρέθηκε ο συνεργάτης." };
  if (!partner.stripeAccountId) return { error: "Ο συνεργάτης δεν έχει συνδέσει λογαριασμό Stripe." };
  if (!(await syncPartnerStripe(partner))) return { error: "Ο λογαριασμός Stripe του συνεργάτη δεν έχει ολοκληρωθεί ακόμα." };
  const due = await payableCommissions(partner.id);
  const total = due.reduce((a, c) => a + c.amount, 0);
  if (total < MIN_PAYOUT) return { error: `Το ποσό προς πληρωμή (${eur(Math.max(total, 0))}) είναι κάτω από ${eur(MIN_PAYOUT)}.` };

  const key = createHash("sha256").update(`${partner.id}:${due.map((c) => c.id).sort().join(",")}`).digest("hex").slice(0, 40);
  let transfer: Stripe.Transfer;
  try {
    transfer = await stripe().transfers.create(
      {
        amount: total,
        currency: "eur",
        destination: partner.stripeAccountId,
        description: `Syrvane: προμήθειες συνεργάτη (${due.length})`,
        transfer_group: `partner_${partner.id}`,
        metadata: { partnerId: partner.id, commissions: String(due.length) },
      },
      { idempotencyKey: `partner-payout-${key}` },
    );
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "balance_insufficient") return { error: "Δεν υπάρχει αρκετό διαθέσιμο υπόλοιπο στο Stripe σου. Τα χρήματα των συνδρομών γίνονται διαθέσιμα λίγες μέρες μετά την πληρωμή." };
    console.error("partner transfer failed", e);
    return { error: `Το Stripe αρνήθηκε τη μεταφορά: ${(e as Error).message}` };
  }
  await settlePayout(partner, due, { reference: transfer.id, stripeTransferId: transfer.id });
  return { ok: `Στάλθηκαν ${eur(total)} μέσω Stripe.`, amount: total };
}

/** The "Pay everyone" button: every partner with a ready Stripe account and at least the minimum payable. */
export async function payAllPartnersByStripe() {
  const list = await db.query.partners.findMany({ columns: { id: true, stripeAccountId: true } });
  const results: { partnerId: string; ok?: string; error?: string; amount?: number }[] = [];
  for (const p of list) {
    if (!p.stripeAccountId) continue;
    const due = await payableCommissions(p.id);
    if (due.reduce((a, c) => a + c.amount, 0) < MIN_PAYOUT) continue;
    results.push({ partnerId: p.id, ...(await payPartnerByStripe(p.id)) });
  }
  return results;
}

/** One-time link into the partner's own Stripe Express dashboard (payouts to their bank, tax details). */
export async function partnerStripeLoginLink(partner: Partner) {
  if (!partner.stripeAccountId) return null;
  return (await stripe().accounts.createLoginLink(partner.stripeAccountId)).url;
}

export async function partnerOnboardingLink(accountId: string) {
  const link = await stripe().accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    refresh_url: `${env.appUrl}/dashboard/partner?stripe=refresh`,
    return_url: `${env.appUrl}/dashboard/partner?stripe=return`,
  });
  return link.url;
}

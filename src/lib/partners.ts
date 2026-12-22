import "server-only";
import type Stripe from "stripe";
import { and, desc, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { db, partnerCommissions, partners, users, type Site } from "@/lib/db";
import { randomSuffix, slugify } from "@/lib/utils";

/** Commissions wait this long before they can be paid out, in case the customer is refunded or disputes the charge. */
export const HOLD_DAYS = 30;
/** Smallest transfer, so bank fees don't eat small amounts. Smaller balances roll over to the next month. */
export const MIN_PAYOUT = 5000;
export const DEFAULT_RATE = 20;

export type Partner = typeof partners.$inferSelect;

export const partnerOf = (userId: string) => db.query.partners.findFirst({ where: eq(partners.userId, userId) });

/** A short, readable code for links, made from the partner's name (e.g. "maria-k3f"). */
export async function newPartnerCode(name: string) {
  const base = slugify(name).slice(0, 16).replace(/-+$/, "") || "partner";
  for (let i = 0; i < 5; i++) {
    const code = `${base}-${randomSuffix(3)}`.toLowerCase();
    if (!(await db.query.partners.findFirst({ where: eq(partners.code, code), columns: { id: true } }))) return code;
  }
  return `p-${randomSuffix(8)}`.toLowerCase();
}

/** IBAN check (length and the mod-97 checksum), so payouts don't bounce because of a typo. */
export function validIban(raw: string) {
  const iban = raw.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return null;
  const moved = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const ch of moved) {
    const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const d of v) rest = (rest * 10 + Number(d)) % 97;
  }
  return rest === 1 ? iban.replace(/(.{4})/g, "$1 ").trim() : null;
}

/**
 * Called for every paid subscription invoice. If the customer signed up through a partner's link, the partner
 * earns their share of the amount without VAT. Never for the partner's own sites; safe to call twice.
 */
export async function recordCommission(inv: Stripe.Invoice, owner: { id: string; refCode: string | null } | null | undefined, site: Pick<Site, "id"> | null | undefined) {
  if (!inv.id || !owner?.refCode) return null;
  const partner = await db.query.partners.findFirst({ where: eq(partners.code, owner.refCode.trim().toLowerCase()) });
  if (!partner || partner.status !== "active" || partner.userId === owner.id) return null;
  const paid = inv.amount_paid ?? 0;
  const withoutVat = typeof inv.total_excluding_tax === "number" ? Math.min(inv.total_excluding_tax, paid) : paid;
  if (withoutVat <= 0) return null;
  const paidAt = new Date(((inv.status_transitions?.paid_at ?? inv.created) || Math.floor(Date.now() / 1000)) * 1000);
  const [row] = await db
    .insert(partnerCommissions)
    .values({
      partnerId: partner.id,
      stripeInvoiceId: inv.id,
      referredUserId: owner.id,
      siteId: site?.id ?? null,
      base: withoutVat,
      amount: Math.round((withoutVat * partner.rate) / 100),
      currency: (inv.currency ?? "eur").toUpperCase(),
      availableAt: new Date(paidAt.getTime() + HOLD_DAYS * 86_400_000),
    })
    .onConflictDoNothing({ target: partnerCommissions.stripeInvoiceId })
    .returning();
  return row ?? null;
}

/** Everything the partner page and the admin list show for one partner. */
export async function partnerSummary(partner: Partner, now = new Date()) {
  const [[signups], [paying], [totals]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(users).where(sql`lower(${users.refCode}) = ${partner.code} and ${users.id} <> ${partner.userId}`),
    db
      .select({ n: sql<number>`count(distinct ${partnerCommissions.referredUserId})::int` })
      .from(partnerCommissions)
      .where(and(eq(partnerCommissions.partnerId, partner.id), inArray(partnerCommissions.status, ["pending", "paid"]))),
    db
      .select({
        waiting: sql<number>`coalesce(sum(${partnerCommissions.amount}) filter (where ${partnerCommissions.status} = 'pending' and ${partnerCommissions.availableAt} > ${now}),0)::int`,
        payable: sql<number>`coalesce(sum(${partnerCommissions.amount}) filter (where ${partnerCommissions.status} = 'pending' and ${partnerCommissions.availableAt} <= ${now}),0)::int`,
        paid: sql<number>`coalesce(sum(${partnerCommissions.amount}) filter (where ${partnerCommissions.status} = 'paid'),0)::int`,
      })
      .from(partnerCommissions)
      .where(eq(partnerCommissions.partnerId, partner.id)),
  ]);
  return { signups: signups.n, paying: paying.n, waiting: totals.waiting, payable: totals.payable, paid: totals.paid };
}

export const recentCommissions = (partnerId: string, limit = 50) =>
  db.select().from(partnerCommissions).where(eq(partnerCommissions.partnerId, partnerId)).orderBy(desc(partnerCommissions.availableAt)).limit(limit);

/** When the customer paid (the hold period counts from then). */
export const paidOn = (c: { availableAt: Date }) => new Date(c.availableAt.getTime() - HOLD_DAYS * 86_400_000);

/** Commissions that can be paid now (past the holding period), oldest first. */
export const payableCommissions = (partnerId: string, now = new Date()) =>
  db
    .select()
    .from(partnerCommissions)
    .where(and(eq(partnerCommissions.partnerId, partnerId), eq(partnerCommissions.status, "pending"), lte(partnerCommissions.availableAt, now)));

export const waitingCommissions = (partnerId: string, now = new Date()) =>
  db
    .select()
    .from(partnerCommissions)
    .where(and(eq(partnerCommissions.partnerId, partnerId), eq(partnerCommissions.status, "pending"), gt(partnerCommissions.availableAt, now)));

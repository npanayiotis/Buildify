import "server-only";
import type Stripe from "stripe";
import { and, desc, eq, gt, inArray, like, lte, sql } from "drizzle-orm";
import { db, partnerCommissions, partners, users, type Site } from "@/lib/db";
import { emailButton, emailEnabled, emailLayout, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { intlLocale, isLocale, makeT, type T } from "@/lib/i18n";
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
  if (row) {
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(partnerCommissions)
      .where(and(eq(partnerCommissions.partnerId, partner.id), eq(partnerCommissions.referredUserId, owner.id), gt(partnerCommissions.amount, 0)));
    if (n === 1) {
      await partnerMail(partner, (t, eur) => ({
        subject: t("Νέος πελάτης από τον σύνδεσμό σας"),
        paragraphs: [
          t("Ένας πελάτης που ήρθε από τον σύνδεσμό σας πλήρωσε τη συνδρομή του. Κερδίσατε {amount}.", { amount: `<strong>${eur(row.amount)}</strong>` }),
          t("Θα κερδίζετε {rate}% από κάθε πληρωμή του, για όσο μένει συνδρομητής. Το ποσό γίνεται προς πληρωμή σε {days} μέρες.", { rate: partner.rate, days: HOLD_DAYS }),
        ],
      }));
    }
  }
  return row ?? null;
}

/**
 * A short email to the partner about their earnings, in the language of their account.
 * Money-related, so it goes out even if they turned off tips.
 */
export async function partnerMail(partner: Pick<Partner, "userId">, build: (t: T, eur: (cents: number) => string) => { subject: string; paragraphs: string[] }) {
  if (!emailEnabled()) return false;
  const user = await db.query.users.findFirst({ where: eq(users.id, partner.userId), columns: { email: true, archivedAt: true, locale: true } });
  if (!user || user.archivedAt) return false;
  const locale = isLocale(user.locale) ? user.locale : "el";
  const t = makeT(locale);
  const eur = (cents: number) => new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: "EUR" }).format(cents / 100);
  const { subject, paragraphs } = build(t, eur);
  const body = paragraphs.map((p) => `<p style="margin:0 0 14px">${p}</p>`).join("") + emailButton(`${env.appUrl}/dashboard/partner`, t("Τα κέρδη μου"));
  return sendEmail({ to: user.email, subject, html: emailLayout(subject, body), replyTo: env.supportEmail }).catch((e) => {
    console.error("partner email failed", e);
    return false;
  });
}

/** Someone signed up through a partner's link (no details about who, only that it worked). */
export async function notifyPartnerSignup(refCode: string | null | undefined, newUserId: string) {
  if (!refCode) return;
  const partner = await db.query.partners.findFirst({ where: eq(partners.code, refCode.trim().toLowerCase()) });
  if (!partner || partner.status !== "active" || partner.userId === newUserId) return;
  await partnerMail(partner, (t) => ({
    subject: t("Κάποιος γράφτηκε από τον σύνδεσμό σας"),
    paragraphs: [
      t("Ένας νέος χρήστης έφτιαξε λογαριασμό στη Syrvane από τον σύνδεσμό σας."),
      t("Μόλις πληρώσει συνδρομή, θα κερδίζετε {rate}% από κάθε πληρωμή του.", { rate: partner.rate }),
    ],
  }));
}

/**
 * The customer got money back (refund or dispute), so the partner's share shrinks to match.
 * `refundedShare` is the part of the payment returned, from 0 to 1 (cumulative, as Stripe reports it).
 * Not paid yet: the commission itself is reduced or cancelled. Already paid: a negative line is added
 * and taken off the next payout. Safe to call again with the same or a new total; a won dispute restores it.
 */
export async function adjustCommissionForRefund(invoiceId: string, refundedShare: number) {
  const original = await db.query.partnerCommissions.findFirst({ where: eq(partnerCommissions.stripeInvoiceId, invoiceId) });
  if (!original) return null;
  const share = Math.min(1, Math.max(0, refundedShare));
  const partner = await db.query.partners.findFirst({ where: eq(partners.id, original.partnerId) });
  const full = Math.round((original.base * (partner?.rate ?? DEFAULT_RATE)) / 100);
  const target = Math.round(full * (1 - share));

  if (original.status !== "paid") {
    if (original.status === "void" && target === 0) return null;
    if (original.status === "pending" && original.amount === target) return null;
    await db
      .update(partnerCommissions)
      .set(target === 0 ? { status: "void", amount: full } : { status: "pending", amount: target })
      .where(eq(partnerCommissions.id, original.id));
    if (partner && target < original.amount) {
      await partnerMail(partner, (t, eur) => ({
        subject: target === 0 ? t("Μια προμήθεια ακυρώθηκε") : t("Μια προμήθεια μειώθηκε"),
        paragraphs: [
          target === 0
            ? t("Ένας πελάτης σας πήρε πίσω τα χρήματα της πληρωμής του, οπότε το μερίδιό σας για αυτή την πληρωμή ακυρώθηκε.")
            : t("Ένας πελάτης σας πήρε πίσω μέρος των χρημάτων της πληρωμής του, οπότε το μερίδιό σας για αυτή την πληρωμή έγινε {amount}.", { amount: eur(target) }),
        ],
      }));
    }
    return target;
  }

  // Already paid out: settle the difference against future earnings.
  const adjustments = await db
    .select({ amount: partnerCommissions.amount })
    .from(partnerCommissions)
    .where(and(like(partnerCommissions.stripeInvoiceId, `${invoiceId}:adj:%`), inArray(partnerCommissions.status, ["pending", "paid"])));
  const net = original.amount + adjustments.reduce((a, c) => a + c.amount, 0);
  const delta = target - net;
  if (delta === 0) return null;
  await db.insert(partnerCommissions).values({
    partnerId: original.partnerId,
    stripeInvoiceId: `${invoiceId}:adj:${adjustments.length + 1}`,
    referredUserId: original.referredUserId,
    siteId: original.siteId,
    base: Math.round(original.base * (target - net) / Math.max(full, 1)),
    amount: delta,
    currency: original.currency,
    availableAt: new Date(),
  });
  if (partner && delta < 0) {
    await partnerMail(partner, (t, eur) => ({
      subject: t("Διόρθωση σε προμήθεια που πληρώθηκε"),
      paragraphs: [t("Ένας πελάτης σας πήρε πίσω χρήματα από πληρωμή για την οποία σας έχουμε ήδη πληρώσει. Θα αφαιρεθούν {amount} από την επόμενη πληρωμή σας.", { amount: `<strong>${eur(-delta)}</strong>` })],
    }));
  }
  return target;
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
export const paidOn = (c: { availableAt: Date; amount?: number }) =>
  c.amount !== undefined && c.amount < 0 ? c.availableAt : new Date(c.availableAt.getTime() - HOLD_DAYS * 86_400_000);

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

/** The name visitors see on pages opened from a partner's link: the partner's own choice, or "First L." from their account. */
export function publicPartnerName(partner: Pick<Partner, "displayName">, userName: string | null | undefined) {
  const own = partner.displayName?.trim();
  if (own) return own.slice(0, 60);
  const parts = (userName ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
}

/** Looks up an active partner by the code in their link, for the "Recommended by" note. */
export async function partnerByCode(code: string) {
  const clean = code.trim().toLowerCase().slice(0, 60);
  if (!/^[a-z0-9-]+$/.test(clean)) return null;
  const [row] = await db
    .select({ p: partners, userName: users.name, archivedAt: users.archivedAt })
    .from(partners)
    .innerJoin(users, eq(users.id, partners.userId))
    .where(eq(partners.code, clean))
    .limit(1);
  if (!row || row.p.status !== "active" || row.archivedAt) return null;
  return { partner: row.p, name: publicPartnerName(row.p, row.userName) };
}

import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db, payments, sites, type Site, type User } from "@/lib/db";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { billingEnabled, teamInbox } from "@/lib/env";
import { planFor } from "@/lib/plans";
import { purgeSiteCache } from "@/lib/site-cache";
import { intlLocale } from "@/lib/i18n";
import { userT } from "@/lib/i18n/owner";
import { stripe } from "@/lib/stripe";

/*
 * Withdrawal from a new subscription within 14 days (EU Consumer Rights Directive, and the platform's terms §4):
 * the owner presses «Υπαναχώρηση από τη σύμβαση εδώ» and then «Επιβεβαίωση υπαναχώρησης». The subscription ends
 * at once, the first payment is refunded in full, and an acknowledgement with the statement, date and time is emailed.
 */

export const WITHDRAWAL_DAYS = 14;

/** Until when the site's subscription can be withdrawn from, or null when it can't (no first payment in the last 14 days). */
export async function subscriptionWithdrawalUntil(site: Pick<Site, "id" | "stripeSubscriptionId" | "subscriptionStatus">) {
  if (!billingEnabled() || !site.stripeSubscriptionId || site.subscriptionStatus === "canceled") return null;
  const [first] = await db
    .select({ createdAt: payments.createdAt })
    .from(payments)
    .where(and(eq(payments.siteId, site.id), eq(payments.status, "paid")))
    .orderBy(asc(payments.createdAt))
    .limit(1);
  if (!first) return null;
  const until = new Date(first.createdAt.getTime() + WITHDRAWAL_DAYS * 86_400_000);
  return until > new Date() ? until : null;
}

/** Ends the subscription, refunds the first payment and sends the acknowledgement. Returns whether the refund went through. */
export async function withdrawSubscription(site: Site, user: Pick<User, "email" | "name">) {
  const now = new Date();
  const when = new Intl.DateTimeFormat("el-GR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Nicosia" }).format(now);
  const [first] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.siteId, site.id), eq(payments.status, "paid")))
    .orderBy(asc(payments.createdAt))
    .limit(1);

  await stripe().subscriptions.cancel(site.stripeSubscriptionId!);
  let refunded = false;
  try {
    if (first) {
      const list = await stripe().invoicePayments.list({ invoice: first.stripeInvoiceId, limit: 1 });
      const pi = list.data[0]?.payment?.payment_intent;
      const id = typeof pi === "string" ? pi : pi?.id;
      if (id) {
        await stripe().refunds.create({ payment_intent: id }, { idempotencyKey: `withdraw-${site.id}-${first.stripeInvoiceId}` });
        refunded = true;
      }
    }
  } catch (e) {
    console.error("withdrawal refund failed", e);
  }
  await db.update(sites).set({ subscriptionStatus: "canceled", cancelAtPeriodEnd: false }).where(eq(sites.id, site.id));
  await purgeSiteCache(site.id);

  const plan = planFor(site.plan);
  const amount = first ? new Intl.NumberFormat("el-GR", { style: "currency", currency: first.currency }).format(first.amount / 100) : "";
  const rows = [
    ["Ονοματεπώνυμο", user.name || "—"],
    ["Email", user.email],
    ["Σύμβαση", `Συνδρομή ${plan.name} για τη σελίδα «${site.name}»`],
    ["Ημερομηνία και ώρα", when],
  ]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#71717a">${escapeHtml(k)}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("");
  // The acknowledgement on a durable medium, in the language of the person's account. The team copy stays Greek.
  const { t, locale } = await userT(site.userId);
  const fmtWhen = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Nicosia" }).format(now);
  const userAmount = first ? new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: first.currency }).format(first.amount / 100) : "";
  const userRows = [
    [t("Ονοματεπώνυμο"), user.name || "—"],
    ["Email", user.email],
    [t("Σύμβαση"), t("Συνδρομή {plan} για τη σελίδα «{site}»", { plan: t(plan.name), site: site.name })],
    [t("Ημερομηνία και ώρα"), fmtWhen],
  ]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#71717a">${escapeHtml(k)}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("");
  const ack = t("Λάβαμε την υπαναχώρησή σας");
  await sendEmail({
    to: user.email,
    subject: ack,
    html: emailLayout(
      ack,
      `<p>${t("Η δήλωσή σας:")}</p><table style="border-collapse:collapse;font-size:14px">${userRows}</table>
<p>${t("Η συνδρομή σταμάτησε και δεν θα υπάρξει άλλη χρέωση.")} ${refunded ? t("Επιστρέψαμε {amount} στην κάρτα σας· φαίνεται στον λογαριασμό σας σε 5 έως 10 ημέρες.", { amount: escapeHtml(userAmount) }) : t("Θα σας επιστρέψουμε {amount} στην κάρτα σας μέσα σε 14 ημέρες.", { amount: escapeHtml(userAmount) })}</p>
<p>${t("Η σελίδα σας βγαίνει offline, αλλά το περιεχόμενό της κρατιέται. Αν αλλάξετε γνώμη, ενεργοποιήστε ξανά ένα πακέτο από τις Ρυθμίσεις.")}</p>`,
    ),
  }).catch((e) => console.error("withdrawal ack failed", e));
  for (const to of teamInbox())
    await sendEmail({
      to,
      replyTo: user.email,
      subject: `Υπαναχώρηση συνδρομής: ${site.name}${refunded ? "" : " · ΧΡΕΙΑΖΕΤΑΙ ΧΕΙΡΟΚΙΝΗΤΗ ΕΠΙΣΤΡΟΦΗ"}`,
      html: emailLayout(
        "Υπαναχώρηση από συνδρομή",
        `<table style="border-collapse:collapse;font-size:14px">${rows}</table><p>${refunded ? `Η επιστροφή ${escapeHtml(amount)} έγινε αυτόματα.` : `Η αυτόματη επιστροφή δεν έγινε. Επιστρέψτε ${escapeHtml(amount)} από το Stripe μέσα σε 14 ημέρες (τιμολόγιο ${escapeHtml(first?.stripeInvoiceId ?? "—")}).`}</p>`,
      ),
    }).catch((e) => console.error("withdrawal team email failed", e));
  return { refunded, when };
}

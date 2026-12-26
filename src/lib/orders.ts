import "server-only";
import { notifySite } from "@/lib/notifications";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, orders, products, type Order, type Site } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { makeT, type Locale } from "@/lib/i18n";
import { userT } from "@/lib/i18n/owner";
import { formatMoney } from "@/lib/shop";
import { alreadyAsked, reviewInvite, reviewsOn } from "@/lib/reviews";
import { normalizeTheme } from "@/lib/theme";

/** Next order number for a site (1001, 1002, ...). Call inside the transaction that inserts the order. */
export async function nextOrderNumber(tx: Pick<typeof db, "execute" | "select">, siteId: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`order:${siteId}`}))`);
  const [row] = await tx.select({ max: sql<number | null>`max(${orders.number})` }).from(orders).where(eq(orders.siteId, siteId));
  return Math.max(1000, Number(row?.max ?? 1000)) + 1;
}

/** Takes the ordered quantities out of stock (or puts them back with sign = 1). Unlimited stock is skipped. */
export async function decrementStock(order: Order, sign: -1 | 1 = -1) {
  const ids = [...new Set(order.items.map((i) => i.productId))];
  if (!ids.length) return;
  await db.transaction(async (tx) => {
    const rows = await tx.select().from(products).where(and(eq(products.siteId, order.siteId), inArray(products.id, ids))).for("update");
    for (const p of rows) {
      const mine = order.items.filter((i) => i.productId === p.id);
      if (p.variants.length && mine.some((i) => i.variantId)) {
        const variants = p.variants.map((v) => {
          const qty = mine.filter((i) => i.variantId === v.id).reduce((a, i) => a + i.qty, 0);
          return qty && v.stock !== null ? { ...v, stock: Math.max(0, v.stock + sign * qty) } : v;
        });
        await tx.update(products).set({ variants }).where(eq(products.id, p.id));
      } else if (p.stock !== null) {
        const qty = mine.reduce((a, i) => a + i.qty, 0);
        await tx.update(products).set({ stock: Math.max(0, p.stock + sign * qty) }).where(eq(products.id, p.id));
      }
    }
  });
}

export const receiptUrl = (order: Pick<Order, "id" | "receiptToken">) => `${env.appUrl}/receipt/${order.receiptToken ?? order.id}`;

function itemsTable(order: Order, lang: Locale) {
  const t = makeT(lang);
  const money = (c: number) => formatMoney(c, order.currency, lang);
  const rows = order.items
    .map((i) => `<tr><td style="padding:6px 0">${i.qty} × ${escapeHtml(i.name)}</td><td style="text-align:right">${money(i.qty * i.price)}</td></tr>`)
    .join("");
  const ship =
    order.fulfilment === "pickup" ? t("Παραλαβή από το κατάστημα") : order.shippingMethod || { el: "Αποστολή", en: "Delivery", ru: "Доставка" }[lang]; // "Αποστολή" alone means "Send" elsewhere
  const discount = order.discount
    ? `<tr><td style="padding:6px 0;color:#16a34a">${t("Έκπτωση")}${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</td><td style="text-align:right;color:#16a34a">−${money(order.discount)}</td></tr>`
    : "";
  const vat = order.vat ? `<tr><td colspan="2" style="padding-top:4px;color:#71717a;font-size:13px">${t("Περιλαμβάνεται ΦΠΑ")} ${money(order.vat)}</td></tr>` : "";
  return `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}${discount}
    <tr><td style="padding:6px 0;color:#71717a">${escapeHtml(ship)}</td><td style="text-align:right;color:#71717a">${money(order.shipping)}</td></tr>
    <tr><td style="padding:8px 0;border-top:1px solid #e4e4e7"><strong>${t("Σύνολο")}</strong></td><td style="text-align:right;border-top:1px solid #e4e4e7"><strong>${money(order.total)}</strong></td></tr>${vat}</table>`;
}

/** Emails the customer and the shop owner about a new (or newly paid) order. */
export async function sendOrderEmails(site: Site, order: Order) {
  const theme = normalizeTheme(site.publishedTheme ?? site.theme);
  const lang = theme.language;
  const en = lang === "en";
  const c = order.customer;
  const owner = await ownerEmail(site);
  const payment = order.payment === "card" ? (en ? "Paid by card" : "Πληρώθηκε με κάρτα") : en ? "Pay on delivery / pickup" : "Πληρωμή κατά την παράδοση / παραλαβή";
  await sendEmail({
    to: c.email,
    fromName: theme.siteName,
    replyTo: owner ?? undefined,
    subject: en ? `Order #${order.number} · ${theme.siteName}` : `Παραγγελία #${order.number} · ${theme.siteName}`,
    html: emailLayout(
      en ? `Thank you for your order!` : `Ευχαριστούμε για την παραγγελία!`,
      `<p>${en ? "Order number" : "Αριθμός παραγγελίας"}: <strong>#${order.number}</strong><br>${payment}</p>${itemsTable(order, lang)}${emailButton(receiptUrl(order), en ? "View receipt" : "Απόδειξη")}`,
      theme.siteName,
    ),
  });
  if (owner) {
    // In the owner's own language (the customer's email above is in the shop's language).
    const { t: ot, locale: ol } = await userT(site.userId);
    const addr = [c.address, c.city, c.postcode].filter(Boolean).map((x) => escapeHtml(String(x))).join(", ");
    const ownerPayment = order.payment === "card" ? ot("Πληρώθηκε με κάρτα") : ot("Πληρωμή κατά την παράδοση / παραλαβή");
    await sendEmail({
      to: owner,
      replyTo: c.email,
      subject: ot("Νέα παραγγελία #{n} · {amount}", { n: order.number, amount: formatMoney(order.total, order.currency, ol) }),
      html: emailLayout(
        ot("Νέα παραγγελία #{n}", { n: order.number }),
        `<p>${escapeHtml(c.name)}<br>${escapeHtml(c.email)}${c.phone ? `<br>${escapeHtml(c.phone)}` : ""}${addr ? `<br>${addr}` : ""}</p>
         ${c.notes ? `<p>${escapeHtml(c.notes)}</p>` : ""}<p>${ownerPayment}</p>${itemsTable(order, ol)}
         ${emailButton(`${env.appUrl}/dashboard/sites/${site.id}/shop`, ot("Άνοιγμα παραγγελιών"))}`,
        site.name,
      ),
    });
  }
}

/** Marks a card order as paid once (idempotent), then updates stock and sends emails. */
export async function markOrderPaid(orderId: string, paymentIntent?: string | null) {
  const [order] = await db
    .update(orders)
    .set({ status: "paid", ...(paymentIntent ? { stripePaymentIntent: paymentIntent } : {}) })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending_payment")))
    .returning();
  if (!order) return null;
  const site = await db.query.sites.findFirst({ where: (s, { eq }) => eq(s.id, order.siteId) });
  await decrementStock(order);
  await notifySite(order.siteId, "order", { name: order.customer.name, number: order.number, amount: order.total, payment: "card" }, `/dashboard/sites/${order.siteId}/shop`);
  if (site) await sendOrderEmails(site, order);
  return order;
}

/** Tells the buyer that their order moved on: shipped (or ready for pickup), completed or cancelled. */
export async function sendOrderStatusEmail(site: Site, order: Order, status: Order["status"]) {
  if (!["shipped", "completed", "cancelled"].includes(status)) return;
  const theme = normalizeTheme(site.publishedTheme ?? site.theme);
  const en = theme.language === "en";
  const pickup = order.fulfilment === "pickup";
  const text: Record<string, [string, string]> = en
    ? {
        shipped: pickup ? ["Your order is ready for pickup", `Order #${order.number} is ready. ${theme.footer.address ? `Pick it up at ${theme.footer.address}.` : ""}`] : ["Your order is on its way", `Order #${order.number} has been shipped.`],
        completed: ["Thank you!", `Order #${order.number} is complete. We hope you enjoy it.`],
        cancelled: ["Your order was cancelled", `Order #${order.number} was cancelled. Reply to this email if you have any questions.`],
      }
    : {
        shipped: pickup ? ["Η παραγγελία σας είναι έτοιμη για παραλαβή", `Η παραγγελία #${order.number} είναι έτοιμη. ${theme.footer.address ? `Παραλαβή από: ${theme.footer.address}.` : ""}`] : ["Η παραγγελία σας στάλθηκε", `Η παραγγελία #${order.number} είναι καθ' οδόν.`],
        completed: ["Ευχαριστούμε!", `Η παραγγελία #${order.number} ολοκληρώθηκε. Ελπίζουμε να σας αρέσει.`],
        cancelled: ["Η παραγγελία σας ακυρώθηκε", `Η παραγγελία #${order.number} ακυρώθηκε. Απαντήστε σε αυτό το email για οποιαδήποτε απορία.`],
      };
  const [title, body] = text[status];
  // A completed order also asks once for a Google review, when the shop turned that on.
  const askReview = status === "completed" && reviewsOn(site) && !order.reviewAskedAt && !(await alreadyAsked(site.id, order.customer.email));
  const sent = await sendEmail({
    to: order.customer.email,
    fromName: theme.siteName,
    replyTo: (await ownerEmail(site)) ?? undefined,
    subject: `${title} · ${theme.siteName}`,
    html: emailLayout(title, `<p>${escapeHtml(body)}</p>${askReview ? reviewInvite(site, en) : ""}${itemsTable(order, theme.language)}`, theme.siteName),
  });
  if (sent && askReview) await db.update(orders).set({ reviewAskedAt: new Date() }).where(eq(orders.id, order.id));
}

/** Tells the buyer that money was returned. */
export async function sendRefundEmail(site: Site, order: Order, amount: number) {
  const lang = normalizeTheme(site.publishedTheme ?? site.theme).language;
  const en = lang === "en";
  const name = normalizeTheme(site.publishedTheme ?? site.theme).siteName || site.name;
  const money = formatMoney(amount, order.currency, lang);
  const how = order.payment === "card" ? (en ? "It will appear on your card within 5-10 working days." : "Θα εμφανιστούν στην κάρτα σας σε 5-10 εργάσιμες.") : "";
  return sendEmail({
    to: order.customer.email,
    subject: en ? `Refund for order #${order.number}` : `Επιστροφή χρημάτων για την παραγγελία #${order.number}`,
    fromName: name,
    replyTo: await ownerEmail(site),
    html: emailLayout(
      en ? "Refund issued" : "Έγινε επιστροφή χρημάτων",
      `<p>${en ? "We refunded" : "Σας επιστρέψαμε"} <strong>${escapeHtml(money)}</strong> ${en ? "for order" : "για την παραγγελία"} <strong>#${order.number}</strong>. ${how}</p>${emailButton(receiptUrl(order), en ? "View receipt" : "Απόδειξη")}`,
      name,
    ),
  });
}

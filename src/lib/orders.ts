import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, orders, products, type Order, type Site } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { formatMoney } from "@/lib/shop";
import { normalizeTheme } from "@/lib/theme";

/** Next order number for a site (1001, 1002, ...). Call inside the transaction that inserts the order. */
export async function nextOrderNumber(tx: Pick<typeof db, "execute" | "select">, siteId: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`order:${siteId}`}))`);
  const [row] = await tx.select({ max: sql<number | null>`max(${orders.number})` }).from(orders).where(eq(orders.siteId, siteId));
  return Math.max(1000, Number(row?.max ?? 1000)) + 1;
}

/** Takes the ordered quantities out of stock (products with unlimited stock are skipped). */
export async function decrementStock(order: Order) {
  const ids = order.items.map((i) => i.productId);
  if (!ids.length) return;
  const rows = await db.select({ id: products.id, stock: products.stock }).from(products).where(and(eq(products.siteId, order.siteId), inArray(products.id, ids)));
  for (const item of order.items) {
    const p = rows.find((r) => r.id === item.productId);
    if (p && p.stock !== null) {
      await db.update(products).set({ stock: sql`greatest(0, ${products.stock} - ${item.qty})` }).where(eq(products.id, p.id));
    }
  }
}

function itemsTable(order: Order, lang: "el" | "en") {
  const money = (c: number) => formatMoney(c, order.currency, lang);
  const rows = order.items
    .map((i) => `<tr><td style="padding:6px 0">${i.qty} × ${escapeHtml(i.name)}</td><td style="text-align:right">${money(i.qty * i.price)}</td></tr>`)
    .join("");
  const ship = order.fulfilment === "pickup" ? (lang === "en" ? "Pickup" : "Παραλαβή από το κατάστημα") : lang === "en" ? "Delivery" : "Αποστολή";
  return `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}
    <tr><td style="padding:6px 0;color:#71717a">${ship}</td><td style="text-align:right;color:#71717a">${money(order.shipping)}</td></tr>
    <tr><td style="padding:8px 0;border-top:1px solid #e4e4e7"><strong>${lang === "en" ? "Total" : "Σύνολο"}</strong></td><td style="text-align:right;border-top:1px solid #e4e4e7"><strong>${money(order.total)}</strong></td></tr></table>`;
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
    replyTo: owner ?? undefined,
    subject: en ? `Order #${order.number} · ${theme.siteName}` : `Παραγγελία #${order.number} · ${theme.siteName}`,
    html: emailLayout(
      en ? `Thank you for your order!` : `Ευχαριστούμε για την παραγγελία!`,
      `<p>${en ? "Order number" : "Αριθμός παραγγελίας"}: <strong>#${order.number}</strong><br>${payment}</p>${itemsTable(order, lang)}`,
      theme.siteName,
    ),
  });
  if (owner) {
    const addr = [c.address, c.city, c.postcode].filter(Boolean).map((x) => escapeHtml(String(x))).join(", ");
    await sendEmail({
      to: owner,
      replyTo: c.email,
      subject: `Νέα παραγγελία #${order.number} · ${formatMoney(order.total, order.currency, "el")}`,
      html: emailLayout(
        `Νέα παραγγελία #${order.number}`,
        `<p>${escapeHtml(c.name)}<br>${escapeHtml(c.email)}${c.phone ? `<br>${escapeHtml(c.phone)}` : ""}${addr ? `<br>${addr}` : ""}</p>
         ${c.notes ? `<p>${escapeHtml(c.notes)}</p>` : ""}<p>${payment}</p>${itemsTable(order, "el")}
         ${emailButton(`${env.appUrl}/dashboard/sites/${site.id}/shop`, "Άνοιγμα παραγγελιών")}`,
        site.name,
      ),
    });
  }
}

/** Marks a card order as paid once (idempotent), then updates stock and sends emails. */
export async function markOrderPaid(orderId: string) {
  const [order] = await db
    .update(orders)
    .set({ status: "paid" })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending_payment")))
    .returning();
  if (!order) return null;
  const site = await db.query.sites.findFirst({ where: (s, { eq }) => eq(s.id, order.siteId) });
  await decrementStock(order);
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
  await sendEmail({
    to: order.customer.email,
    replyTo: (await ownerEmail(site)) ?? undefined,
    subject: `${title} · ${theme.siteName}`,
    html: emailLayout(title, `<p>${escapeHtml(body)}</p>${itemsTable(order, theme.language)}`, theme.siteName),
  });
}

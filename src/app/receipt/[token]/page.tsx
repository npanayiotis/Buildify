import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, orders, sites } from "@/lib/db";
import { formatMoney, normalizeShop } from "@/lib/shop";
import { normalizeTheme } from "@/lib/theme";
import { PrintButton } from "./print";

export const metadata = { robots: { index: false } };

/** Printable receipt for one order, opened from the buyer's email (secret link) or the owner's dashboard. */
export default async function ReceiptPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = token.length >= 20 ? await db.query.orders.findFirst({ where: eq(orders.receiptToken, token) }) : null;
  if (!order) notFound();
  const site = await db.query.sites.findFirst({ where: eq(sites.id, order.siteId) });
  if (!site) notFound();
  const theme = normalizeTheme(site.publishedTheme ?? site.theme);
  const shop = normalizeShop(site.shop);
  const lang = theme.language;
  const en = lang === "en";
  const L = (el: string, english: string) => (en ? english : el);
  const money = (c: number) => formatMoney(c, order.currency, lang);
  const biz = shop.business ?? {};
  const c = order.customer;
  const date = new Intl.DateTimeFormat(en ? "en-GB" : "el-GR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Nicosia" }).format(order.createdAt);
  const rate = biz.vatRate ?? 0;

  return (
    <main lang={lang} className="syr-paper min-h-screen bg-zinc-100 px-4 py-10 text-zinc-900 print:bg-white print:p-0">
      <article className="mx-auto max-w-2xl rounded-2xl bg-snow p-8 shadow-sm ring-1 ring-zinc-200 print:shadow-none print:ring-0 sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-zinc-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold">{biz.legalName || theme.siteName}</h1>
            <p className="mt-1 whitespace-pre-line text-sm text-zinc-600">{biz.address || theme.footer.address}</p>
            {biz.vatNumber ? <p className="text-sm text-zinc-600">{L("ΑΦΜ / ΦΠΑ", "VAT no.")}: {biz.vatNumber}</p> : null}
            {theme.footer.phone ? <p className="text-sm text-zinc-600">{theme.footer.phone}</p> : null}
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">{L("Απόδειξη", "Receipt")}</p>
            <p className="text-xl font-bold">#{order.number}</p>
            <p className="text-sm text-zinc-600">{date}</p>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 border-b border-zinc-200 py-6 text-sm sm:grid-cols-2">
          <div>
            <h2 className="font-semibold text-zinc-500">{L("Πελάτης", "Customer")}</h2>
            <p className="mt-1">
              {c.name}
              <br />
              {c.email}
              {c.phone ? <><br />{c.phone}</> : null}
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-zinc-500">{order.fulfilment === "pickup" ? L("Παραλαβή", "Pickup") : L("Αποστολή", "Delivery")}</h2>
            <p className="mt-1">
              {order.fulfilment === "pickup" ? L("Από το κατάστημα", "From the store") : [c.address, c.city, c.postcode].filter(Boolean).join(", ")}
              <br />
              {order.payment === "card" ? L("Πληρωμή με κάρτα", "Paid by card") : L("Πληρωμή κατά την παράδοση", "Pay on delivery")}
            </p>
          </div>
        </section>

        <table className="mt-6 w-full text-sm">
          <thead className="text-left text-zinc-500">
            <tr>
              <th scope="col" className="pb-2 font-semibold">{L("Είδος", "Item")}</th>
              <th scope="col" className="pb-2 text-right font-semibold">{L("Ποσ.", "Qty")}</th>
              <th scope="col" className="pb-2 text-right font-semibold">{L("Τιμή", "Price")}</th>
              <th scope="col" className="pb-2 text-right font-semibold">{L("Σύνολο", "Total")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {order.items.map((i, k) => (
              <tr key={k}>
                <td className="py-2">{i.name}</td>
                <td className="py-2 text-right">{i.qty}</td>
                <td className="py-2 text-right">{money(i.price)}</td>
                <td className="py-2 text-right">{money(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-6 max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between"><dt className="text-zinc-600">{L("Υποσύνολο", "Subtotal")}</dt><dd>{money(order.subtotal)}</dd></div>
          {order.discount ? (
            <div className="flex justify-between text-green-700"><dt>{L("Έκπτωση", "Discount")}{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd>−{money(order.discount)}</dd></div>
          ) : null}
          <div className="flex justify-between"><dt className="text-zinc-600">{order.shippingMethod || L("Μεταφορικά", "Shipping")}</dt><dd>{money(order.shipping)}</dd></div>
          <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold"><dt>{L("Σύνολο", "Total")}</dt><dd>{money(order.total)}</dd></div>
          {order.vat ? (
            <div className="flex justify-between text-zinc-600"><dt>{L(`Περιλαμβάνεται ΦΠΑ ${rate}%`, `Includes VAT ${rate}%`)}</dt><dd>{money(order.vat)}</dd></div>
          ) : null}
          {order.refunded ? (
            <div className="flex justify-between text-red-700"><dt>{L("Επιστράφηκαν", "Refunded")}</dt><dd>−{money(order.refunded)}</dd></div>
          ) : null}
        </dl>

        <footer className="mt-10 flex items-center justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500">
          <span>{L("Ευχαριστούμε για την προτίμηση!", "Thank you for your order!")}</span>
          <PrintButton label={L("Εκτύπωση", "Print")} />
        </footer>
      </article>
    </main>
  );
}

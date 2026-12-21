import { asc, desc, eq } from "drizzle-orm";
import { ownedSiteOrError } from "@/lib/api";
import { toHHMM } from "@/lib/booking";
import { csvResponse } from "@/lib/csv";
import { bookings, db, formSubmissions, orders } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

const money = (c: number) => (c / 100).toFixed(2);
const stamp = (d: Date) => d.toISOString().replace("T", " ").slice(0, 16);

/**
 * The owner's data as CSV files that open in Excel: messages, orders, bookings and a combined customer list.
 * Available on every plan, to the owner and their team (staff included).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  const res = await ownedSiteOrError(id, "operate");
  if ("error" in res) return res.error;
  const site = res.site;
  const t = await getT();
  const name = (k: string) => `${k}-${site.slug}-${new Date().toISOString().slice(0, 10)}.csv`;

  if (kind === "messages") {
    const rows = await db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)).orderBy(desc(formSubmissions.createdAt));
    const extra = Array.from(new Set(rows.flatMap((r) => Object.keys(r.data ?? {}))));
    return csvResponse(
      name("messages"),
      [t("Ημερομηνία"), t("Όνομα"), "Email", t("Τηλέφωνο"), t("Μήνυμα"), ...extra],
      rows.map((r) => [stamp(r.createdAt), r.name, r.email, r.phone, r.message, ...extra.map((k) => r.data?.[k])]),
    );
  }

  if (kind === "orders") {
    const rows = await db.select().from(orders).where(eq(orders.siteId, site.id)).orderBy(desc(orders.createdAt));
    return csvResponse(
      name("orders"),
      [t("Αριθμός"), t("Ημερομηνία"), t("Κατάσταση"), t("Πελάτης"), "Email", t("Τηλέφωνο"), t("Διεύθυνση"), t("Πόλη"), t("Τ.Κ."), t("Είδη"), t("Υποσύνολο"), t("Έκπτωση"), t("Κουπόνι"), t("Μεταφορικά"), t("Σύνολο"), t("ΦΠΑ"), t("Επιστροφή"), t("Νόμισμα"), t("Πληρωμή"), t("Παράδοση")],
      rows.map((o) => [
        o.number,
        stamp(o.createdAt),
        o.status,
        o.customer.name,
        o.customer.email,
        o.customer.phone,
        o.customer.address,
        o.customer.city,
        o.customer.postcode,
        o.items.map((i) => `${i.qty} x ${i.name}`).join("; "),
        money(o.subtotal),
        money(o.discount),
        o.couponCode,
        money(o.shipping),
        money(o.total),
        money(o.vat),
        money(o.refunded),
        o.currency,
        o.payment,
        o.fulfilment,
      ]),
    );
  }

  if (kind === "bookings") {
    const rows = await db.select().from(bookings).where(eq(bookings.siteId, site.id)).orderBy(asc(bookings.date), asc(bookings.start));
    return csvResponse(
      name("bookings"),
      [t("Ημερομηνία"), t("Ώρα"), t("Υπηρεσία"), t("Άτομα"), t("Όνομα"), "Email", t("Τηλέφωνο"), t("Σημειώσεις"), t("Κατάσταση"), t("Από")],
      rows.map((b) => [b.date, toHHMM(b.start), b.serviceName, b.people, b.name, b.email, b.phone, b.notes, b.status, b.source]),
    );
  }

  if (kind === "customers") {
    // Everyone who ordered, booked or wrote, merged by email (or phone when there is no email).
    const [o, b, m] = await Promise.all([
      db.select().from(orders).where(eq(orders.siteId, site.id)),
      db.select().from(bookings).where(eq(bookings.siteId, site.id)),
      db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)),
    ]);
    type C = { name: string; email: string; phone: string; orders: number; spent: number; bookings: number; messages: number; last: Date };
    const map = new Map<string, C>();
    const touch = (name: string, email: string | null, phone: string | null, at: Date, f: (c: C) => void) => {
      const key = (email || phone || "").trim().toLowerCase();
      if (!key) return;
      const c = map.get(key) ?? { name, email: email ?? "", phone: phone ?? "", orders: 0, spent: 0, bookings: 0, messages: 0, last: at };
      if (!c.name) c.name = name;
      if (!c.phone && phone) c.phone = phone;
      if (at > c.last) c.last = at;
      f(c);
      map.set(key, c);
    };
    for (const x of o) touch(x.customer.name, x.customer.email, x.customer.phone ?? null, x.createdAt, (c) => { c.orders++; if (!["pending_payment", "cancelled"].includes(x.status)) c.spent += x.total - x.refunded; });
    for (const x of b) touch(x.name, x.email, x.phone, x.createdAt, (c) => c.bookings++);
    for (const x of m) touch(x.name ?? "", x.email, x.phone, x.createdAt, (c) => c.messages++);
    const list = [...map.values()].sort((a, z) => +z.last - +a.last);
    return csvResponse(
      name("customers"),
      [t("Όνομα"), "Email", t("Τηλέφωνο"), t("Παραγγελίες"), t("Αγορές"), t("Κρατήσεις"), t("Μηνύματα"), t("Τελευταία επαφή")],
      list.map((c) => [c.name, c.email, c.phone, c.orders, money(c.spent), c.bookings, c.messages, stamp(c.last)]),
    );
  }

  return new Response("Not found", { status: 404 });
}

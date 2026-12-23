import { siteCustomers } from "@/lib/customers";
import { asc, desc, eq } from "drizzle-orm";
import { ownedSiteOrError } from "@/lib/api";
import { toHHMM } from "@/lib/booking";
import { csvResponse } from "@/lib/csv";
import { blogPosts, bookings, db, formSubmissions, orders, pages, products } from "@/lib/db";
import { env } from "@/lib/env";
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
    const list = await siteCustomers(site.id);
    return csvResponse(
      name("customers"),
      [t("Όνομα"), "Email", t("Τηλέφωνο"), t("Παραγγελίες"), t("Αγορές"), t("Κρατήσεις"), t("Μηνύματα"), t("Τελευταία επαφή")],
      list.map((c) => [c.name, c.email, c.phone, c.orders, money(c.spent), c.bookings, c.messages, stamp(c.last)]),
    );
  }

  if (kind === "all") {
    // Everything the site holds, in one JSON file, so the owner can move to another provider (EU Data Act) or keep
    // a full copy. Free, at any time. Images are listed by address so they can be downloaded too.
    const full = await ownedSiteOrError(id, "manage");
    if ("error" in full) return full.error;
    const [pageRows, postRows, productRows, orderRows, bookingRows, messageRows] = await Promise.all([
      db.select().from(pages).where(eq(pages.siteId, site.id)).orderBy(asc(pages.position)),
      db.select().from(blogPosts).where(eq(blogPosts.siteId, site.id)),
      db.select().from(products).where(eq(products.siteId, site.id)).orderBy(asc(products.position)),
      db.select().from(orders).where(eq(orders.siteId, site.id)).orderBy(asc(orders.createdAt)),
      db.select().from(bookings).where(eq(bookings.siteId, site.id)).orderBy(asc(bookings.date)),
      db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)).orderBy(asc(formSubmissions.createdAt)),
    ]);
    const shop = site.shop ? { ...site.shop, stripeAccountId: undefined } : null;
    const data = {
      format: "syrvane-site-export",
      version: 1,
      exportedAt: new Date().toISOString(),
      site: {
        name: site.name,
        address: site.customDomain ? `https://${site.customDomain}` : site.liveUrl,
        template: site.templateId,
        plan: site.plan,
        theme: site.theme,
        publishedTheme: site.publishedTheme,
        settings: site.settings,
        booking: site.booking,
        shop,
        createdAt: site.createdAt,
      },
      pages: pageRows.map((p) => ({ path: p.path, title: p.title, titleAlt: p.titleAlt, showInNav: p.showInNav, draft: p.draft, published: p.published, draftAlt: p.draftAlt, publishedAlt: p.publishedAlt })),
      posts: postRows.map(({ siteId: _s, ...p }) => p),
      products: productRows.map(({ siteId: _s, ...p }) => p),
      orders: orderRows.map(({ siteId: _s, stripeSessionId: _ss, receiptToken: _r, ...o }) => o),
      bookings: bookingRows.map(({ siteId: _s, cancelToken: _c, ...b }) => b),
      messages: messageRows.map(({ siteId: _s, ...m }) => m),
    };
    let json = JSON.stringify(data, null, 2);
    // Uploaded images stored with the platform are addressed relative to it: make them absolute.
    json = json.replace(/"\/api\/media\//g, `"${env.appUrl}/api/media/`);
    const images = Array.from(
      new Set(
        (json.match(/https?:\/\/[^"\s\\]+/g) ?? []).filter((u) =>
          /\.(?:png|jpe?g|webp|gif|avif|svg)(?:[?#]|$)|images\.unsplash\.com\/|blob\.vercel-storage\.com\/|\/api\/media\//i.test(u),
        ),
      ),
    );
    const body = JSON.stringify({ ...JSON.parse(json), images }, null, 2);
    return new Response(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${site.slug}-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return new Response("Not found", { status: 404 });
}

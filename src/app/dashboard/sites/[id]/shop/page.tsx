import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { CreditCard, Package, Plus } from "lucide-react";
import { PlanLock } from "@/components/dashboard-bits";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, orders, products } from "@/lib/db";
import { env } from "@/lib/env";
import { getLocale, getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { formatMoney, normalizeShop } from "@/lib/shop";
import { getOwnedSite, listPages } from "@/lib/sites";
import { refreshStripeStatus } from "./actions";
import { ConnectStripeButton, OrderRow, ShopSettingsForm } from "./client";

export async function generateMetadata() {
  return { title: "E-shop" };
}

export default async function ShopPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ stripe?: string; saved?: string }> }) {
  const { id } = await params;
  const { stripe: stripeReturn, saved } = await searchParams;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const user = await requireUser();
  const site = await getOwnedSite(user.id, id);
  if (!planFor(site.plan).shop) {
    return (
      <PlanLock
        siteId={site.id}
        title={t("E-shop")}
        text={t("Πουλήστε online με καλάθι, απόθεμα, πληρωμή με κάρτα (απευθείας στον λογαριασμό σας) ή αντικαταβολή. Υπάρχει στο πακέτο Business.")}
      />
    );
  }
  if (stripeReturn === "return") await refreshStripeStatus(site.id).catch(() => null);
  const fresh = stripeReturn === "return" ? await getOwnedSite(user.id, id) : site;
  const shop = normalizeShop(fresh.shop);
  const lang = locale === "el" ? "el" : "en";
  const money = (c: number) => formatMoney(c, shop.currency, lang);
  const [productList, orderList, pageList] = await Promise.all([
    db.select().from(products).where(eq(products.siteId, site.id)).orderBy(asc(products.position), asc(products.createdAt)),
    db.select().from(orders).where(eq(orders.siteId, site.id)).orderBy(desc(orders.createdAt)).limit(200),
    listPages(site.id),
  ]);
  const hasBlock = pageList.some((p) => (p.draft.content ?? []).some((b) => b.type === "Products"));
  const dateFmt = new Intl.DateTimeFormat(locale === "el" ? "el-GR" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const open = orderList.filter((o) => ["new", "paid"].includes(o.status)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">E-shop</h1>
          <p className="mt-1 text-white/60">{t("Προϊόντα, παραγγελίες και πληρωμές της σελίδας σας.")}</p>
        </div>
        <ButtonLink href={`/dashboard/sites/${site.id}/shop/products/new`}>
          <Plus className="h-4 w-4" /> {t("Νέο προϊόν")}
        </ButtonLink>
      </div>

      {saved ? <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">{t("Το προϊόν αποθηκεύτηκε.")}</div> : null}
      {!hasBlock ? (
        <div className="rounded-xl bg-blue-500/10 p-4 text-sm text-blue-100 ring-1 ring-blue-400/30">
          {t("Για να εμφανίζονται τα προϊόντα, προσθέστε το block «Προϊόντα (e-shop)» σε μια σελίδα από τον επεξεργαστή (ή φτιάξτε νέα σελίδα «E-shop»).")}
        </div>
      ) : null}

      <Card className="p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold">
          {t("Παραγγελίες")} {open ? <Badge color="blue">{t("{n} νέες", { n: open })}</Badge> : null}
        </h2>
        {orderList.length === 0 ? (
          <p className="text-white/60">{t("Δεν υπάρχουν παραγγελίες ακόμα.")}</p>
        ) : (
          <div className="divide-y divide-white/10">
            {orderList.map((o) => (
              <OrderRow
                key={o.id}
                siteId={site.id}
                order={{
                  id: o.id,
                  number: o.number,
                  date: dateFmt.format(o.createdAt),
                  total: money(o.total),
                  shipping: money(o.shipping),
                  status: o.status,
                  payment: o.payment,
                  fulfilment: o.fulfilment,
                  customer: o.customer,
                  items: o.items.map((i) => ({ name: i.name, qty: i.qty, total: money(i.qty * i.price) })),
                }}
              />
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 font-display text-lg font-bold">{t("Προϊόντα")} <span className="text-sm font-normal text-white/45">({productList.length})</span></h2>
        {productList.length === 0 ? (
          <p className="text-white/60">{t("Προσθέστε το πρώτο σας προϊόν.")}</p>
        ) : (
          <div className="divide-y divide-white/10">
            {productList.map((p) => (
              <Link key={p.id} href={`/dashboard/sites/${site.id}/shop/products/${p.id}`} className="flex items-center gap-4 py-3 transition hover:bg-white/[0.03]">
                {p.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/5">
                    <Package className="h-5 w-5 text-white/30" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-sm text-white/50">
                    {p.category ? `${p.category} · ` : ""}
                    {p.stock === null ? t("Χωρίς όριο αποθέματος") : t("Απόθεμα: {n}", { n: p.stock })}
                  </p>
                </div>
                <span className="font-semibold">{money(p.price)}</span>
                {!p.active ? <Badge color="gray">{t("Κρυφό")}</Badge> : p.stock === 0 ? <Badge color="red">{t("Εξαντλήθηκε")}</Badge> : null}
              </Link>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="mb-1 flex items-center gap-2 font-display text-lg font-bold">
          <CreditCard className="h-5 w-5 text-white/45" /> {t("Πληρωμές με κάρτα")}
        </h2>
        <p className="mb-4 text-sm text-white/60">{t("Τα χρήματα πάνε απευθείας στον δικό σας λογαριασμό Stripe. Η Monderna δεν κρατά προμήθεια.")}</p>
        {!env.stripeSecretKey ? (
          <p className="text-sm text-amber-300">{t("Οι πληρωμές με κάρτα δεν είναι ρυθμισμένες στην πλατφόρμα ακόμα (Stripe). Μέχρι τότε δέχεστε αντικαταβολή / πληρωμή στο κατάστημα.")}</p>
        ) : shop.stripeReady ? (
          <p className="text-sm font-medium text-emerald-300">✓ {t("Ο λογαριασμός Stripe είναι συνδεδεμένος και δέχεται πληρωμές.")}</p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <ConnectStripeButton siteId={site.id} resume={Boolean(shop.stripeAccountId)} />
            {shop.stripeAccountId ? <span className="text-sm text-amber-300">{t("Η εγγραφή στο Stripe δεν έχει ολοκληρωθεί.")}</span> : null}
          </div>
        )}
      </Card>

      <ShopSettingsForm
        siteId={site.id}
        initial={{
          currency: shop.currency,
          shippingFee: (shop.shippingFee / 100).toFixed(2),
          freeShippingOver: (shop.freeShippingOver / 100).toFixed(2),
          delivery: shop.delivery,
          pickup: shop.pickup,
          cod: shop.cod,
          card: shop.card,
          cardAvailable: Boolean(shop.stripeReady),
        }}
      />
    </div>
  );
}

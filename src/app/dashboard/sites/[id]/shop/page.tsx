import { intlLocale } from "@/lib/i18n";
import { proxyImage } from "@/lib/img-proxy";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { CreditCard, Download, ExternalLink, Package, Plus } from "lucide-react";
import { PlanLock } from "@/components/dashboard-bits";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, orders, products } from "@/lib/db";
import { receiptUrl } from "@/lib/orders";
import { env } from "@/lib/env";
import { getLocale, getT } from "@/lib/i18n/server";
import { planFor, PLATFORM_FEE_PERCENT } from "@/lib/plans";
import { formatMoney, normalizeShop } from "@/lib/shop";
import { can, getOwnedSite, getSiteRole, listPages } from "@/lib/sites";
import { openStripeDashboard, refreshStripeStatus } from "./actions";
import { ConnectStripeButton, OrderRow, ShopExtrasForm, ShopSettingsForm } from "./client";
import { PriceChangeForm, SalesForm } from "./sales-client";
import { shopToday, shownPrice } from "@/lib/sales";

export async function generateMetadata() {
  return { title: "E-shop" };
}

export default async function ShopPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ stripe?: string; saved?: string }> }) {
  const { id } = await params;
  const { stripe: stripeReturn, saved } = await searchParams;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const user = await requireUser();
  const site = await getOwnedSite(user.id, id, "operate");
  const role = (await getSiteRole(user.id, id))!.role;
  const canManage = can(role, "manage");
  const isOwner = role === "owner";
  if (!planFor(site.plan).shop) {
    return (
      <PlanLock
        siteId={site.id}
        title={t("E-shop")}
        text={t("Πουλήστε online με καλάθι, απόθεμα, πληρωμή με κάρτα (απευθείας στον λογαριασμό σας) ή αντικαταβολή. Υπάρχει στο πακέτο E-shop.")}
      />
    );
  }
  if (stripeReturn === "return" && canManage) await refreshStripeStatus(site.id).catch(() => null);
  const fresh = stripeReturn === "return" ? await getOwnedSite(user.id, id, "operate") : site;
  const shop = normalizeShop(fresh.shop);
  const lang = locale;
  const money = (c: number) => formatMoney(c, shop.currency, lang);
  const [productList, orderList, pageList] = await Promise.all([
    db.select().from(products).where(eq(products.siteId, site.id)).orderBy(asc(products.position), asc(products.createdAt)),
    db.select().from(orders).where(eq(orders.siteId, site.id)).orderBy(desc(orders.createdAt)).limit(200),
    listPages(site.id),
  ]);
  const hasBlock = pageList.some((p) => (p.draft.content ?? []).some((b) => b.type === "Products"));
  const dateFmt = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" });
  const couponUses = new Map<string, number>();
  for (const o of orderList) if (o.couponCode) couponUses.set(o.couponCode, (couponUses.get(o.couponCode) ?? 0) + 1);
  const open = orderList.filter((o) => ["new", "paid"].includes(o.status)).length;
  const today = shopToday();
  const categories = [...new Set(productList.map((p) => p.category.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "el"));
  const productLite = productList.map((p) => ({ id: p.id, name: p.name, category: p.category, price: p.price }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">E-shop</h1>
          <p className="mt-1 text-white/60">{t("Προϊόντα, παραγγελίες και πληρωμές της σελίδας σας.")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/sites/${site.id}/export/orders`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15"
          >
            <Download className="h-4 w-4" /> {t("Παραγγελίες (CSV)")}
          </a>
          {canManage ? (
            <ButtonLink href={`/dashboard/sites/${site.id}/shop/products/new`}>
              <Plus className="h-4 w-4" /> {t("Νέο προϊόν")}
            </ButtonLink>
          ) : null}
        </div>
      </div>

      {saved ? <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">{t("Το προϊόν αποθηκεύτηκε.")}</div> : null}
      {!hasBlock && canManage ? (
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
                canRefund={canManage}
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
                  discount: o.discount ? money(o.discount) : null,
                  couponCode: o.couponCode,
                  shippingMethod: o.shippingMethod,
                  vat: o.vat ? money(o.vat) : null,
                  refunded: o.refunded ? money(o.refunded) : null,
                  refundable: ((o.total - o.refunded) / 100).toFixed(2),
                  receiptUrl: receiptUrl(o),
                  withdrawal: o.withdrawal ? { date: dateFmt.format(new Date(o.withdrawal.at)), note: o.withdrawal.note ?? "" } : null,
                  platformFee: o.platformFee ? money(Math.round((o.platformFee * (o.total - o.refunded)) / (o.total || 1))) : null,
                }}
              />
            ))}
          </div>
        )}
      </Card>

      {canManage ? (
      <>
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
                  <img src={proxyImage(p.images[0])} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/5">
                    <Package className="h-5 w-5 text-white/30" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-sm text-white/50">
                    {p.category ? `${p.category} · ` : ""}
                    {p.variants.length
                      ? t("{n} παραλλαγές", { n: p.variants.length })
                      : p.stock === null
                        ? t("Χωρίς όριο αποθέματος")
                        : t("Απόθεμα: {n}", { n: p.stock })}
                  </p>
                </div>
                {(() => {
                  const shown = shownPrice(shop, p, p.price, today);
                  return shown.percent ? (
                    <span className="text-right">
                      {shown.comparePrice ? <span className="block text-xs text-white/50 line-through">{money(shown.comparePrice)}</span> : null}
                      <span className="font-semibold text-sea">{money(shown.price)}</span>
                    </span>
                  ) : (
                    <span className="font-semibold">{money(p.price)}</span>
                  );
                })()}
                {!p.active ? <Badge color="gray">{t("Κρυφό")}</Badge> : p.stock === 0 ? <Badge color="red">{t("Εξαντλήθηκε")}</Badge> : null}
              </Link>
            ))}
          </div>
        )}
      </Card>

      {productList.length ? (
        <>
          <SalesForm
            siteId={site.id}
            today={today}
            lang={lang}
            categories={categories}
            products={productLite}
            initial={(shop.sales ?? []).map((x) => ({
              id: x.id,
              name: x.name,
              percent: String(x.percent),
              scope: x.scope,
              category: x.category ?? categories[0] ?? "",
              productIds: x.productIds ?? [],
              starts: x.starts ?? "",
              ends: x.ends ?? "",
              active: x.active,
            }))}
          />
          <PriceChangeForm siteId={site.id} categories={categories} products={productLite} money={{ currency: shop.currency, lang }} />
        </>
      ) : null}

      <Card className="p-6">
        <h2 className="mb-1 flex items-center gap-2 font-display text-lg font-bold">
          <CreditCard className="h-5 w-5 text-white/45" /> {t("Πληρωμές με κάρτα")}
        </h2>
        <p className="mb-4 text-sm text-white/60">{t("Τα χρήματα πάνε απευθείας στον δικό σας λογαριασμό Stripe. Η Syrvane κρατά {fee}% σε κάθε πληρωμή με κάρτα (στην αντικαταβολή τίποτα). Το Stripe έχει τις δικές του χρεώσεις.", { fee: PLATFORM_FEE_PERCENT })}</p>
        {!env.stripeSecretKey ? (
          <p className="text-sm text-amber-300">{t("Οι πληρωμές με κάρτα δεν είναι ρυθμισμένες στην πλατφόρμα ακόμα (Stripe). Μέχρι τότε δέχεστε αντικαταβολή / πληρωμή στο κατάστημα.")}</p>
        ) : shop.stripeReady ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-medium text-emerald-300">✓ {t("Ο λογαριασμός Stripe είναι συνδεδεμένος και δέχεται πληρωμές.")}</p>
            {isOwner ? (
              <form action={openStripeDashboard.bind(null, site.id)}>
                <button className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 hover:bg-white/15">
                  <ExternalLink className="h-3.5 w-3.5" /> {t("Άνοιγμα του Stripe μου")}
                </button>
              </form>
            ) : null}
          </div>
        ) : !isOwner ? (
          <p className="text-sm text-white/60">{t("Μόνο ο ιδιοκτήτης της σελίδας μπορεί να συνδέσει λογαριασμό Stripe, γιατί εκεί καταλήγουν τα χρήματα.")}</p>
        ) : (
          <div className="space-y-4">
            {!shop.stripeAccountId ? (
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-white/70">
                <li>{t("Πατήστε «Σύνδεση με Stripe». Ανοίγει η ασφαλής σελίδα εγγραφής του Stripe.")}</li>
                <li>{t("Συμπληρώστε τα στοιχεία σας και το IBAN όπου θα μπαίνουν τα χρήματα. Ο λογαριασμός είναι δωρεάν και μπορεί να είναι στο όνομά σας ή της εταιρείας σας.")}</li>
                <li>{t("Επιστρέφετε αυτόματα εδώ. Από εκεί και πέρα οι πελάτες πληρώνουν με κάρτα, Apple Pay ή Google Pay και το Stripe μεταφέρει τα χρήματα στην τράπεζά σας.")}</li>
              </ol>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              <ConnectStripeButton siteId={site.id} resume={Boolean(shop.stripeAccountId)} />
              {shop.stripeAccountId ? <span className="text-sm text-amber-300">{t("Η εγγραφή στο Stripe δεν έχει ολοκληρωθεί.")}</span> : null}
            </div>
            <p className="text-xs text-white/60">{t("Τα στοιχεία της κάρτας των πελατών σας δεν περνούν ποτέ από εμάς ούτε από εσάς: τα χειρίζεται το Stripe.")}</p>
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

      <ShopExtrasForm
        siteId={site.id}
        currency={shop.currency}
        initial={{
          rates: (shop.shippingRates ?? []).map((r) => ({ id: r.id, name: r.name, price: (r.price / 100).toFixed(2), freeOver: (r.freeOver / 100).toFixed(2) })),
          coupons: (shop.coupons ?? []).map((c) => ({
            code: c.code,
            type: c.type,
            value: c.type === "fixed" ? (c.value / 100).toFixed(2) : String(c.value),
            minSubtotal: c.minSubtotal ? (c.minSubtotal / 100).toFixed(2) : "",
            expires: c.expires,
            maxUses: c.maxUses ? String(c.maxUses) : "",
            active: c.active,
            used: couponUses.get(c.code) ?? 0,
          })),
          legalName: shop.business?.legalName ?? "",
          vatNumber: shop.business?.vatNumber ?? "",
          address: shop.business?.address ?? "",
          vatRate: shop.business?.vatRate ? String(shop.business.vatRate) : "",
        }}
      />
      </>
      ) : null}
    </div>
  );
}

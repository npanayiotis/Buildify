"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, orders, products, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { republishIfLive } from "@/lib/publish";
import type { ProductOption, ProductVariant } from "@/lib/db/schema";
import { buildVariants } from "@/lib/product";
import { normalizeShop, parseMoney } from "@/lib/shop";
import { getOwnedSite } from "@/lib/sites";
import { stripe } from "@/lib/stripe";
import { decrementStock, sendOrderStatusEmail, sendRefundEmail } from "@/lib/orders";
import type { Coupon, Sale, ShippingRate } from "@/lib/db/schema";
import { recordPrices } from "@/lib/price-log";
import { MAX_SALE_PERCENT, shopToday } from "@/lib/sales";

async function shopSite(siteId: string, need: "owner" | "manage" | "operate" = "manage") {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, need);
  if (!planFor(site.plan).shop) throw new Error((await getT())("Το e-shop υπάρχει στο πακέτο E-shop."));
  return { user, site };
}

const done = (siteId: string) => {
  after(() => republishIfLive(siteId));
  revalidatePath(`/dashboard/sites/${siteId}/shop`);
};

export type FormState = { error?: string; ok?: boolean } | undefined;

export async function saveShopSettings(siteId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const t = await getT();
  const { site } = await shopSite(siteId);
  const current = normalizeShop(site.shop);
  const delivery = form.get("delivery") === "on";
  const pickup = form.get("pickup") === "on";
  const cod = form.get("cod") === "on";
  const card = form.get("card") === "on";
  if (!delivery && !pickup) return { error: t("Ενεργοποιήστε αποστολή ή παραλαβή.") };
  if (!cod && !card) return { error: t("Ενεργοποιήστε τουλάχιστον έναν τρόπο πληρωμής.") };
  const currency = String(form.get("currency") ?? "EUR").toUpperCase();
  await db
    .update(sites)
    .set({
      shop: {
        ...current,
        currency: ["EUR", "GBP", "USD"].includes(currency) ? currency : "EUR",
        shippingFee: parseMoney(String(form.get("shippingFee") ?? "0")) ?? 0,
        freeShippingOver: parseMoney(String(form.get("freeShippingOver") ?? "0")) ?? 0,
        delivery,
        pickup,
        cod,
        card,
      },
    })
    .where(eq(sites.id, site.id));
  done(site.id);
  return { ok: true };
}

/** Starts (or resumes) Stripe Connect onboarding so card payments go straight to the shop owner's account. */
export async function connectStripe(siteId: string) {
  // Only the owner: whoever finishes this sign-up decides which bank account the shop's money goes to.
  const { user, site } = await shopSite(siteId, "owner");
  const shop = normalizeShop(site.shop);
  let accountId = shop.stripeAccountId;
  if (!accountId) {
    const account = await stripe().accounts.create({
      type: "express",
      email: user.email,
      business_profile: { name: site.name, url: site.liveUrl ?? undefined },
      metadata: { siteId: site.id },
    });
    accountId = account.id;
    await db.update(sites).set({ shop: { ...shop, stripeAccountId: accountId, stripeReady: false } }).where(eq(sites.id, site.id));
  }
  const link = await stripe().accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    refresh_url: `${env.appUrl}/dashboard/sites/${site.id}/shop?stripe=refresh`,
    return_url: `${env.appUrl}/dashboard/sites/${site.id}/shop?stripe=return`,
  });
  redirect(link.url);
}

/** Re-reads the connected account and stores whether it can accept payments. */
export async function refreshStripeStatus(siteId: string) {
  const { site } = await shopSite(siteId);
  const shop = normalizeShop(site.shop);
  if (!shop.stripeAccountId || !env.stripeSecretKey) return false;
  const account = await stripe().accounts.retrieve(shop.stripeAccountId);
  const ready = Boolean(account.charges_enabled);
  if (ready !== Boolean(shop.stripeReady)) {
    await db.update(sites).set({ shop: { ...shop, stripeReady: ready, card: ready ? true : shop.card } }).where(eq(sites.id, site.id));
    done(site.id);
  }
  return ready;
}

export async function saveProduct(siteId: string, productId: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const t = await getT();
  const { site } = await shopSite(siteId);
  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  if (!name) return { error: t("Γράψτε όνομα προϊόντος.") };
  const price = parseMoney(String(form.get("price") ?? ""));
  if (price === null || price <= 0) return { error: t("Γράψτε σωστή τιμή, π.χ. 12,50.") };
  const compareRaw = String(form.get("comparePrice") ?? "").trim();
  const comparePrice = compareRaw ? parseMoney(compareRaw) : null;
  const stockRaw = String(form.get("stock") ?? "").trim();
  const stock = stockRaw === "" ? null : Math.max(0, Math.round(Number(stockRaw)) || 0);
  let images: string[] = [];
  try {
    images = (JSON.parse(String(form.get("images") ?? "[]")) as unknown[]).filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u)).slice(0, 8);
  } catch {}
  let options: ProductOption[] = [];
  let variants: ProductVariant[] = [];
  try {
    const raw = JSON.parse(String(form.get("variants") ?? "{}")) as { options?: unknown; variants?: unknown };
    options = (Array.isArray(raw.options) ? raw.options : [])
      .slice(0, 3)
      .map((o) => ({
        name: String((o as ProductOption).name ?? "").trim().slice(0, 40),
        values: [...new Set((Array.isArray((o as ProductOption).values) ? (o as ProductOption).values : []).map((v) => String(v).trim().slice(0, 40)).filter(Boolean))].slice(0, 30),
      }))
      .filter((o) => o.name && o.values.length);
    const submitted = (Array.isArray(raw.variants) ? raw.variants : []) as { id?: unknown; values?: unknown; price?: unknown; stock?: unknown; sku?: unknown }[];
    const clean: ProductVariant[] = submitted
      .filter((v) => typeof v.id === "string" && v.values && typeof v.values === "object")
      .map((v) => {
        const priceRaw = String(v.price ?? "").trim();
        const stockRaw = String(v.stock ?? "").trim();
        const p = priceRaw ? parseMoney(priceRaw) : null;
        return {
          id: String(v.id).slice(0, 40),
          values: Object.fromEntries(Object.entries(v.values as Record<string, unknown>).map(([k, x]) => [k, String(x)])),
          price: p !== null && p > 0 ? p : null,
          stock: stockRaw === "" ? null : Math.max(0, Math.round(Number(stockRaw)) || 0),
          sku: String(v.sku ?? "").trim().slice(0, 60),
        };
      });
    variants = buildVariants(options, clean);
  } catch {}
  if (!variants.length) options = [];
  const values = {
    name,
    options,
    variants,
    description: String(form.get("description") ?? "").trim().slice(0, 2000),
    category: String(form.get("category") ?? "").trim().slice(0, 60),
    price,
    comparePrice: comparePrice && comparePrice > price ? comparePrice : null,
    stock,
    images,
    active: form.get("active") === "on",
  };
  if (productId) {
    await recordPrices(site.id, undefined, { before: true });
    await db.update(products).set(values).where(and(eq(products.id, productId), eq(products.siteId, site.id)));
  } else {
    const [max] = await db.select({ n: sql<number | null>`max(${products.position})` }).from(products).where(eq(products.siteId, site.id));
    await db.insert(products).values({ ...values, siteId: site.id, position: Number(max?.n ?? 0) + 1 });
  }
  await recordPrices(site.id);
  done(site.id);
  redirect(`/dashboard/sites/${site.id}/shop?saved=1`);
}

export async function deleteProduct(siteId: string, productId: string) {
  const { site } = await shopSite(siteId);
  await db.delete(products).where(and(eq(products.id, productId), eq(products.siteId, site.id)));
  done(site.id);
  redirect(`/dashboard/sites/${site.id}/shop`);
}

export async function setOrderStatus(siteId: string, orderId: string, status: "new" | "paid" | "shipped" | "completed" | "cancelled" | "refunded") {
  const { site } = await shopSite(siteId, "operate");
  const before = await db.query.orders.findFirst({ where: and(eq(orders.id, orderId), eq(orders.siteId, site.id)) });
  if (!before) return;
  const [order] = await db.update(orders).set({ status }).where(eq(orders.id, before.id)).returning();
  if (order && before.status !== status) after(() => sendOrderStatusEmail(site, order, status).catch((e) => console.error("order email failed", e)));
  revalidatePath(`/dashboard/sites/${site.id}/shop`);
}

/** Shipping rates, coupons and business details for receipts. */
export async function saveShopExtras(siteId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const t = await getT();
  const { site } = await shopSite(siteId);
  const current = normalizeShop(site.shop);
  let rates: ShippingRate[] = [];
  let coupons: Coupon[] = [];
  try {
    rates = (JSON.parse(String(form.get("rates") ?? "[]")) as Record<string, unknown>[])
      .slice(0, 10)
      .map((r, i) => ({
        id: String(r.id || `r${i}`).slice(0, 30),
        name: String(r.name ?? "").trim().slice(0, 60),
        price: parseMoney(String(r.price ?? "0")) ?? 0,
        freeOver: parseMoney(String(r.freeOver ?? "0")) ?? 0,
      }))
      .filter((r) => r.name);
    coupons = (JSON.parse(String(form.get("coupons") ?? "[]")) as Record<string, unknown>[])
      .slice(0, 50)
      .map((c) => {
        const type = c.type === "fixed" ? "fixed" : "percent";
        const value = type === "fixed" ? (parseMoney(String(c.value ?? "0")) ?? 0) : Math.min(100, Math.max(0, Math.round(Number(c.value) || 0)));
        const expires = /^\d{4}-\d{2}-\d{2}$/.test(String(c.expires ?? "")) ? String(c.expires) : "";
        return {
          code: String(c.code ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 30),
          type,
          value,
          minSubtotal: parseMoney(String(c.minSubtotal ?? "0")) ?? 0,
          expires,
          maxUses: Math.max(0, Math.round(Number(c.maxUses) || 0)),
          active: c.active !== false,
        } satisfies Coupon;
      })
      .filter((c) => c.code && c.value > 0);
  } catch {
    return { error: t("Κάτι πήγε στραβά. Δοκιμάστε ξανά.") };
  }
  if (new Set(coupons.map((c) => c.code)).size !== coupons.length) return { error: t("Δύο κουπόνια έχουν τον ίδιο κωδικό.") };
  const vatRate = Math.min(30, Math.max(0, Number(String(form.get("vatRate") ?? "0").replace(",", ".")) || 0));
  await db
    .update(sites)
    .set({
      shop: {
        ...current,
        shippingRates: rates,
        coupons,
        business: {
          legalName: String(form.get("legalName") ?? "").trim().slice(0, 120),
          vatNumber: String(form.get("vatNumber") ?? "").trim().slice(0, 40),
          address: String(form.get("bizAddress") ?? "").trim().slice(0, 300),
          vatRate,
        },
      },
    })
    .where(eq(sites.id, site.id));
  done(site.id);
  return { ok: true };
}

/**
 * Gives money back to the buyer. Card orders are refunded through the owner's own Stripe account;
 * cash orders are only recorded. Optionally puts the items back in stock.
 */
export async function refundOrder(siteId: string, orderId: string, amountText: string, restock: boolean): Promise<FormState> {
  const t = await getT();
  const { site } = await shopSite(siteId, "manage");
  const order = await db.query.orders.findFirst({ where: and(eq(orders.id, orderId), eq(orders.siteId, site.id)) });
  if (!order) return { error: t("Η παραγγελία δεν βρέθηκε.") };
  const left = order.total - order.refunded;
  const amount = amountText.trim() ? parseMoney(amountText) : left;
  if (amount === null || amount <= 0 || amount > left) return { error: t("Γράψτε ποσό έως {max}.", { max: (left / 100).toFixed(2) }) };
  const shop = normalizeShop(site.shop);
  if (order.payment === "card" && order.status !== "pending_payment") {
    if (!order.stripePaymentIntent || !shop.stripeAccountId || !env.stripeSecretKey)
      return { error: t("Δεν βρέθηκε η πληρωμή στο Stripe. Κάντε την επιστροφή από τον λογαριασμό σας στο Stripe.") };
    try {
      // refund_application_fee: Syrvane gives back its 1% on the refunded part too.
      await stripe().refunds.create({ payment_intent: order.stripePaymentIntent, amount, refund_application_fee: true }, { stripeAccount: shop.stripeAccountId, idempotencyKey: `refund-${order.id}-${order.refunded}-${amount}` });
    } catch (e) {
      return { error: e instanceof Error ? e.message : t("Το Stripe δεν δέχτηκε την επιστροφή.") };
    }
  }
  const refunded = order.refunded + amount;
  const full = refunded >= order.total;
  const [updated] = await db
    .update(orders)
    .set({ refunded, ...(full ? { status: "refunded" as const } : {}) })
    .where(eq(orders.id, order.id))
    .returning();
  if (restock && order.status !== "cancelled" && order.status !== "pending_payment") await decrementStock(order, 1);
  after(() => sendRefundEmail(site, updated, amount).catch((e) => console.error("refund email failed", e)));
  revalidatePath(`/dashboard/sites/${site.id}/shop`);
  after(() => republishIfLive(site.id));
  return { ok: true };
}

/** One-time link into the owner's own Stripe Express dashboard (payouts, refunds, disputes). */
export async function openStripeDashboard(siteId: string) {
  const { site } = await shopSite(siteId, "owner");
  const shop = normalizeShop(site.shop);
  if (!shop.stripeAccountId) redirect(`/dashboard/sites/${site.id}/shop`);
  const link = await stripe().accounts.createLoginLink(shop.stripeAccountId);
  redirect(link.url);
}

/** Saves the shop's sales (percentage off everything, a category or chosen products, between dates). */
export async function saveSales(siteId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const t = await getT();
  const { site } = await shopSite(siteId);
  const current = normalizeShop(site.shop);
  const date = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v ?? "")) ? String(v) : "");
  let sales: Sale[] = [];
  try {
    sales = (JSON.parse(String(form.get("sales") ?? "[]")) as Record<string, unknown>[]).slice(0, 30).map((s, i) => {
      const scope = s.scope === "category" ? "category" : s.scope === "products" ? "products" : "all";
      return {
        id: String(s.id || `s${Date.now().toString(36)}${i}`).slice(0, 40),
        name: String(s.name ?? "").trim().slice(0, 60),
        percent: Math.min(MAX_SALE_PERCENT, Math.max(0, Math.round(Number(String(s.percent ?? "").replace(",", ".")) || 0))),
        scope,
        category: scope === "category" ? String(s.category ?? "").slice(0, 80) : undefined,
        productIds: scope === "products" ? (Array.isArray(s.productIds) ? s.productIds.map(String).slice(0, 500) : []) : undefined,
        starts: date(s.starts),
        ends: date(s.ends),
        active: s.active !== false,
      } satisfies Sale;
    });
  } catch {
    return { error: t("Κάτι πήγε στραβά. Δοκιμάστε ξανά.") };
  }
  for (const s of sales) {
    if (!(s.percent > 0)) return { error: t("Βάλτε ποσοστό έκπτωσης από 1 έως {max}% σε κάθε προσφορά.", { max: MAX_SALE_PERCENT }) };
    if (s.scope === "category" && !s.category) return { error: t("Διαλέξτε κατηγορία για την προσφορά «{name}».", { name: s.name || "—" }) };
    if (s.scope === "products" && !s.productIds?.length) return { error: t("Διαλέξτε τουλάχιστον ένα προϊόν για την προσφορά «{name}».", { name: s.name || "—" }) };
    if (s.starts && s.ends && s.ends < s.starts) return { error: t("Η προσφορά «{name}» λήγει πριν ξεκινήσει.", { name: s.name || "—" }) };
  }
  // The reduction of a sale counts from the day it was switched on (or its start date), for the 30-day price rule.
  const today = shopToday();
  for (const s of sales) {
    const before = current.sales?.find((o) => o.id === s.id);
    s.since = before && before.active && s.active && before.percent === s.percent && before.since ? before.since : today;
  }
  await recordPrices(site.id, current, { before: true });
  const next = { ...current, sales };
  await db.update(sites).set({ shop: next }).where(eq(sites.id, site.id));
  await recordPrices(site.id, next);
  done(site.id);
  return { ok: true };
}

/**
 * Changes many prices at once: up or down by a percentage, for every product or one category.
 * Variant prices change with them. Rounded to the cent, or to the nearest 10 cents if asked.
 */
export type PriceChangeState = { error?: string; ok?: boolean; changed?: number } | undefined;

export async function changePrices(siteId: string, _prev: PriceChangeState, form: FormData): Promise<PriceChangeState> {
  const t = await getT();
  const { site } = await shopSite(siteId);
  const percent = Number(String(form.get("percent") ?? "").replace(",", "."));
  const direction = form.get("direction") === "down" ? -1 : 1;
  const category = String(form.get("category") ?? "");
  const roundTen = form.get("round") === "10";
  if (!Number.isFinite(percent) || percent <= 0 || percent > 90) return { error: t("Βάλτε ποσοστό από 0,1 έως 90%.") };
  const factor = 1 + (direction * percent) / 100;
  const adjust = (c: number) => {
    const v = c * factor;
    return Math.max(1, roundTen ? Math.round(v / 10) * 10 : Math.round(v));
  };
  const rows = await db
    .select()
    .from(products)
    .where(category ? and(eq(products.siteId, site.id), eq(products.category, category)) : eq(products.siteId, site.id));
  await recordPrices(site.id, undefined, { before: true });
  for (const p of rows) {
    await db
      .update(products)
      .set({
        price: adjust(p.price),
        comparePrice: p.comparePrice ? adjust(p.comparePrice) : p.comparePrice,
        variants: p.variants.map((v) => (v.price ? { ...v, price: adjust(v.price) } : v)),
      })
      .where(eq(products.id, p.id));
  }
  await recordPrices(site.id);
  done(site.id);
  return { ok: true, changed: rows.length };
}

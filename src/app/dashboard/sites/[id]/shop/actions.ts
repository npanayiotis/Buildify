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
import { normalizeShop, parseMoney } from "@/lib/shop";
import { getOwnedSite } from "@/lib/sites";
import { stripe } from "@/lib/stripe";
import { sendOrderStatusEmail } from "@/lib/orders";

async function shopSite(siteId: string) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (!planFor(site.plan).shop) throw new Error((await getT())("Το e-shop υπάρχει στο πακέτο Business."));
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
  const { user, site } = await shopSite(siteId);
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
  const values = {
    name,
    description: String(form.get("description") ?? "").trim().slice(0, 2000),
    category: String(form.get("category") ?? "").trim().slice(0, 60),
    price,
    comparePrice: comparePrice && comparePrice > price ? comparePrice : null,
    stock,
    images,
    active: form.get("active") === "on",
  };
  if (productId) {
    await db.update(products).set(values).where(and(eq(products.id, productId), eq(products.siteId, site.id)));
  } else {
    const [max] = await db.select({ n: sql<number | null>`max(${products.position})` }).from(products).where(eq(products.siteId, site.id));
    await db.insert(products).values({ ...values, siteId: site.id, position: Number(max?.n ?? 0) + 1 });
  }
  done(site.id);
  redirect(`/dashboard/sites/${site.id}/shop?saved=1`);
}

export async function deleteProduct(siteId: string, productId: string) {
  const { site } = await shopSite(siteId);
  await db.delete(products).where(and(eq(products.id, productId), eq(products.siteId, site.id)));
  done(site.id);
  redirect(`/dashboard/sites/${site.id}/shop`);
}

export async function setOrderStatus(siteId: string, orderId: string, status: "new" | "paid" | "shipped" | "completed" | "cancelled") {
  const { site } = await shopSite(siteId);
  const before = await db.query.orders.findFirst({ where: and(eq(orders.id, orderId), eq(orders.siteId, site.id)) });
  if (!before) return;
  const [order] = await db.update(orders).set({ status }).where(eq(orders.id, before.id)).returning();
  if (order && before.status !== status) after(() => sendOrderStatusEmail(site, order, status).catch((e) => console.error("order email failed", e)));
  revalidatePath(`/dashboard/sites/${site.id}/shop`);
}

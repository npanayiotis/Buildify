import { notifySite } from "@/lib/notifications";
import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { and, eq, gt, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db, orders, products, type OrderItem } from "@/lib/db";
import { env } from "@/lib/env";
import { decrementStock, nextOrderNumber, sendOrderEmails } from "@/lib/orders";
import { PLATFORM_FEE_PERCENT, planFor } from "@/lib/plans";
import { hasVariants, variantLabel, variantPrice } from "@/lib/product";
import { clientIp, cors, preflight, publicSite, rateLimited, rateLimitedShared, safeReturnUrl } from "@/lib/public-api";
import { applyCoupon, normalizeShop, shippingFor, vatIncluded } from "@/lib/shop";
import { discounted, salePercent, shopToday } from "@/lib/sales";
import { stripe } from "@/lib/stripe";
import { normalizeTheme } from "@/lib/theme";

export const OPTIONS = preflight;

const schema = z.object({
  items: z
    .array(z.object({ id: z.string().min(1).max(60), variant: z.string().max(60).optional().nullable(), qty: z.coerce.number().int().min(1).max(99) }))
    .min(1)
    .max(50),
  fulfilment: z.enum(["delivery", "pickup"]),
  payment: z.enum(["card", "cod"]),
  rate: z.string().max(60).optional().nullable(),
  coupon: z.string().trim().max(40).optional().nullable(),
  returnUrl: z.string().url().max(500),
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(200),
    phone: z.string().trim().min(5).max(40),
    address: z.string().trim().max(200).optional(),
    city: z.string().trim().max(80).optional(),
    postcode: z.string().trim().max(20).optional(),
    notes: z.string().trim().max(1000).optional(),
  }),
  /** "No review email, please": the chance to object when the email is collected (ePrivacy Art. 13(2)). */
  noReview: z.boolean().optional(),
});

/** Creates an order from the cart. Prices, stock, shipping and coupons always come from the database, never from the browser. */
export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const site = await publicSite(siteId);
  const en = site ? normalizeTheme(site.publishedTheme ?? site.theme).language === "en" : false;
  const E = (el: string, english: string) => (en ? english : el);
  if (rateLimited(`order:${siteId}:${clientIp(req)}`, 8)) return cors({ error: E("Πολλές προσπάθειες, δοκιμάστε σε λίγο.", "Too many attempts, try again shortly.") }, 429);
  if (!site || !planFor(site.plan).shop) return cors({ error: E("Το κατάστημα δεν είναι διαθέσιμο.", "The shop is not available.") }, 404);
  if (await rateLimitedShared(`order:${site.id}:${clientIp(req)}`, 20, 3600_000)) return cors({ error: E("Πολλές προσπάθειες, δοκιμάστε σε λίγο.", "Too many attempts, try again shortly.") }, 429);
  const shop = normalizeShop(site.shop);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return cors({ error: E("Ελέγξτε τα στοιχεία σας.", "Please check your details.") }, 400);
  const d = parsed.data;

  const cardReady = Boolean(shop.card && shop.stripeReady && shop.stripeAccountId && env.stripeSecretKey);
  if (d.payment === "card" && !cardReady) return cors({ error: E("Η πληρωμή με κάρτα δεν είναι διαθέσιμη.", "Card payment is not available.") }, 400);
  if (d.payment === "cod" && !shop.cod) return cors({ error: E("Επιλέξτε πληρωμή με κάρτα.", "Please pay by card.") }, 400);
  if (d.fulfilment === "delivery" && !shop.delivery) return cors({ error: E("Διαθέσιμη μόνο παραλαβή.", "Pickup only.") }, 400);
  if (d.fulfilment === "pickup" && !shop.pickup && shop.delivery) return cors({ error: E("Διαθέσιμη μόνο αποστολή.", "Delivery only.") }, 400);
  if (d.fulfilment === "delivery" && (!d.customer.address || !d.customer.city)) return cors({ error: E("Συμπληρώστε τη διεύθυνση.", "Please enter your address.") }, 400);

  const ids = [...new Set(d.items.map((i) => i.id))];
  const rows = await db.select().from(products).where(and(eq(products.siteId, site.id), eq(products.active, true), inArray(products.id, ids)));
  // Card orders still at Stripe hold their items for 30 minutes, so two buyers can't pay for the last one.
  const held = new Map<string, number>();
  const pending = await db
    .select({ items: orders.items })
    .from(orders)
    .where(and(eq(orders.siteId, site.id), eq(orders.status, "pending_payment"), gt(orders.createdAt, new Date(Date.now() - 30 * 60_000))));
  for (const o of pending) for (const i of o.items) held.set(i.variantId ?? i.productId, (held.get(i.variantId ?? i.productId) ?? 0) + i.qty);
  const items: OrderItem[] = [];
  const today = shopToday();
  const wanted = new Map<string, number>(); // product or variant -> total qty in the cart
  for (const line of d.items) {
    const p = rows.find((r) => r.id === line.id);
    if (!p) return cors({ error: E("Κάποιο προϊόν δεν είναι πλέον διαθέσιμο. Ανανεώστε τη σελίδα.", "A product is no longer available. Please refresh.") }, 409);
    if (hasVariants(p)) {
      const v = p.variants.find((x) => x.id === line.variant);
      if (!v) return cors({ error: E(`Διαλέξτε επιλογή για «${p.name}».`, `Choose an option for "${p.name}".`) }, 400);
      const label = variantLabel(p, v);
      const qty = (wanted.get(v.id) ?? 0) + line.qty;
      wanted.set(v.id, qty);
      if (v.stock !== null && qty + (held.get(v.id) ?? 0) > v.stock)
        return cors({ error: E(`Δεν υπάρχει αρκετό απόθεμα για «${p.name} ${label}» (διαθέσιμα: ${v.stock}).`, `Not enough stock for "${p.name} ${label}" (available: ${v.stock}).`) }, 409);
      items.push({ productId: p.id, variantId: v.id, variant: label, name: `${p.name} (${label})`, price: discounted(variantPrice(p, v), salePercent(shop, p, today)), qty: line.qty, image: p.images[0] });
    } else {
      const qty = (wanted.get(p.id) ?? 0) + line.qty;
      wanted.set(p.id, qty);
      if (p.stock !== null && qty + (held.get(p.id) ?? 0) > p.stock)
        return cors({ error: E(`Δεν υπάρχει αρκετό απόθεμα για «${p.name}» (διαθέσιμα: ${p.stock}).`, `Not enough stock for "${p.name}" (available: ${p.stock}).`) }, 409);
      items.push({ productId: p.id, name: p.name, price: discounted(p.price, salePercent(shop, p, today)), qty: line.qty, image: p.images[0] });
    }
  }
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);

  let discount = 0;
  let couponCode: string | null = null;
  let couponMax = 0;
  if (d.coupon) {
    const code = d.coupon.toUpperCase();
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(orders).where(and(eq(orders.siteId, site.id), eq(orders.couponCode, code)));
    const res = applyCoupon(shop, code, subtotal, n, new Date().toISOString().slice(0, 10));
    if (!res.ok) return cors({ error: E("Το κουπόνι δεν ισχύει.", "This coupon isn't valid.") }, 400);
    discount = res.discount;
    couponCode = res.coupon.code;
    couponMax = res.coupon.maxUses ?? 0;
  }
  const ship = shippingFor(shop, subtotal - discount, d.fulfilment, d.rate);
  const total = subtotal - discount + ship.cost;
  const vat = vatIncluded(total, shop.business?.vatRate ?? 0);

  const order = await db.transaction(async (tx) => {
    if (couponCode && couponMax > 0) {
      // Count the coupon's uses again under a lock, so two buyers at once can't go past its limit.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`coupon:${site.id}:${couponCode}`}))`);
      const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(orders).where(and(eq(orders.siteId, site.id), eq(orders.couponCode, couponCode)));
      if (n >= couponMax) return null;
    }
    const number = await nextOrderNumber(tx, site.id);
    const [row] = await tx
      .insert(orders)
      .values({
        siteId: site.id,
        number,
        items,
        subtotal,
        discount,
        couponCode,
        shipping: ship.cost,
        shippingMethod: d.fulfilment === "pickup" ? null : ship.rate?.name || null,
        vat,
        total,
        currency: shop.currency,
        customer: d.customer,
        fulfilment: d.fulfilment,
        payment: d.payment,
        status: d.payment === "card" ? "pending_payment" : "new",
        // Syrvane's 1% is only taken on card payments, which go through Stripe.
        platformFee: d.payment === "card" ? Math.round((total * PLATFORM_FEE_PERCENT) / 100) : 0,
        receiptToken: randomBytes(18).toString("base64url"),
        // Objected to the review email: marked as handled now, so it is never sent.
        reviewAskedAt: d.noReview ? new Date() : null,
      })
      .returning();
    return row;
  });
  if (!order) return cors({ error: E("Το κουπόνι δεν ισχύει.", "This coupon isn't valid.") }, 400);

  if (d.payment === "cod") {
    after(async () => {
      await decrementStock(order);
      await notifySite(site.id, "order", { name: order.customer.name, number: order.number, amount: order.total, payment: "cod" }, `/dashboard/sites/${site.id}/shop`);
      await sendOrderEmails(site, order);
    });
    return cors({ number: order.number });
  }

  const returnUrl = safeReturnUrl(site, d.returnUrl, env.appUrl).toString();
  const cur = shop.currency.toLowerCase();
  const opts = { stripeAccount: shop.stripeAccountId };
  // A one-off Stripe coupon on the shop owner's account carries the discount into Checkout.
  const discounts = discount > 0 ? [{ coupon: (await stripe().coupons.create({ amount_off: discount, currency: cur, duration: "once", name: couponCode ?? undefined }, opts)).id }] : undefined;
  const session = await stripe().checkout.sessions.create(
    {
      mode: "payment",
      customer_email: d.customer.email,
      line_items: [
        ...items.map((i) => ({
          quantity: i.qty,
          price_data: { currency: cur, unit_amount: i.price, product_data: { name: i.name, ...(i.image?.startsWith("https://") ? { images: [i.image] } : {}) } },
        })),
        ...(ship.cost > 0 ? [{ quantity: 1, price_data: { currency: cur, unit_amount: ship.cost, product_data: { name: ship.rate?.name || E("Μεταφορικά", "Shipping") } } }] : []),
      ],
      discounts,
      metadata: { orderId: order.id, siteId: site.id },
      payment_intent_data: {
        metadata: { orderId: order.id, siteId: site.id },
        // Stripe passes this share to Syrvane's platform account; the rest is the shop owner's.
        ...(order.platformFee > 0 ? { application_fee_amount: order.platformFee } : {}),
      },
      success_url: `${env.appUrl}/api/shop/${site.id}/return?session_id={CHECKOUT_SESSION_ID}&to=${encodeURIComponent(returnUrl)}`,
      cancel_url: returnUrl,
    },
    opts,
  );
  await db.update(orders).set({ stripeSessionId: session.id }).where(eq(orders.id, order.id));
  return cors({ url: session.url });
}

import { after } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, orders, products, type OrderItem } from "@/lib/db";
import { env } from "@/lib/env";
import { decrementStock, nextOrderNumber, sendOrderEmails } from "@/lib/orders";
import { planFor } from "@/lib/plans";
import { clientIp, cors, preflight, publicSite, rateLimited } from "@/lib/public-api";
import { normalizeShop, shippingFor } from "@/lib/shop";
import { stripe } from "@/lib/stripe";
import { normalizeTheme } from "@/lib/theme";

export const OPTIONS = preflight;

const schema = z.object({
  items: z.array(z.object({ id: z.string().min(1).max(60), qty: z.coerce.number().int().min(1).max(99) })).min(1).max(50),
  fulfilment: z.enum(["delivery", "pickup"]),
  payment: z.enum(["card", "cod"]),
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
});

/** Creates an order from the cart. Prices and stock always come from the database, never from the browser. */
export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const site = await publicSite(siteId);
  const en = site ? normalizeTheme(site.publishedTheme ?? site.theme).language === "en" : false;
  const E = (el: string, english: string) => (en ? english : el);
  if (rateLimited(`order:${siteId}:${clientIp(req)}`, 8)) return cors({ error: E("Πολλές προσπάθειες, δοκιμάστε σε λίγο.", "Too many attempts, try again shortly.") }, 429);
  if (!site || !planFor(site.plan).shop) return cors({ error: E("Το κατάστημα δεν είναι διαθέσιμο.", "The shop is not available.") }, 404);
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
  const items: OrderItem[] = [];
  for (const line of d.items) {
    const p = rows.find((r) => r.id === line.id);
    if (!p) return cors({ error: E("Κάποιο προϊόν δεν είναι πλέον διαθέσιμο. Ανανεώστε τη σελίδα.", "A product is no longer available. Please refresh.") }, 409);
    const qty = items.filter((i) => i.productId === p.id).reduce((a, i) => a + i.qty, 0) + line.qty;
    if (p.stock !== null && qty > p.stock)
      return cors({ error: E(`Δεν υπάρχει αρκετό απόθεμα για «${p.name}» (διαθέσιμα: ${p.stock}).`, `Not enough stock for "${p.name}" (available: ${p.stock}).`) }, 409);
    items.push({ productId: p.id, name: p.name, price: p.price, qty: line.qty, image: p.images[0] });
  }
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const shipping = shippingFor(shop, subtotal, d.fulfilment);
  const total = subtotal + shipping;

  const order = await db.transaction(async (tx) => {
    const number = await nextOrderNumber(tx, site.id);
    const [row] = await tx
      .insert(orders)
      .values({
        siteId: site.id,
        number,
        items,
        subtotal,
        shipping,
        total,
        currency: shop.currency,
        customer: d.customer,
        fulfilment: d.fulfilment,
        payment: d.payment,
        status: d.payment === "card" ? "pending_payment" : "new",
      })
      .returning();
    return row;
  });

  if (d.payment === "cod") {
    after(async () => {
      await decrementStock(order);
      await sendOrderEmails(site, order);
    });
    return cors({ number: order.number });
  }

  const session = await stripe().checkout.sessions.create(
    {
      mode: "payment",
      customer_email: d.customer.email,
      line_items: [
        ...items.map((i) => ({
          quantity: i.qty,
          price_data: { currency: shop.currency.toLowerCase(), unit_amount: i.price, product_data: { name: i.name, ...(i.image?.startsWith("https://") ? { images: [i.image] } : {}) } },
        })),
        ...(shipping > 0
          ? [{ quantity: 1, price_data: { currency: shop.currency.toLowerCase(), unit_amount: shipping, product_data: { name: E("Μεταφορικά", "Shipping") } } }]
          : []),
      ],
      metadata: { orderId: order.id, siteId: site.id },
      success_url: `${env.appUrl}/api/shop/${site.id}/return?session_id={CHECKOUT_SESSION_ID}&to=${encodeURIComponent(d.returnUrl)}`,
      cancel_url: d.returnUrl,
    },
    { stripeAccount: shop.stripeAccountId },
  );
  await db.update(orders).set({ stripeSessionId: session.id }).where(eq(orders.id, order.id));
  return cors({ url: session.url });
}

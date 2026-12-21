import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { markOrderPaid } from "@/lib/orders";
import { normalizeShop } from "@/lib/shop";
import { stripe } from "@/lib/stripe";

/**
 * Webhook for events on the shop owners' connected Stripe accounts (Connect).
 * Confirms card orders even if the buyer closes the tab before returning, and keeps the "ready to accept cards" flag in sync.
 */
export async function POST(req: Request) {
  if (!env.stripeConnectWebhookSecret) return new Response("Not configured", { status: 501 });
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") ?? "", env.stripeConnectWebhookSecret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    if (session.payment_status === "paid" && session.metadata?.orderId) {
      const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
      await markOrderPaid(session.metadata.orderId, pi);
    }
  }

  if (event.type === "account.updated") {
    const account = event.data.object;
    const siteId = account.metadata?.siteId;
    if (siteId) {
      const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
      if (site) {
        const shop = normalizeShop(site.shop);
        if (shop.stripeAccountId === account.id) {
          await db.update(sites).set({ shop: { ...shop, stripeReady: Boolean(account.charges_enabled) } }).where(eq(sites.id, site.id));
        }
      }
    }
  }
  return new Response("ok");
}

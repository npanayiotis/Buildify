import type Stripe from "stripe";
import { and, eq } from "drizzle-orm";
import { db, orders, partners, sites } from "@/lib/db";
import { accountCanReceive } from "@/lib/partner-payouts";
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
      // Only mark the order paid when the money went to that shop's own Stripe account, in full.
      const order = await db.query.orders.findFirst({ where: eq(orders.id, session.metadata.orderId) });
      const site = order ? await db.query.sites.findFirst({ where: eq(sites.id, order.siteId) }) : null;
      const shopAccount = site ? normalizeShop(site.shop).stripeAccountId : null;
      if (!order || !shopAccount || event.account !== shopAccount || session.amount_total !== order.total) {
        console.error("connect webhook: payment does not match order", { orderId: session.metadata.orderId, account: event.account, amount: session.amount_total });
        return new Response("ok");
      }
      const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
      await markOrderPaid(order.id, pi);
    }
  }

  if (event.type === "account.updated") {
    const account = event.data.object;
    // A partner's account (automatic payouts): keep "ready to receive" in sync.
    const partnerId = account.metadata?.partnerId;
    if (partnerId) {
      const ready = accountCanReceive(account);
      await db.update(partners).set({ stripeReady: ready }).where(and(eq(partners.id, partnerId), eq(partners.stripeAccountId, account.id)));
    }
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

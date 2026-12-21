import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { recordInvoice } from "@/lib/payments";
import { publishSite, suspendSite } from "@/lib/publish";
import { stripe, syncSubscription } from "@/lib/stripe";
import { sendSubscriptionEmail } from "@/lib/subscription-notices";

export const maxDuration = 60;

/**
 * Stripe events drive the site lifecycle:
 * paid -> publish, renewed -> stay live, cancelled/unpaid -> suspend.
 */
export async function POST(req: Request) {
  if (!env.stripeWebhookSecret) return new Response("Webhook secret missing", { status: 500 });
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") ?? "", env.stripeWebhookSecret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription) {
        const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        const sub = await stripe().subscriptions.retrieve(subId);
        const synced = await syncSubscription(sub);
        if (synced && (synced.status === "active" || synced.status === "trialing")) {
          await publishSite(synced.siteId).catch((e) => console.error("publish after checkout failed", e));
        }
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const before = sub.metadata?.siteId ? await db.query.sites.findFirst({ where: eq(sites.id, sub.metadata.siteId) }) : null;
      const synced = await syncSubscription(sub);
      if (!synced) break;
      const site = await db.query.sites.findFirst({ where: eq(sites.id, synced.siteId) });
      if (!site) break;
      if (before && before.plan !== site.plan && site.status === "live") {
        await publishSite(site.id).catch((e) => console.error("re-publish after plan change failed", e));
      }
      // Warn the owner once per change: failed payment, cancellation scheduled, site switched off.
      const warn = (kind: "past_due" | "ending" | "suspended") => sendSubscriptionEmail(site, kind).catch((e) => console.error("subscription email failed", e));
      if (before && before.subscriptionStatus !== "past_due" && synced.status === "past_due") await warn("past_due");
      if (before && !before.cancelAtPeriodEnd && site.cancelAtPeriodEnd && synced.status !== "canceled") await warn("ending");
      if (synced.status === "canceled") {
        const wasOnline = site.status !== "suspended";
        await suspendSite(site.id).catch((e) => console.error("suspend failed", e));
        if (wasOnline && site.status !== "draft") await warn("suspended");
      } else if ((synced.status === "active" || synced.status === "trialing") && site.status === "suspended") {
        await publishSite(site.id).catch((e) => console.error("re-publish failed", e));
      }
      break;
    }
    // Subscription payments, for the admin panel's payments list.
    case "invoice.paid":
    case "invoice.payment_failed": {
      await recordInvoice(event.data.object, event.type === "invoice.paid" ? "paid" : "failed").catch((e) => console.error("record invoice failed", e));
      break;
    }
  }
  return Response.json({ received: true });
}

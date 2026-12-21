import "server-only";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, sites, users } from "@/lib/db";
import { env } from "@/lib/env";
import { planByPriceId } from "@/lib/plans";

let client: Stripe | null = null;

export function stripe() {
  if (!env.stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not set");
  client ??= new Stripe(env.stripeSecretKey);
  return client;
}

/** Each user is one Stripe customer; each site is one subscription. */
export async function customerFor(user: { id: string; email: string; name: string | null; stripeCustomerId: string | null }) {
  if (user.stripeCustomerId) return user.stripeCustomerId;
  const customer = await stripe().customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: { userId: user.id },
  });
  await db.update(users).set({ stripeCustomerId: customer.id }).where(eq(users.id, user.id));
  return customer.id;
}

const STATUS_MAP: Record<Stripe.Subscription.Status, "active" | "trialing" | "past_due" | "canceled" | "none"> = {
  active: "active",
  trialing: "trialing",
  past_due: "past_due",
  unpaid: "canceled", // retries are over: the site is switched off until the owner pays
  canceled: "canceled",
  incomplete: "none",
  incomplete_expired: "canceled",
  paused: "canceled",
};

/** Saves the subscription state on the site. Returns the site id and new status. */
export async function syncSubscription(sub: Stripe.Subscription) {
  const siteId = sub.metadata?.siteId;
  if (!siteId) return null;
  const status = STATUS_MAP[sub.status] ?? "none";
  const item = sub.items.data[0];
  const periodEnd = item?.current_period_end;
  const plan = planByPriceId(item?.price?.id);
  await db
    .update(sites)
    .set({
      ...(plan ? { plan } : {}),
      subscriptionStatus: status,
      stripeSubscriptionId: sub.id,
      currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
      cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end || sub.cancel_at),
    })
    .where(eq(sites.id, siteId));
  return { siteId, status };
}

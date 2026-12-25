import "server-only";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, sites, users } from "@/lib/db";
import { env } from "@/lib/env";
import { purgeSiteCache } from "@/lib/site-cache";
import { lookupKey, PLANS, planByPrice, type Interval, type PlanId } from "@/lib/plans";

let client: Stripe | null = null;

export function stripe() {
  if (!env.stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not set");
  // Local tests only: with a test key, STRIPE_MOCK_URL points the client at a fake Stripe. Never applies to live keys.
  const mock = env.stripeSecretKey?.startsWith("sk_test_") ? process.env.STRIPE_MOCK_URL : undefined;
  client ??= mock
    ? new Stripe(env.stripeSecretKey, { host: new URL(mock).hostname, port: Number(new URL(mock).port), protocol: new URL(mock).protocol.replace(":", "") as "http" })
    : new Stripe(env.stripeSecretKey);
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
  const plan = planByPrice(item?.price);
  const interval = item?.price?.recurring?.interval === "year" ? "year" : "month";
  await db
    .update(sites)
    .set({
      ...(plan ? { plan } : {}),
      billingInterval: interval,
      subscriptionStatus: status,
      stripeSubscriptionId: sub.id,
      currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
      cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end || sub.cancel_at),
    })
    .where(eq(sites.id, siteId));
  // Paid, unpaid or cancelled changes whether the site may be online: the CDN copy must follow at once.
  await purgeSiteCache(siteId);
  return { siteId, status };
}

/**
 * The Stripe price for a plan and billing interval. Prices are created on first use (with a lookup key),
 * so there's nothing to set up by hand in Stripe: change the amount in plans.ts and a new price appears.
 */
export async function priceFor(planId: PlanId, interval: Interval) {
  const key = lookupKey(planId, interval);
  const found = await stripe().prices.list({ lookup_keys: [key], active: true, limit: 1 });
  if (found.data[0]) return found.data[0].id;
  const plan = PLANS[planId];
  const product =
    (await stripe().products.search({ query: `metadata['syrvane_plan']:'${planId}'`, limit: 1 }).catch(() => null))?.data[0] ??
    (await stripe().products.create({ name: `Syrvane ${plan.name}`, metadata: { syrvane_plan: planId } }));
  const price = await stripe().prices.create({
    product: product.id,
    currency: "eur",
    unit_amount: interval === "year" ? plan.yearly : plan.monthly,
    recurring: { interval },
    tax_behavior: "inclusive",
    lookup_key: key,
    metadata: { plan: planId },
    nickname: `${plan.name} ${interval === "year" ? "ετήσια" : "μηνιαία"}`,
  });
  return price.id;
}

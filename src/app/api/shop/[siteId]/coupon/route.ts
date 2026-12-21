import { and, eq, sql } from "drizzle-orm";
import { db, orders } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { clientIp, cors, preflight, publicSite, rateLimited } from "@/lib/public-api";
import { applyCoupon, normalizeShop } from "@/lib/shop";

export const OPTIONS = preflight;

/** Lets the cart show the discount before checkout. The checkout checks the coupon again. */
export async function GET(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  if (rateLimited(`coupon:${siteId}:${clientIp(req)}`, 20)) return cors({ ok: false, reason: "rate" }, 429);
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") ?? "").trim().toUpperCase().slice(0, 40);
  const subtotal = Math.max(0, Math.round(Number(url.searchParams.get("subtotal")) || 0));
  const site = await publicSite(siteId);
  if (!site || !planFor(site.plan).shop || !code) return cors({ ok: false, reason: "unknown" });
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(orders).where(and(eq(orders.siteId, site.id), eq(orders.couponCode, code)));
  const res = applyCoupon(normalizeShop(site.shop), code, subtotal, n, new Date().toISOString().slice(0, 10));
  if (res.ok) return cors({ ok: true, code: res.coupon.code, type: res.coupon.type, value: res.coupon.value, discount: res.discount, minSubtotal: res.coupon.minSubtotal });
  const min = res.reason === "min" ? normalizeShop(site.shop).coupons?.find((c) => c.code === code)?.minSubtotal : undefined;
  return cors({ ok: false, reason: res.reason, minSubtotal: min });
}

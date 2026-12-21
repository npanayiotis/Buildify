import { and, eq } from "drizzle-orm";
import { db, orders } from "@/lib/db";
import { markOrderPaid } from "@/lib/orders";
import { normalizeShop } from "@/lib/shop";
import { stripe } from "@/lib/stripe";
import { publicSite } from "@/lib/public-api";

/** Stripe sends the buyer here after paying; we confirm the payment and return them to the shop. */
export async function GET(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("session_id") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const site = await publicSite(siteId);
  const back = (q = "") => {
    let target: URL;
    try {
      target = new URL(to);
      if (!/^https?:$/.test(target.protocol)) throw new Error();
    } catch {
      target = new URL(site?.liveUrl ?? "/", url);
    }
    if (q) target.searchParams.set("order", q);
    return Response.redirect(target, 303);
  };
  if (!site) return back();
  const order = await db.query.orders.findFirst({ where: and(eq(orders.siteId, site.id), eq(orders.stripeSessionId, sessionId)) });
  if (!order) return back();
  if (order.status === "pending_payment") {
    const shop = normalizeShop(site.shop);
    const session = await stripe()
      .checkout.sessions.retrieve(sessionId, {}, { stripeAccount: shop.stripeAccountId })
      .catch(() => null);
    if (session?.payment_status === "paid" && session.amount_total === order.total) await markOrderPaid(order.id, typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id);
    else return back();
  }
  return back(String(order.number));
}

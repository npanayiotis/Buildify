import "server-only";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { bookings, db, formSubmissions, orders } from "@/lib/db";

export type SiteActivity = { messages: number; bookings: number; orders: number };

/** What needs the owner's attention, per site: unread messages, pending bookings, new orders. */
export async function siteActivity(siteIds: string[]): Promise<Record<string, SiteActivity>> {
  const out: Record<string, SiteActivity> = Object.fromEntries(siteIds.map((id) => [id, { messages: 0, bookings: 0, orders: 0 }]));
  if (!siteIds.length) return out;
  const today = new Date().toISOString().slice(0, 10);
  const [m, b, o] = await Promise.all([
    db
      .select({ siteId: formSubmissions.siteId, n: sql<number>`count(*)::int` })
      .from(formSubmissions)
      .where(and(inArray(formSubmissions.siteId, siteIds), eq(formSubmissions.read, false)))
      .groupBy(formSubmissions.siteId),
    db
      .select({ siteId: bookings.siteId, n: sql<number>`count(*)::int` })
      .from(bookings)
      .where(and(inArray(bookings.siteId, siteIds), eq(bookings.status, "pending"), gte(bookings.date, today)))
      .groupBy(bookings.siteId),
    db
      .select({ siteId: orders.siteId, n: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(inArray(orders.siteId, siteIds), inArray(orders.status, ["new", "paid"])))
      .groupBy(orders.siteId),
  ]);
  for (const r of m) out[r.siteId].messages = r.n;
  for (const r of b) out[r.siteId].bookings = r.n;
  for (const r of o) out[r.siteId].orders = r.n;
  return out;
}

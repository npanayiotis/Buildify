import { eq, sql } from "drizzle-orm";
import { db, sites, siteVisits } from "@/lib/db";
import { clientIp, rateLimited } from "@/lib/public-api";

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i;
const ok = () => new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });

/**
 * One anonymous page view from a published site, for the owner's monthly report.
 * Stores nothing about the visitor: no cookie, no IP, only +1 on that day's counter.
 */
export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  if (!/^[\w-]{10,60}$/.test(siteId)) return ok();
  if (BOTS.test(req.headers.get("user-agent") ?? "")) return ok();
  // At most 60 counted views a minute from one connection, so nobody can inflate the numbers.
  if (rateLimited(`visit:${siteId}:${clientIp(req)}`, 60)) return ok();
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId), columns: { id: true, status: true } });
  if (!site || site.status !== "live") return ok();
  const day = new Date().toISOString().slice(0, 10);
  await db
    .insert(siteVisits)
    .values({ siteId, day, views: 1 })
    .onConflictDoUpdate({ target: [siteVisits.siteId, siteVisits.day], set: { views: sql`${siteVisits.views} + 1` } });
  return ok();
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST", "Access-Control-Max-Age": "86400" } });
}

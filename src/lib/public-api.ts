import "server-only";
import { eq } from "drizzle-orm";
import { db, sites, type Site } from "@/lib/db";

/** CORS headers: deployed customer sites call these endpoints from their own domain. */
export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const cors = (body: unknown, status = 200) => Response.json(body, { status, headers: CORS });
export const preflight = () => new Response(null, { status: 204, headers: CORS });

/** A site that is online (not draft or suspended). */
export async function publicSite(siteId: string): Promise<Site | null> {
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site || site.status === "draft" || site.status === "suspended") return null;
  return site;
}

/** Very small in-memory rate limit per key (per server instance). */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max = 10, windowMs = 60_000) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

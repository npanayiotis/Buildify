import "server-only";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { authAttempts, db, sites, type Site } from "@/lib/db";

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

/**
 * A buyer may only be sent back to the shop's own pages: its live address, its own domain or the built-in
 * /s/<slug> address. Anything else falls back to the shop, so the payment flow can't be used to send people
 * to a look-alike site.
 */
export function safeReturnUrl(site: Pick<Site, "liveUrl" | "customDomain" | "slug">, to: string | null | undefined, base: string): URL {
  const fallback = new URL(site.liveUrl || `/s/${site.slug}`, base);
  if (!to) return fallback;
  let target: URL;
  try {
    target = new URL(to, base);
  } catch {
    return fallback;
  }
  if (!/^https?:$/.test(target.protocol)) return fallback;
  const hosts = new Set<string>();
  const app = new URL(base);
  for (const u of [site.liveUrl, base]) {
    try {
      if (u) hosts.add(new URL(u).host);
    } catch {}
  }
  if (site.customDomain) {
    const d = site.customDomain.toLowerCase().replace(/^www\./, "");
    hosts.add(d);
    hosts.add(`www.${d}`);
  }
  if (!hosts.has(target.host)) return fallback;
  // On the platform's own host only the shop's /s/<slug> pages count.
  if (target.host === app.host && !(target.pathname === `/s/${site.slug}` || target.pathname.startsWith(`/s/${site.slug}/`))) return fallback;
  return target;
}

/**
 * First line of defence: an in-memory limit per key (per server instance). When the map is full the least
 * recently used keys are dropped one by one, so flooding it with junk keys can't wipe everyone's limits at once.
 */
const hits = new Map<string, number[]>();
const MAX_KEYS = 20_000;
export function rateLimited(key: string, max = 10, windowMs = 60_000) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.delete(key);
  hits.set(key, list); // most recently used last
  while (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value as string);
  return list.length > max;
}

/**
 * Second line, shared by every server instance: the same kind of limit counted in the database.
 * Call it only once the request is known to be about a real site or account, so junk can't fill the table.
 */
export async function rateLimitedShared(key: string, max: number, windowMs: number) {
  const k = `rl:${key}`;
  const [{ n }] = await db
    .select({ n: count() })
    .from(authAttempts)
    .where(and(eq(authAttempts.key, k), gt(authAttempts.createdAt, new Date(Date.now() - windowMs))));
  if (n >= max) return true;
  await db.insert(authAttempts).values({ key: k });
  if (Math.random() < 0.02) await db.delete(authAttempts).where(lt(authAttempts.createdAt, new Date(Date.now() - 86_400_000)));
  return false;
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

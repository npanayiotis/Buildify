import "server-only";
import { dangerouslyDeleteByTag } from "@vercel/functions";
import type { Site } from "@/lib/db";

/**
 * CDN cache for customer sites on the built-in /s/<slug> address.
 *
 * Without it every visit renders the page and reads the database. With it, Vercel's CDN keeps each page
 * for a few minutes and the database is read about once per page per few minutes. Browsers never keep a copy
 * (max-age=0), only the CDN does, and every change that matters (publish, payment, going offline, delete)
 * empties that site's cache straight away by its tag. If a purge is ever missed, the copy is at most a few
 * minutes old.
 */
const BROWSER = "public, max-age=0, must-revalidate";
const MAX_SECONDS = 300;
const STALE_SECONDS = 60;

export const siteCacheTag = (siteId: string) => `site-${siteId}`;

/**
 * Headers for a page that may be cached. Use them only for successful responses: 404 and 503 are never cached.
 * `paid`: the site has an active subscription (otherwise it is online only for its free week).
 */
export function siteCacheHeaders(site: Pick<Site, "id" | "trialEndsAt">, paid: boolean, now = Date.now()): Record<string, string> {
  let ttl = MAX_SECONDS;
  let stale = STALE_SECONDS;
  if (!paid) {
    if (!site.trialEndsAt) return { "Cache-Control": BROWSER };
    // Free week: a cached copy must never outlive the week, so the site goes offline on time.
    ttl = Math.min(MAX_SECONDS, Math.floor((site.trialEndsAt.getTime() - now) / 1000));
    stale = 0;
  }
  if (ttl < 5) return { "Cache-Control": BROWSER };
  return {
    "Cache-Control": BROWSER,
    "Vercel-CDN-Cache-Control": `public, s-maxage=${ttl}${stale ? `, stale-while-revalidate=${stale}` : ""}`,
    "Vercel-Cache-Tag": siteCacheTag(site.id),
  };
}

/** Empties the CDN cache of one site, so the next visitor gets the current version. Never throws. */
export async function purgeSiteCache(siteId: string) {
  try {
    await dangerouslyDeleteByTag(siteCacheTag(siteId));
  } catch (e) {
    console.error("site cache purge failed", siteId, e);
  }
}

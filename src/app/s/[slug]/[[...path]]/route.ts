import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { suspendedHtml } from "@/lib/render";
import { canPublish, hasActiveSubscription } from "@/lib/publish";
import { siteCacheHeaders } from "@/lib/site-cache";
import { loadSiteContext, renderSitePath, siteLlmsTxt, sitePaths, themeOf } from "@/lib/site-render";
import { robotsTxt } from "@/lib/seo";
import { sitemapXml } from "@/lib/sites";

const NO_CDN = { "Cache-Control": "public, max-age=0, must-revalidate" };
const html = (body: string, status = 200, cache: Record<string, string> = NO_CDN) =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...cache } });

/**
 * Built-in hosting at /s/<slug>. Used when Vercel isn't configured (e.g. local development),
 * and always available as a fallback address for a published site.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; path?: string[] }> }) {
  const { slug, path } = await params;
  const site = await db.query.sites.findFirst({ where: eq(sites.slug, slug) });
  if (!site || site.status === "draft") return new Response("Not found", { status: 404 });
  const theme = themeOf(site, "published");
  // Online only while paid or in the free week (also covers sites put online before payments were required).
  if (site.status === "suspended" || !canPublish(site)) return html(suspendedHtml(theme.siteName, theme.language), 503);

  // Kept on the CDN for a few minutes (see site-cache.ts); "offline" and "not found" answers never are.
  const cache = siteCacheHeaders(site, hasActiveSubscription(site));
  const current = path?.length ? `/${path.map(decodeURIComponent).join("/")}` : "/";
  const base = `${env.appUrl}/s/${site.slug}`;
  const ctx = await loadSiteContext(site, "published");
  if (current === "/sitemap.xml") {
    return new Response(sitemapXml(base, sitePaths(ctx), site.lastPublishedAt), { headers: { "Content-Type": "application/xml", ...cache } });
  }
  if (current === "/robots.txt") {
    return new Response(robotsTxt(base), { headers: { "Content-Type": "text/plain; charset=utf-8", ...cache } });
  }
  if (current === "/llms.txt") {
    return new Response(siteLlmsTxt(ctx, base), { headers: { "Content-Type": "text/plain; charset=utf-8", ...cache } });
  }
  const out = await renderSitePath(ctx, current, { basePath: `/s/${site.slug}`, absoluteBase: env.appUrl });
  return out ? html(out, 200, cache) : html(suspendedHtml(theme.siteName, theme.language, "notFound"), 404);
}

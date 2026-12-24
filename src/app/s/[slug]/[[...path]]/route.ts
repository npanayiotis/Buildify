import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { suspendedHtml } from "@/lib/render";
import { canPublish } from "@/lib/publish";
import { loadSiteContext, renderSitePath, siteLlmsTxt, sitePaths, themeOf } from "@/lib/site-render";
import { robotsTxt } from "@/lib/seo";
import { sitemapXml } from "@/lib/sites";

const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" } });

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

  const current = path?.length ? `/${path.map(decodeURIComponent).join("/")}` : "/";
  const base = `${env.appUrl}/s/${site.slug}`;
  const ctx = await loadSiteContext(site, "published");
  if (current === "/sitemap.xml") {
    return new Response(sitemapXml(base, sitePaths(ctx), site.lastPublishedAt), { headers: { "Content-Type": "application/xml" } });
  }
  if (current === "/robots.txt") {
    return new Response(robotsTxt(base), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (current === "/llms.txt") {
    return new Response(siteLlmsTxt(ctx, base), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  const out = await renderSitePath(ctx, current, { basePath: `/s/${site.slug}`, absoluteBase: env.appUrl });
  return out ? html(out) : html(suspendedHtml(theme.siteName, theme.language, "notFound"), 404);
}

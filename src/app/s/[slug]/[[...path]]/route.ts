import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { renderPageHtml, suspendedHtml } from "@/lib/render";
import { listPages, navFrom, siteExtras, sitemapXml } from "@/lib/sites";
import { normalizeTheme } from "@/lib/theme";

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
  const theme = normalizeTheme(site.publishedTheme ?? site.theme);
  if (site.status === "suspended") return html(suspendedHtml(theme.siteName, theme.language), 503);

  const list = (await listPages(site.id)).filter((p) => p.published);
  const current = path?.length ? `/${path.join("/")}` : "/";
  const base = `${env.appUrl}/s/${site.slug}`;
  if (current === "/sitemap.xml") {
    return new Response(sitemapXml(base, list.map((p) => p.path)), { headers: { "Content-Type": "application/xml" } });
  }
  if (current === "/robots.txt") {
    return new Response(`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain" } });
  }
  const page = list.find((p) => p.path === current);
  if (!page?.published) return html(suspendedHtml(theme.siteName, theme.language, "notFound"), 404);

  return html(
    await renderPageHtml({
      theme,
      data: page.published,
      pageTitle: page.title,
      pages: navFrom(list),
      currentPath: current,
      basePath: `/s/${site.slug}`,
      siteId: site.id,
      formEndpoint: `${env.appUrl}/api/forms/${site.id}`,
      ...siteExtras(site, true),
    }),
  );
}

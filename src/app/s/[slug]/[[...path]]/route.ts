import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { env } from "@/lib/env";
import { renderPageHtml, suspendedHtml } from "@/lib/render";
import { listPages, navFrom, siteTheme } from "@/lib/sites";
import { normalizeTheme } from "@/lib/theme";

const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" } });

/**
 * Built-in hosting at /s/<slug>. Used when Vercel isn't configured (e.g. local development),
 * and always available as a fallback address for a published site.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; path?: string[] }> }) {
  const { slug, path } = await params;
  const site = await db.query.sites.findFirst({ where: eq(sites.slug, slug) });
  if (!site || site.status === "draft") return new Response("Not found", { status: 404 });
  if (site.status === "suspended") return html(suspendedHtml(siteTheme(site).siteName), 503);

  const list = (await listPages(site.id)).filter((p) => p.published);
  const current = path?.length ? `/${path.join("/")}` : "/";
  const page = list.find((p) => p.path === current);
  if (!page?.published) return html(suspendedHtml(siteTheme(site).siteName).replace("Η σελίδα δεν είναι διαθέσιμη αυτή τη στιγμή.", "Η σελίδα δεν βρέθηκε."), 404);

  return html(
    await renderPageHtml({
      theme: normalizeTheme(site.publishedTheme ?? site.theme),
      data: page.published,
      pageTitle: page.title,
      pages: navFrom(list),
      currentPath: current,
      basePath: `/s/${site.slug}`,
      siteId: site.id,
      formEndpoint: `${env.appUrl}/api/forms/${site.id}`,
    }),
  );
}

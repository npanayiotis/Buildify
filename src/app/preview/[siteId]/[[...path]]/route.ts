import { getUser } from "@/lib/auth";
import { getSiteRole } from "@/lib/sites";
import { getT } from "@/lib/i18n/server";
import { loadSiteContext, renderSitePath } from "@/lib/site-render";

/** Preview for the site's team of the draft (unpublished) content, including blog posts and the second language. */
export async function GET(_req: Request, { params }: { params: Promise<{ siteId: string; path?: string[] }> }) {
  const { siteId, path } = await params;
  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  // The owner and the people they invited (managers, staff) can all see the unpublished version.
  const site = (await getSiteRole(user.id, siteId))?.site;
  if (!site) return new Response("Not found", { status: 404 });

  const t = await getT();
  const current = path?.length ? `/${path.map(decodeURIComponent).join("/")}` : "/";
  const ctx = await loadSiteContext(site, "preview");
  const html = await renderSitePath(ctx, current, {
    basePath: `/preview/${site.id}`,
    noindex: true,
    banner: t("Προεπισκόπηση · οι αλλαγές δεν έχουν δημοσιευτεί"),
  });
  if (!html) return new Response(t("Η σελίδα δεν βρέθηκε."), { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}

import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { loadSiteContext, renderSitePath, themeOf } from "@/lib/site-render";

/**
 * A share link to a site that isn't online yet (or to changes not published yet), so the owner can show it to
 * a partner or a friend before paying. Anyone with the link can look; nothing is indexed; the owner can switch the link off.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string; path?: string[] }> }) {
  const { token, path } = await params;
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return new Response("Not found", { status: 404 });
  const site = await db.query.sites.findFirst({ where: eq(sites.previewToken, token) });
  if (!site || site.status === "suspended") return new Response("Not found", { status: 404 });
  const theme = themeOf(site, "preview");
  const en = theme.language === "en";
  const current = path?.length ? `/${path.map(decodeURIComponent).join("/")}` : "/";
  const ctx = await loadSiteContext(site, "preview");
  const html = await renderSitePath(ctx, current, {
    basePath: `/share/${token}`,
    noindex: true,
    banner: en ? "Preview · this site isn't online yet" : "Προεπισκόπηση · η σελίδα δεν είναι ακόμα online",
  });
  if (!html) return new Response(en ? "Page not found." : "Η σελίδα δεν βρέθηκε.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" },
  });
}

import { and, eq } from "drizzle-orm";
import { getUser } from "@/lib/auth";
import { db, sites } from "@/lib/db";
import { renderPageHtml } from "@/lib/render";
import { listPages, navFrom, siteExtras, siteTheme } from "@/lib/sites";
import { getT } from "@/lib/i18n/server";

/** Owner-only preview of the draft (unpublished) content. */
export async function GET(_req: Request, { params }: { params: Promise<{ siteId: string; path?: string[] }> }) {
  const { siteId, path } = await params;
  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const site = await db.query.sites.findFirst({ where: and(eq(sites.id, siteId), eq(sites.userId, user.id)) });
  if (!site) return new Response("Not found", { status: 404 });

  const list = await listPages(site.id);
  const current = path?.length ? `/${path.join("/")}` : "/";
  const page = list.find((p) => p.path === current);
  if (!page) return new Response((await getT())("Η σελίδα δεν βρέθηκε."), { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const html = await renderPageHtml({
    theme: siteTheme(site),
    data: page.draft,
    pageTitle: page.title,
    pages: navFrom(list),
    currentPath: current,
    basePath: `/preview/${site.id}`,
    siteId: site.id,
    banner: (await getT())("Προεπισκόπηση · οι αλλαγές δεν έχουν δημοσιευτεί"),
    ...siteExtras(site, false),
  });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

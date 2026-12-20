import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { json, ownedSiteOrError } from "@/lib/api";
import { db, pages, sites } from "@/lib/db";
import { splitTheme } from "@/lib/puck/config";
import { normalizePath } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";

type Ctx = { params: Promise<{ id: string; pageId: string }> };

async function load(ctx: Ctx) {
  const { id, pageId } = await ctx.params;
  const res = await ownedSiteOrError(id);
  if ("error" in res) return res;
  const page = await db.query.pages.findFirst({ where: and(eq(pages.id, pageId), eq(pages.siteId, res.site.id)) });
  if (!page) return { error: json({ error: (await getT())("Η σελίδα δεν βρέθηκε.") }, 404) };
  return { site: res.site, page };
}

export async function GET(_req: Request, ctx: Ctx) {
  const res = await load(ctx);
  if ("error" in res) return res.error;
  const { id, path, title, titleAlt, draft, draftAlt } = res.page;
  return json({ page: { id, path, title, titleAlt, draft, draftAlt } });
}

const MAX_BYTES = 2_000_000;

/** Saves the editor's data: page content goes to the page, theme settings go to the site. */
export async function PUT(req: Request, ctx: Ctx) {
  const res = await load(ctx);
  if ("error" in res) return res.error;
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json({ error: (await getT())("Η σελίδα είναι πολύ μεγάλη.") }, 413);
  const body = JSON.parse(raw || "{}");
  if (!body?.data || !Array.isArray(body.data.content)) return json({ error: (await getT())("Μη έγκυρα δεδομένα.") }, 400);

  const { page, theme } = splitTheme(body.data);
  // Only touch the site theme when the editor actually sent it (root props include the theme).
  const hasTheme = typeof body.data.root?.props?.siteName === "string";
  await db.transaction(async (tx) => {
    await tx.update(pages).set(body.alt === true ? { draftAlt: page } : { draft: page }).where(eq(pages.id, res.page.id));
    if (hasTheme) await tx.update(sites).set({ theme }).where(eq(sites.id, res.site.id));
  });
  return json({ ok: true, savedAt: new Date().toISOString() });
}

const patchSchema = z.object({
  title: z.string().trim().min(1).max(60).optional(),
  path: z.string().trim().max(60).optional(),
  showInNav: z.boolean().optional(),
  titleAlt: z.string().trim().min(1).max(60).optional(),
});

export async function PATCH(req: Request, ctx: Ctx) {
  const res = await load(ctx);
  if ("error" in res) return res.error;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: (await getT())("Μη έγκυρα δεδομένα.") }, 400);
  const update: { title?: string; titleAlt?: string; path?: string; showInNav?: boolean } = {};
  if (parsed.data.titleAlt) update.titleAlt = parsed.data.titleAlt;
  if (parsed.data.title) update.title = parsed.data.title;
  if (parsed.data.showInNav !== undefined) update.showInNav = parsed.data.showInNav;
  if (parsed.data.path !== undefined && res.page.path !== "/") {
    const path = normalizePath(parsed.data.path);
    if (path === "/") return json({ error: (await getT())("Αυτή η διεύθυνση ανήκει στην αρχική σελίδα.") }, 400);
    const clash = await db.query.pages.findFirst({ where: and(eq(pages.siteId, res.site.id), eq(pages.path, path)) });
    if (clash && clash.id !== res.page.id) return json({ error: (await getT())("Υπάρχει ήδη σελίδα με αυτή τη διεύθυνση.") }, 409);
    update.path = path;
  }
  const [page] = await db.update(pages).set(update).where(eq(pages.id, res.page.id)).returning({ id: pages.id, path: pages.path, title: pages.title, titleAlt: pages.titleAlt, showInNav: pages.showInNav });
  return json({ page });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const res = await load(ctx);
  if ("error" in res) return res.error;
  if (res.page.path === "/") return json({ error: (await getT())("Η αρχική σελίδα δεν μπορεί να διαγραφεί.") }, 400);
  await db.delete(pages).where(eq(pages.id, res.page.id));
  return json({ ok: true });
}

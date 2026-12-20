import { and, eq, max } from "drizzle-orm";
import { z } from "zod";
import { json, ownedSiteOrError } from "@/lib/api";
import { db, pages } from "@/lib/db";
import { normalizePath, randomSuffix } from "@/lib/utils";
import { presetContent } from "@/templates/presets";

const schema = z.object({
  title: z.string().trim().min(1).max(60),
  preset: z.string().default("blank"),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const res = await ownedSiteOrError((await params).id);
  if ("error" in res) return res.error;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Γράψτε έναν τίτλο σελίδας." }, 400);
  const { title, preset } = parsed.data;

  let path = normalizePath(title);
  if (path === "/") path = `/page-${randomSuffix(4)}`;
  const exists = await db.query.pages.findFirst({ where: and(eq(pages.siteId, res.site.id), eq(pages.path, path)) });
  if (exists) path = `${path}-${randomSuffix(3)}`;

  const [{ value: last }] = await db.select({ value: max(pages.position) }).from(pages).where(eq(pages.siteId, res.site.id));
  const [page] = await db
    .insert(pages)
    .values({ siteId: res.site.id, path, title, position: (last ?? 0) + 1, draft: presetContent(preset, title) })
    .returning({ id: pages.id, path: pages.path, title: pages.title });
  return json({ page });
}

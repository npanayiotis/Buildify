import { and, eq, max } from "drizzle-orm";
import { z } from "zod";
import { json, ownedSiteOrError } from "@/lib/api";
import { db, pages } from "@/lib/db";
import { normalizePath, randomSuffix } from "@/lib/utils";
import { presetContent } from "@/templates/presets";
import { normalizeTheme } from "@/lib/theme";

const presetOwner = (site: { theme: unknown }) => {
  const th = normalizeTheme(site.theme as never);
  return { name: th.siteName, email: th.footer.email, address: th.footer.address, lang: th.language === "en" ? ("en" as const) : ("el" as const) };
};
import { countsTowardLimit, planFor } from "@/lib/plans";
import { getT } from "@/lib/i18n/server";

const schema = z.object({
  title: z.string().trim().min(1).max(60),
  preset: z.string().default("blank"),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const res = await ownedSiteOrError((await params).id);
  if ("error" in res) return res.error;
  const list = await db
    .select({ id: pages.id, path: pages.path, title: pages.title, showInNav: pages.showInNav, position: pages.position })
    .from(pages)
    .where(eq(pages.siteId, res.site.id))
    .orderBy(pages.position);
  return json({ pages: list });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const res = await ownedSiteOrError((await params).id);
  if ("error" in res) return res.error;
  const t = await getT();
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: t("Γράψτε έναν τίτλο σελίδας.") }, 400);
  const { title, preset } = parsed.data;

  const plan = planFor(res.site.plan);
  const existing = await db.select({ id: pages.id, path: pages.path }).from(pages).where(eq(pages.siteId, res.site.id));
  const legal = preset === "privacy";
  if (!legal && existing.filter((p) => countsTowardLimit(p.path)).length >= plan.maxPages) {
    return json(
      { error: t("Το πακέτο {plan} επιτρέπει έως {max} σελίδες. Αναβαθμίστε το πακέτο για περισσότερες.", { plan: t(plan.name), max: plan.maxPages }) },
      403,
    );
  }

  let path = legal && !existing.some((p) => p.path === "/privacy") ? "/privacy" : normalizePath(title);
  if (path === "/") path = `/page-${randomSuffix(4)}`;
  const exists = await db.query.pages.findFirst({ where: and(eq(pages.siteId, res.site.id), eq(pages.path, path)) });
  if (exists) path = `${path}-${randomSuffix(3)}`;

  const [{ value: last }] = await db.select({ value: max(pages.position) }).from(pages).where(eq(pages.siteId, res.site.id));
  const [page] = await db
    .insert(pages)
    .values({ siteId: res.site.id, path, title, position: (last ?? 0) + 1, draft: presetContent(preset, title, presetOwner(res.site)), showInNav: !(legal && path === "/privacy") })
    .returning({ id: pages.id, path: pages.path, title: pages.title, showInNav: pages.showInNav });
  return json({ page });
}

const orderSchema = z.object({ order: z.array(z.string().min(1)).min(1).max(200) });

/** Changes the order of the pages (and so of the navigation menu). The home page stays first. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const res = await ownedSiteOrError((await params).id);
  if ("error" in res) return res.error;
  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
  const list = await db.select({ id: pages.id, path: pages.path }).from(pages).where(eq(pages.siteId, res.site.id));
  const known = new Set(list.map((p) => p.id));
  const home = list.find((p) => p.path === "/")?.id;
  const ordered = [...(home ? [home] : []), ...parsed.data.order.filter((pid) => known.has(pid) && pid !== home)];
  for (const p of list) if (!ordered.includes(p.id)) ordered.push(p.id);
  await db.transaction(async (tx) => {
    for (const [i, pid] of ordered.entries()) await tx.update(pages).set({ position: i }).where(eq(pages.id, pid));
  });
  return Response.json({ order: ordered });
}

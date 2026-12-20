import "server-only";
import type { Data } from "@puckeditor/core";
import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, pages, sites, type Page, type Site } from "@/lib/db";
import { normalizeTheme } from "@/lib/theme";
import type { NavPage, SiteTheme } from "@/lib/types";
import { randomSuffix, slugify } from "@/lib/utils";
import { getTemplate } from "@/templates";
import { env } from "@/lib/env";
import { planFor } from "@/lib/plans";

export async function getOwnedSite(userId: string, siteId: string): Promise<Site> {
  const site = await db.query.sites.findFirst({ where: and(eq(sites.id, siteId), eq(sites.userId, userId)) });
  if (!site) notFound();
  return site;
}

export async function listPages(siteId: string): Promise<Page[]> {
  return db.select().from(pages).where(eq(pages.siteId, siteId)).orderBy(asc(pages.position), asc(pages.path));
}

/** Menu entries: every page the customer hasn't hidden from the menu. */
export function navFrom(list: Pick<Page, "path" | "title" | "showInNav">[]): NavPage[] {
  return list.filter((p) => p.showInNav !== false).map((p) => ({ path: p.path, title: p.title }));
}

/** Plan-dependent extras for rendering a site. Analytics only go on published pages. */
export function siteExtras(site: Site, published: boolean) {
  const plan = planFor(site.plan);
  return {
    features: { badge: !plan.removeBadge, whatsapp: plan.whatsapp, badgeUrl: env.appUrl },
    analytics: published && plan.analytics ? { gaId: site.settings?.gaId, metaPixelId: site.settings?.metaPixelId } : undefined,
  };
}

export function sitemapXml(baseUrl: string, paths: string[]) {
  const urls = paths.map((p) => `<url><loc>${baseUrl}${p === "/" ? "/" : p}</loc></url>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
}

export function siteTheme(site: Site): SiteTheme {
  return normalizeTheme(site.theme);
}

async function uniqueSlug(name: string) {
  const base = slugify(name) || "site";
  for (let i = 0; i < 5; i++) {
    const slug = i === 0 ? base : `${base}-${randomSuffix(4)}`;
    const taken = await db.query.sites.findFirst({ where: eq(sites.slug, slug), columns: { id: true } });
    if (!taken) return slug;
  }
  return `${base}-${randomSuffix(8)}`;
}

/** Copies a template into a new site owned by the user. */
export async function createSiteFromTemplate(userId: string, templateId: string, name: string) {
  const template = getTemplate(templateId);
  if (!template) throw new Error("Unknown template");
  const slug = await uniqueSlug(name);
  const theme: SiteTheme = { ...structuredClone(template.theme), siteName: name };

  return db.transaction(async (tx) => {
    const [site] = await tx.insert(sites).values({ userId, name, slug, templateId, theme }).returning();
    await tx.insert(pages).values(
      template.pages.map((p, i) => ({
        siteId: site.id,
        path: p.path,
        title: p.title,
        position: i,
        draft: structuredClone(p.data) as Data,
      })),
    );
    return site;
  });
}

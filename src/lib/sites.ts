import { PLAN_IDS, type PlanId } from "@/lib/plans";
import "server-only";
import type { Data } from "@puckeditor/core";
import { and, asc, eq, isNotNull } from "drizzle-orm";
import { notFound } from "next/navigation";
import { blogPosts, db, pages, products, siteMembers, sites, type Page, type Site } from "@/lib/db";
import { normalizeBooking } from "@/lib/booking";
import { normalizeTheme } from "@/lib/theme";
import type { NavPage, SiteTheme } from "@/lib/types";
import { nameKey, randomSuffix, slugify } from "@/lib/utils";
import { getTemplate } from "@/templates";
import { env } from "@/lib/env";
import { planFor } from "@/lib/plans";

export type SiteRole = "owner" | "manager" | "staff";
/** What an action needs: "owner" (billing, domain, delete, team), "manage" (content, settings), "operate" (orders, bookings, messages). */
export type SiteAccess = "owner" | "manage" | "operate";

const ALLOWED: Record<SiteAccess, SiteRole[]> = {
  owner: ["owner"],
  manage: ["owner", "manager"],
  operate: ["owner", "manager", "staff"],
};

/** The site and the user's role on it (owner or accepted team member), or null. */
export async function getSiteRole(userId: string, siteId: string): Promise<{ site: Site; role: SiteRole } | null> {
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site) return null;
  if (site.userId === userId) return { site, role: "owner" };
  const member = await db.query.siteMembers.findFirst({
    where: and(eq(siteMembers.siteId, siteId), eq(siteMembers.userId, userId), isNotNull(siteMembers.acceptedAt)),
  });
  return member ? { site, role: member.role } : null;
}

export const can = (role: SiteRole, need: SiteAccess) => ALLOWED[need].includes(role);

/** A site the user may work on with the given access, or a 404 (other people's sites stay invisible). */
export async function getOwnedSite(userId: string, siteId: string, need: SiteAccess = "manage"): Promise<Site> {
  const res = await getSiteRole(userId, siteId);
  if (!res || !can(res.role, need)) notFound();
  return res.site;
}

export async function listPages(siteId: string): Promise<Page[]> {
  return db.select().from(pages).where(eq(pages.siteId, siteId)).orderBy(asc(pages.position), asc(pages.path));
}

/** Menu entries: every page the customer hasn't hidden from the menu. */
/**
 * A business that was only tried out (never published, never paid, no Stripe subscription) can be thrown away in
 * one click, e.g. when the owner started a template and changed their mind. Anything paid or once online goes
 * through the full delete in Settings instead.
 */
export function canDiscard(site: Pick<Site, "status" | "stripeSubscriptionId" | "subscriptionStatus" | "liveUrl">) {
  return site.status === "draft" && !site.stripeSubscriptionId && !site.liveUrl && (site.subscriptionStatus === "none" || site.subscriptionStatus === "trialing");
}

export function navFrom(list: Pick<Page, "path" | "title" | "showInNav">[]): NavPage[] {
  return list.filter((p) => p.showInNav !== false).map((p) => ({ path: p.path, title: p.title }));
}

/** Plan-dependent extras for rendering a site. Analytics only go on published pages. */
export function siteExtras(site: Site, published: boolean) {
  const plan = planFor(site.plan);
  return {
    features: { badge: !plan.removeBadge, whatsapp: plan.whatsapp, badgeUrl: `${env.appUrl}/?utm_source=badge&utm_medium=site&utm_campaign=${encodeURIComponent(site.slug)}` },
    analytics: published && plan.analytics ? { gaId: site.settings?.gaId, metaPixelId: site.settings?.metaPixelId } : undefined,
  };
}

export function sitemapXml(baseUrl: string, paths: string[], lastmod?: Date | null) {
  const mod = lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : "";
  const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");
  const urls = paths.map((p) => `<url><loc>${baseUrl}${p === "/" ? "/" : enc(p)}</loc>${mod}</url>`).join("");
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
/** What the owner tells us when creating a site; every field is optional except the name. */
export type BusinessInfo = { phone?: string; email?: string; address?: string; hours?: string; brand?: string; logoUrl?: string };

const digits = (v: string) => v.replace(/[^\d+]/g, "");

/**
 * Swaps the template's demo details (business name, phone, email, address, opening hours) for the owner's
 * own, in the theme and in every block of every page, so the site is mostly ready before the editor opens.
 */
export function personalize<T>(data: T, demo: { name: string; phone?: string; email?: string; address?: string }, info: BusinessInfo & { name: string }): T {
  const pairs: [string, string][] = [];
  if (demo.name && info.name && demo.name !== info.name) pairs.push([demo.name, info.name]);
  if (demo.phone && info.phone) {
    pairs.push([demo.phone, info.phone]);
    // tel: links and WhatsApp numbers carry the digits only.
    pairs.push([digits(demo.phone), digits(info.phone)]);
    pairs.push([digits(demo.phone).replace(/^\+/, ""), digits(info.phone).replace(/^\+/, "")]);
  }
  if (demo.email && info.email) pairs.push([demo.email, info.email]);
  if (demo.address && info.address) pairs.push([demo.address, info.address]);
  const swap = (v: string) => pairs.reduce((acc, [from, to]) => (from.length > 3 ? acc.split(from).join(to) : acc), v);
  const walk = (v: unknown, key?: string): unknown => {
    if (typeof v === "string") return key === "hours" && info.hours ? info.hours : swap(v);
    if (Array.isArray(v)) return v.map((x) => walk(x));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    return v;
  };
  return walk(data) as T;
}

export async function createSiteFromTemplate(
  userId: string,
  templateId: string,
  name: string,
  choice?: { plan?: PlanId | null; interval?: "month" | "year" },
  info: BusinessInfo = {},
) {
  const template = getTemplate(templateId);
  if (!template) throw new Error("Unknown template");
  const slug = await uniqueSlug(name);
  const demo = { name: template.theme.siteName, phone: template.theme.footer.phone, email: template.theme.footer.email, address: template.theme.footer.address };
  const own = { ...info, name };
  const theme: SiteTheme = {
    ...personalize(structuredClone(template.theme), demo, own),
    siteName: name,
    ...(info.brand ? { brand: info.brand } : {}),
    ...(info.logoUrl ? { logoUrl: info.logoUrl } : {}),
  };
  theme.footer = {
    ...theme.footer,
    ...(info.phone ? { phone: info.phone } : {}),
    ...(info.email ? { email: info.email } : {}),
    ...(info.address ? { address: info.address } : {}),
  };
  if (info.phone && theme.whatsapp) theme.whatsapp = digits(info.phone).replace(/^\+/, "");

  return db.transaction(async (tx) => {
    const seed = template.seed;
    const [site] = await tx
      .insert(sites)
      .values({
        userId,
        name,
        nameKey: nameKey(name) || null,
        slug,
        templateId,
        theme,
        // Start on the plan the template needs, so its shop or booking pages work in the editor and preview.
        // With billing on, the plan is set again from the subscription the customer picks.
        // A plan chosen on the pricing page wins if it includes what the template needs.
        plan: higherPlan(template.plan ?? "basic", choice?.plan),
        billingInterval: choice?.interval === "year" ? "year" : "month",
        booking: seed?.booking ? normalizeBooking(seed.booking) : null,
      })
      .returning();
    if (seed?.posts?.length) {
      const now = Date.now();
      await tx.insert(blogPosts).values(
        seed.posts.map((p, i) => ({
          siteId: site.id,
          lang: theme.language,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          category: p.category,
          coverImage: p.coverImage ?? null,
          content: p.content,
          published: true,
          publishedAt: new Date(now - i * 86_400_000 * 6),
        })),
      );
    }
    if (seed?.products?.length) {
      await tx.insert(products).values(
        seed.products.map((p, i) => ({
          siteId: site.id,
          name: p.name,
          description: p.description,
          price: p.price,
          comparePrice: p.comparePrice ?? null,
          category: p.category,
          images: p.images,
          stock: p.stock ?? null,
          position: i,
        })),
      );
    }
    await tx.insert(pages).values(
      template.pages.map((p, i) => ({
        siteId: site.id,
        path: p.path,
        title: p.title,
        position: i,
        showInNav: p.showInNav ?? true,
        draft: personalize(structuredClone(p.data), demo, own) as Data,
      })),
    );
    return site;
  });
}

/** The bigger of two plans (basic < pro < business). */
function higherPlan(a: PlanId, b?: PlanId | null): PlanId {
  if (!b) return a;
  return PLAN_IDS.indexOf(b) > PLAN_IDS.indexOf(a) ? b : a;
}

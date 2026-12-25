import { robotsTxt } from "@/lib/seo";
import "server-only";
import { eq } from "drizzle-orm";
import { db, pages, sites, type Site } from "@/lib/db";
import { env, vercelEnabled } from "@/lib/env";
import { suspendedHtml } from "@/lib/render";
import { loadSiteContext, renderSitePath, siteLlmsTxt, sitePaths } from "@/lib/site-render";
import { listPages, siteTheme, sitemapXml } from "@/lib/sites";
import { SITE_CSS } from "@/site/site-css";
import { deployFiles, ensureProject, projectNameFor, type DeployFile } from "@/lib/vercel";
import { purgeSiteCache } from "@/lib/site-cache";

export function hasActiveSubscription(site: Site) {
  if (site.settings?.complimentary) return true; // free site from the platform admin
  return site.subscriptionStatus === "active" || site.subscriptionStatus === "trialing" || site.subscriptionStatus === "past_due";
}

/** Free trial: online for a week before paying. */
export const TRIAL_DAYS = 7;
/** After the trial ends without payment the site is offline; its content is kept this long, then deleted. */
export const TRIAL_KEEP_DAYS = 30;

/**
 * The free week needs a confirmed email address, so nobody gets endless free weeks with made-up addresses.
 * Always on in production; elsewhere only when email can actually be sent (otherwise nobody could confirm).
 */
export const trialNeedsVerifiedEmail = () => Boolean(env.resendApiKey) || process.env.VERCEL_ENV === "production";

export function inTrial(site: Pick<Site, "trialEndsAt" | "subscriptionStatus">, now = new Date()) {
  return Boolean(site.trialEndsAt && site.trialEndsAt > now) && !hasActiveSubscription(site as Site);
}

/**
 * Online only with a paid subscription (or a free site from the admin), or during the one free week.
 * Without Stripe set up nobody can pay yet, so only the free week is open.
 */
export function canPublish(site: Site) {
  return hasActiveSubscription(site) || inTrial(site) || env.allowFreePublish;
}

/** Your own domain is for paying customers: during the free week the site stays on the Syrvane address. */
export function canUseCustomDomain(site: Site) {
  return hasActiveSubscription(site);
}

export function builtinUrl(site: Pick<Site, "slug">) {
  return `${env.appUrl}/s/${site.slug}`;
}

const fileFor = (path: string) => (path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`);

/** Renders every page (and blog post, and second language) and deploys the site. Draft content becomes live. */
export async function publishSite(siteId: string) {
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site) throw new Error("Site not found");

  await db.update(sites).set({ status: "deploying", lastDeployError: null }).where(eq(sites.id, siteId));

  try {
    const list = await listPages(siteId);
    await db.transaction(async (tx) => {
      for (const p of list) await tx.update(pages).set({ published: p.draft, publishedAlt: p.draftAlt }).where(eq(pages.id, p.id));
      await tx.update(sites).set({ publishedTheme: site.theme }).where(eq(sites.id, siteId));
    });
    const fresh = (await db.query.sites.findFirst({ where: eq(sites.id, siteId) }))!;

    if (!vercelEnabled()) {
      await db.update(sites).set({ status: "live", liveUrl: builtinUrl(site), lastPublishedAt: new Date() }).where(eq(sites.id, siteId));
      await purgeSiteCache(siteId);
      return { url: builtinUrl(site) };
    }

    const project = await ensureProject(projectNameFor(site.slug));
    const baseUrl = site.customDomain ? `https://${site.customDomain}` : `https://${project.name}.vercel.app`;
    const ctx = await loadSiteContext(fresh, "published");
    const files: DeployFile[] = [];
    const paths = sitePaths(ctx);
    for (const path of paths) {
      const html = await renderSitePath(ctx, path, { basePath: "", cssHref: "/assets/site.css", absoluteBase: baseUrl, origin: baseUrl });
      if (html) files.push({ file: path === "/" ? "index.html" : `${path.slice(1)}.html`, data: html });
    }
    files.push({ file: "assets/site.css", data: SITE_CSS });
    files.push({ file: "404.html", data: suspendedHtml(ctx.theme.siteName, ctx.theme.language, "notFound") });
    files.push({ file: "vercel.json", data: JSON.stringify({ cleanUrls: true, trailingSlash: false }) });
    files.push({ file: "sitemap.xml", data: sitemapXml(baseUrl, paths, new Date()) });
    files.push({ file: "robots.txt", data: robotsTxt(baseUrl) });
    files.push({ file: "llms.txt", data: siteLlmsTxt(ctx, baseUrl) });

    const deployment = await deployFiles(project, files);
    const liveUrl = site.customDomain ? `https://${site.customDomain}` : deployment.productionUrl;

    await db
      .update(sites)
      .set({ status: "live", vercelProjectId: project.id, vercelDeploymentId: deployment.id, liveUrl, lastPublishedAt: new Date() })
      .where(eq(sites.id, siteId));
    await purgeSiteCache(siteId);
    return { url: liveUrl };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Άγνωστο σφάλμα";
    await db.update(sites).set({ status: "failed", lastDeployError: message }).where(eq(sites.id, siteId));
    await purgeSiteCache(siteId);
    throw error;
  }
}

/** Re-publishes a live site after content outside the editor changed (blog posts, products). */
export async function republishIfLive(siteId: string) {
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId), columns: { status: true } });
  if (site?.status === "live") await publishSite(siteId).catch((e) => console.error("republish failed", e));
}

/** Takes the site offline (subscription ended) by deploying a placeholder page. */
export async function suspendSite(siteId: string) {
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site || site.status === "draft") return;
  if (vercelEnabled() && site.vercelProjectId) {
    const html = suspendedHtml(siteTheme(site).siteName, siteTheme(site).language);
    await deployFiles(
      { id: site.vercelProjectId, name: projectNameFor(site.slug) },
      [
        { file: "index.html", data: html },
        { file: "vercel.json", data: JSON.stringify({ rewrites: [{ source: "/(.*)", destination: "/index.html" }] }) },
      ],
    );
  }
  await db.update(sites).set({ status: "suspended" }).where(eq(sites.id, siteId));
  await purgeSiteCache(siteId);
}

import "server-only";
import { eq } from "drizzle-orm";
import { db, pages, sites, type Site } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { renderPageHtml, suspendedHtml } from "@/lib/render";
import { listPages, navFrom, siteExtras, siteTheme, sitemapXml } from "@/lib/sites";
import { SITE_CSS } from "@/site/site-css";
import { deployFiles, ensureProject, projectNameFor, type DeployFile } from "@/lib/vercel";

export function hasActiveSubscription(site: Site) {
  return site.subscriptionStatus === "active" || site.subscriptionStatus === "trialing" || site.subscriptionStatus === "past_due";
}

/** Without Stripe configured (local development) every site may publish. */
export function canPublish(site: Site) {
  return !billingEnabled() || hasActiveSubscription(site);
}

export function builtinUrl(site: Pick<Site, "slug">) {
  return `${env.appUrl}/s/${site.slug}`;
}

const fileFor = (path: string) => (path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`);

/** Renders every page and deploys the site. Draft content becomes the live content. */
export async function publishSite(siteId: string) {
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site) throw new Error("Site not found");

  await db.update(sites).set({ status: "deploying", lastDeployError: null }).where(eq(sites.id, siteId));

  try {
    const list = await listPages(siteId);
    await db.transaction(async (tx) => {
      for (const p of list) await tx.update(pages).set({ published: p.draft }).where(eq(pages.id, p.id));
    });

    if (!vercelEnabled()) {
      await db
        .update(sites)
        .set({ status: "live", liveUrl: builtinUrl(site), lastPublishedAt: new Date(), publishedTheme: site.theme })
        .where(eq(sites.id, siteId));
      return { url: builtinUrl(site) };
    }

    const theme = siteTheme(site);
    const nav = navFrom(list);
    const files: DeployFile[] = [];
    for (const p of list) {
      files.push({
        file: fileFor(p.path),
        data: await renderPageHtml({
          theme,
          data: p.draft,
          pageTitle: p.title,
          pages: nav,
          currentPath: p.path,
          basePath: "",
          siteId,
          formEndpoint: `${env.appUrl}/api/forms/${siteId}`,
          cssHref: "/assets/site.css",
          ...siteExtras(site, true),
        }),
      });
    }
    files.push({ file: "assets/site.css", data: SITE_CSS });
    files.push({ file: "404.html", data: suspendedHtml(theme.siteName, theme.language, "notFound") });
    files.push({ file: "vercel.json", data: JSON.stringify({ cleanUrls: true, trailingSlash: false }) });

    const project = await ensureProject(projectNameFor(site.slug));
    const baseUrl = site.customDomain ? `https://${site.customDomain}` : `https://${project.name}.vercel.app`;
    files.push({ file: "sitemap.xml", data: sitemapXml(baseUrl, list.map((p) => p.path)) });
    files.push({ file: "robots.txt", data: `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n` });
    const deployment = await deployFiles(project, files);
    const liveUrl = site.customDomain ? `https://${site.customDomain}` : deployment.productionUrl;

    await db
      .update(sites)
      .set({
        status: "live",
        vercelProjectId: project.id,
        vercelDeploymentId: deployment.id,
        liveUrl,
        lastPublishedAt: new Date(),
        publishedTheme: site.theme,
      })
      .where(eq(sites.id, siteId));
    return { url: liveUrl };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Άγνωστο σφάλμα";
    await db.update(sites).set({ status: "failed", lastDeployError: message }).where(eq(sites.id, siteId));
    throw error;
  }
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
}

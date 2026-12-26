import { llmsTxt, absolute, articleJsonLd, breadcrumbJsonLd, businessJsonLd, firstImage, productJsonLd, websiteJsonLd } from "@/lib/seo";
import "server-only";
import type { Data } from "@puckeditor/core";
import { and, asc, desc, eq } from "drizzle-orm";
import { createElement } from "react";
import { blogPosts, db, products as productsTable, type BlogPost, type Page, type Site } from "@/lib/db";
import { normalizeBooking } from "@/lib/booking";
import { env } from "@/lib/env";
import { LEGAL_PAGE_PATHS, planFor } from "@/lib/plans";
import { renderPageHtml } from "@/lib/render";
import { normalizeShop, shippingRates } from "@/lib/shop";
import { listPages, navFrom, siteExtras } from "@/lib/sites";
import { normalizeTheme } from "@/lib/theme";
import type { NavPage, PostSummary, ProductSummary, PublicShop, SiteTheme } from "@/lib/types";
import { PostArticle } from "@/site/post";
import { ProductDetail } from "@/site/product";
import { hasVariants, isSoldOut, variantLabel, variantPrice } from "@/lib/product";
import { discounted, shopToday, shownPrice } from "@/lib/sales";

type Lang = "el" | "en";
export type RenderMode = "published" | "preview";

export type SiteContext = {
  site: Site;
  mode: RenderMode;
  theme: SiteTheme;
  primary: Lang;
  secondary: Lang | null;
  pages: Page[];
  posts: BlogPost[];
  products: ProductSummary[];
  shop: PublicShop | null;
  bookingEnabled: boolean;
};

/** Loads everything needed to render any page of a site. */
export async function loadSiteContext(site: Site, mode: RenderMode): Promise<SiteContext> {
  const plan = planFor(site.plan);
  const theme = normalizeTheme(mode === "published" ? (site.publishedTheme ?? site.theme) : site.theme);
  const primary = theme.language;
  const second = theme.secondLanguage;
  const secondary = plan.bilingual && (second === "el" || second === "en") && second !== primary ? second : null;

  const [allPages, posts, productRows] = await Promise.all([
    listPages(site.id),
    plan.blog
      ? db
          .select()
          .from(blogPosts)
          .where(mode === "published" ? and(eq(blogPosts.siteId, site.id), eq(blogPosts.published, true)) : eq(blogPosts.siteId, site.id))
          .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
      : Promise.resolve([] as BlogPost[]),
    plan.shop
      ? db
          .select()
          .from(productsTable)
          .where(and(eq(productsTable.siteId, site.id), eq(productsTable.active, true)))
          .orderBy(asc(productsTable.position), asc(productsTable.createdAt))
      : Promise.resolve([]),
  ]);

  const pages = mode === "published" ? allPages.filter((p) => p.published) : allPages;
  const shopSettings = plan.shop ? normalizeShop(site.shop) : null;
  const today = shopToday();
  const canPay = shopSettings && (shopSettings.cod || (shopSettings.card && shopSettings.stripeReady));
  const shop: PublicShop | null =
    plan.shop && shopSettings && canPay
      ? {
          currency: shopSettings.currency,
          shippingFee: shopSettings.shippingFee,
          freeShippingOver: shopSettings.freeShippingOver,
          delivery: shopSettings.delivery,
          pickup: shopSettings.pickup || !shopSettings.delivery,
          cod: shopSettings.cod,
          card: Boolean(shopSettings.card && shopSettings.stripeReady),
          rates: shippingRates(shopSettings),
          vatRate: shopSettings.business?.vatRate ?? 0,
          coupons: (shopSettings.coupons ?? []).some((c) => c.active),
        }
      : null;

  return {
    site,
    mode,
    theme,
    primary,
    secondary,
    pages,
    posts,
    products: productRows.map((p) => {
      // A running sale lowers the price everywhere it shows. The crossed-out price is the lowest of the 30 days
      // before the reduction (EU price-indication rule), and shows only when it really is higher.
      const base = hasVariants(p) ? Math.min(...p.variants.map((v) => variantPrice(p, v))) : p.price;
      const shown = shownPrice(shopSettings, p, base, today);
      const off = shown.percent;
      return {
      id: p.id,
      name: p.name,
      description: p.description,
      price: shown.price,
      comparePrice: shown.comparePrice,
      image: p.images[0] ?? null,
      images: p.images,
      category: p.category,
      soldOut: isSoldOut(p),
      options: hasVariants(p) ? p.options : undefined,
      variants: hasVariants(p)
        ? p.variants.map((v) => ({ id: v.id, label: variantLabel(p, v), values: v.values, price: discounted(variantPrice(p, v), off), soldOut: v.stock !== null && v.stock <= 0 }))
        : undefined,
      };
    }),
    shop,
    bookingEnabled: planFor(site.plan).booking && Boolean(site.booking && normalizeBooking(site.booking).enabled),
  };
}

const pageData = (ctx: SiteContext, page: Page, alt: boolean): Data => {
  const published = ctx.mode === "published";
  if (alt) return (published ? (page.publishedAlt ?? page.published) : (page.draftAlt ?? page.draft)) ?? page.draft;
  return (published ? page.published : page.draft) ?? page.draft;
};

const titleOf = (page: Page, alt: boolean) => (alt ? page.titleAlt || page.title : page.title);

function nav(ctx: SiteContext, alt: boolean): NavPage[] {
  return navFrom(ctx.pages.map((p) => ({ ...p, title: titleOf(p, alt) })));
}

function legalNav(ctx: SiteContext, alt: boolean): NavPage[] {
  return ctx.pages.filter((p) => LEGAL_PAGE_PATHS.includes(p.path)).map((p) => ({ path: p.path, title: titleOf(p, alt) }));
}

function postSummaries(ctx: SiteContext, lang: Lang): PostSummary[] {
  return ctx.posts
    .filter((p) => p.lang === lang)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      coverImage: p.coverImage,
      category: p.category,
      publishedAt: (p.publishedAt ?? p.createdAt).toISOString(),
    }));
}

/** First page that shows the blog list, for "all posts" links. */
function blogPath(ctx: SiteContext, alt: boolean) {
  const page = ctx.pages.find((p) => (pageData(ctx, p, alt).content ?? []).some((b) => b.type === "BlogList"));
  return page?.path ?? "/";
}

/** Every address of the site, e.g. ["/", "/menu", "/blog/new-menu", "/en", "/en/menu"]. */
export function sitePaths(ctx: SiteContext) {
  const out: string[] = [];
  for (const [lang, prefix] of [[ctx.primary, ""], ...(ctx.secondary ? [[ctx.secondary, `/${ctx.secondary}`]] : [])] as [Lang, string][]) {
    for (const p of ctx.pages) out.push(p.path === "/" ? prefix || "/" : `${prefix}${p.path}`);
    for (const post of ctx.posts.filter((x) => x.lang === lang)) out.push(`${prefix}/blog/${post.slug}`);
    if (ctx.shop) for (const p of ctx.products) out.push(`${prefix}/p/${p.id}`);
  }
  return out;
}

type RenderOptions = {
  basePath: string; // "" on a deployed site, "/s/slug" or "/preview/id" otherwise
  cssHref?: string;
  banner?: string;
  absoluteBase?: string; // for hreflang links
  /** Previews must never show up in Google. */
  noindex?: boolean;
  /** Public address of the site; defaults to publicOrigin(site). */
  origin?: string;
};

/**
 * The address search engines should treat as the real one: the custom domain or the site's own
 * deployment when there is one, otherwise the built-in /s/<slug> address.
 */
export function publicOrigin(site: Site) {
  if (site.customDomain) return `https://${site.customDomain}`;
  if (site.liveUrl && !site.liveUrl.includes("/s/")) return site.liveUrl.replace(/\/$/, "");
  return `${env.appUrl}/s/${site.slug}`;
}

/** Renders one address of a site. Returns null when it doesn't exist. */
export async function renderSitePath(ctx: SiteContext, path: string, opts: RenderOptions): Promise<string | null> {
  const segments = path.split("/").filter(Boolean);
  const alt = Boolean(ctx.secondary && segments[0] === ctx.secondary);
  if (alt) segments.shift();
  const lang: Lang = alt ? ctx.secondary! : ctx.primary;
  const inner = `/${segments.join("/")}`;
  const langBase = alt ? `${opts.basePath}/${ctx.secondary}` : opts.basePath;
  const otherBase = alt ? opts.basePath : `${opts.basePath}/${ctx.secondary}`;
  const published = ctx.mode === "published";

  const alternates = ctx.secondary
    ? [{ lang: alt ? ctx.primary : ctx.secondary, href: `${opts.absoluteBase ?? ""}${otherBase}${inner === "/" ? "" : inner}` || "/" }]
    : undefined;

  const extra = {
    alternates,
    reviewUrl: ctx.site.settings?.reviewUrl,
    reviewAsk: Boolean(ctx.site.settings?.reviewAsk && ctx.site.settings?.reviewUrl),
    posts: postSummaries(ctx, lang),
    products: ctx.products,
    shop: ctx.shop,
    bookingEnabled: ctx.bookingEnabled,
    blogPath: blogPath(ctx, alt),
  };
  const origin = opts.origin ?? publicOrigin(ctx.site);
  const pagePath = path === "/" || path === "" ? "/" : path.replace(/\/$/, "");
  const canonical = `${origin}${pagePath === "/" ? "/" : pagePath}`;
  const homeUrl = `${origin}${alt ? `/${ctx.secondary}` : ""}/`;
  const settings = ctx.site.settings ?? {};
  const seoBase = (image: string | undefined, jsonLd: object[]) => ({
    canonical,
    noindex: opts.noindex || !published,
    image: image ? absolute(image, origin) : ctx.theme.logoUrl ? absolute(ctx.theme.logoUrl, origin) : undefined,
    locale: lang,
    siteName: ctx.theme.siteName,
    verification: { google: published ? settings.googleVerification : undefined },
    jsonLd: [businessJsonLd(ctx.site, ctx.theme, origin, image ? absolute(image, origin) : undefined), ...jsonLd],
  });
  const crumbs = (name: string, extraCrumb?: { name: string; url: string }) =>
    breadcrumbJsonLd([{ name: ctx.theme.siteName, url: homeUrl }, ...(extraCrumb ? [extraCrumb] : []), { name, url: canonical }]);

  const common = {
    theme: ctx.theme,
    pages: nav(ctx, alt),
    currentPath: inner,
    basePath: langBase,
    siteId: ctx.site.id,
    formEndpoint: `${env.appUrl}/api/forms/${ctx.site.id}`,
    cssHref: opts.cssHref,
    banner: opts.banner,
    countVisit: published && !opts.noindex,
    lang,
    extra: { ...extra, legal: legalNav(ctx, alt) },
    ...siteExtras(ctx.site, published),
  };

  // Blog post
  if (segments[0] === "blog" && segments[1] && segments.length === 2) {
    const post = ctx.posts.find((p) => p.lang === lang && p.slug === segments[1]);
    if (!post) return null;
    const data = { root: { props: { title: post.title, description: post.excerpt } }, content: [] } as Data;
    return renderPageHtml({
      ...common,
      data,
      pageTitle: post.title,
      seo: seoBase(post.coverImage ?? undefined, [articleJsonLd(post, canonical, origin, ctx.theme), crumbs(post.title)]),
      body: createElement(PostArticle, { post, lang, backHref: `${langBase}${extra.blogPath === "/" ? "" : extra.blogPath}` || "/" }),
    });
  }

  // Product page
  if (segments[0] === "p" && segments[1] && segments.length === 2 && ctx.shop) {
    const product = ctx.products.find((x) => x.id === segments[1]);
    if (!product) return null;
    const shopPage = ctx.pages.find((p) => (pageData(ctx, p, alt).content ?? []).some((b) => b.type === "Products"));
    const back = `${langBase}${shopPage && shopPage.path !== "/" ? shopPage.path : ""}` || "/";
    const data = { root: { props: { title: product.name, description: product.description.slice(0, 160) } }, content: [] } as Data;
    return renderPageHtml({
      ...common,
      data,
      pageTitle: product.name,
      seo: seoBase(product.image ?? undefined, [productJsonLd(product, ctx.shop.currency, canonical, origin), crumbs(product.name)]),
      body: createElement(ProductDetail, { product, shop: ctx.shop, lang, backHref: back }),
    });
  }

  const page = ctx.pages.find((p) => p.path === inner);
  if (!page) return null;
  const pd = pageData(ctx, page, alt);
  const ld = inner === "/" ? [websiteJsonLd(ctx.theme, origin, lang)] : [crumbs(titleOf(page, alt))];
  return renderPageHtml({ ...common, data: pd, pageTitle: titleOf(page, alt), seo: seoBase(firstImage(pd.content), ld) });
}

/** Keeps the site's normalized theme in one place for callers. */
export function themeOf(site: Site, mode: RenderMode) {
  return normalizeTheme(mode === "published" ? (site.publishedTheme ?? site.theme) : site.theme);
}

/** llms.txt for a site: what the business is and which pages exist, for AI assistants. */
export function siteLlmsTxt(ctx: SiteContext, origin: string) {
  const pages = ctx.pages.map((p) => ({ title: p.title, path: p.path, description: ((p.published ?? p.draft)?.root?.props as { description?: string } | undefined)?.description }));
  const extra: string[] = [];
  if (ctx.products.length) {
    extra.push("## Products", ...ctx.products.slice(0, 50).map((p) => `- [${p.name}](${origin}/p/${p.id}): ${(p.price / 100).toFixed(2)} ${ctx.shop?.currency ?? "EUR"}${p.soldOut ? " (sold out)" : ""}`));
  }
  const posts = ctx.posts.filter((p) => p.lang === ctx.primary).slice(0, 30);
  if (posts.length) extra.push("", "## Articles", ...posts.map((p) => `- [${p.title}](${origin}/blog/${p.slug})${p.excerpt ? `: ${p.excerpt}` : ""}`));
  if (ctx.bookingEnabled) extra.push("", "Online booking is available on the website.");
  return llmsTxt(ctx.theme, origin, pages, extra);
}

import { createElement } from "react";
import type { Data } from "@puckeditor/core";
import type { BlogPost } from "@/lib/db";
import { renderPageHtml } from "@/lib/render";
import { LEGAL_PAGE_PATHS } from "@/lib/plans";
import type { ProductSummary, PublicShop } from "@/lib/types";
import { PostArticle } from "@/site/post";
import { ProductDetail } from "@/site/product";
import { getTemplate } from "@/templates";
import { isAdmin, isTemplateSellable } from "@/lib/platform";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; path?: string[] }> }) {
  const { id, path } = await params;
  const template = getTemplate(id);
  const current = path?.length ? `/${path.join("/")}` : "/";
  if (!template) return new Response("Not found", { status: 404 });
  if (!(await isTemplateSellable(id)) && !(await isAdmin())) return new Response("Not found", { status: 404 });

  const base = `/templates/${id}/view`;
  const lang = template.theme.language === "en" ? "en" : "el";
  const day = 86_400_000;
  // Sample posts and products, so blog and shop templates look and click through the way they will once created.
  const samplePosts = (template.seed?.posts ?? []).map((p, i) => ({ ...p, publishedAt: new Date(Date.now() - i * 6 * day) }));
  const products: ProductSummary[] = (template.seed?.products ?? []).map((p, i) => ({
    id: `sample-${i}`,
    name: p.name,
    description: p.description,
    price: p.price,
    comparePrice: p.comparePrice ?? null,
    image: p.images[0] ?? null,
    images: p.images,
    category: p.category,
    soldOut: p.stock === 0,
  }));
  const shop: PublicShop | null = products.length
    ? { currency: "EUR", shippingFee: 400, freeShippingOver: 5000, delivery: true, pickup: true, cod: true, card: false }
    : null;
  const pageWith = (type: string) => template.pages.find((p) => (p.data.content ?? []).some((b) => b.type === type));
  const backTo = (type: string) => {
    const pg = pageWith(type);
    return `${base}${pg && pg.path !== "/" ? pg.path : ""}`;
  };

  const segments = path ?? [];
  type TemplatePage = (typeof template.pages)[number];
  let page: TemplatePage | undefined = template.pages.find((p) => p.path === current);
  let body: ReturnType<typeof createElement> | undefined;
  let title = page?.title ?? "";
  if (!page && segments.length === 2 && segments[0] === "blog") {
    const post = samplePosts.find((p) => p.slug === segments[1]);
    if (post) {
      const sample = { ...post, id: post.slug, createdAt: post.publishedAt, coverImage: post.coverImage ?? null, lang } as unknown as BlogPost;
      body = createElement(PostArticle, { post: sample, lang, backHref: backTo("BlogList") });
      title = post.title;
    }
  }
  if (!page && segments.length === 2 && segments[0] === "p" && shop) {
    const product = products.find((p) => p.id === segments[1]);
    if (product) {
      body = createElement(ProductDetail, { product, shop, lang, backHref: backTo("Products") });
      title = product.name;
    }
  }
  if (!page && body) page = { path: current, title, data: { root: { props: { title } }, content: [] } as Data } as TemplatePage;
  if (!page) return new Response("Not found", { status: 404 });

  const html = await renderPageHtml({
    theme: template.theme,
    data: page.data,
    pageTitle: title,
    // Same menu and footer as a real site: legal pages (privacy, terms of sale) sit in the footer, not the menu.
    pages: template.pages.filter((p) => p.showInNav !== false).map((p) => ({ path: p.path, title: p.title })),
    currentPath: current,
    basePath: base,
    seo: { noindex: true }, // demo content: the template's own page (/templates/<id>) is the one to index
    body,
    extra: {
      legal: template.pages.filter((p) => LEGAL_PAGE_PATHS.includes(p.path)).map((p) => ({ path: p.path, title: p.title })),
      posts: samplePosts.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        coverImage: p.coverImage ?? null,
        category: p.category,
        publishedAt: p.publishedAt.toISOString(),
      })),
      products,
      shop,
    },
  });
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, max-age=60", "X-Robots-Tag": "noindex" },
  });
}

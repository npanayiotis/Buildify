import { renderPageHtml } from "@/lib/render";
import { getTemplate } from "@/templates";
import { isAdmin, isTemplateSellable } from "@/lib/platform";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; path?: string[] }> }) {
  const { id, path } = await params;
  const template = getTemplate(id);
  const current = path?.length ? `/${path.join("/")}` : "/";
  const page = template?.pages.find((p) => p.path === current);
  if (!template || !page) return new Response("Not found", { status: 404 });
  if (!(await isTemplateSellable(id)) && !(await isAdmin())) return new Response("Not found", { status: 404 });

  const html = await renderPageHtml({
    theme: template.theme,
    data: page.data,
    pageTitle: page.title,
    pages: template.pages.map((p) => ({ path: p.path, title: p.title })),
    currentPath: current,
    basePath: `/templates/${id}/view`,
    seo: { noindex: true }, // demo content: the template's own page (/templates/<id>) is the one to index
    // Sample posts and products, so blog and shop templates look the way they will once created.
    extra: {
      posts: (template.seed?.posts ?? []).map((p, i) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        coverImage: p.coverImage ?? null,
        category: p.category,
        publishedAt: new Date(Date.now() - i * 6 * 86_400_000).toISOString(),
      })),
      products: (template.seed?.products ?? []).map((p, i) => ({
        id: `sample-${i}`,
        name: p.name,
        description: p.description,
        price: p.price,
        comparePrice: p.comparePrice ?? null,
        image: p.images[0] ?? null,
        category: p.category,
        soldOut: p.stock === 0,
      })),
      shop: template.seed?.products?.length
        ? { currency: "EUR", shippingFee: 400, freeShippingOver: 5000, delivery: true, pickup: true, cod: true, card: false }
        : null,
    },
  });
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, max-age=60", "X-Robots-Tag": "noindex" },
  });
}

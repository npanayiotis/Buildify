import { renderPageHtml } from "@/lib/render";
import { getTemplate } from "@/templates";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; path?: string[] }> }) {
  const { id, path } = await params;
  const template = getTemplate(id);
  const current = path?.length ? `/${path.join("/")}` : "/";
  const page = template?.pages.find((p) => p.path === current);
  if (!template || !page) return new Response("Not found", { status: 404 });

  const html = await renderPageHtml({
    theme: template.theme,
    data: page.data,
    pageTitle: page.title,
    pages: template.pages.map((p) => ({ path: p.path, title: p.title })),
    currentPath: current,
    basePath: `/templates/${id}/view`,
  });
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}

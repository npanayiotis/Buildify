/** Serves a template stock photo from Unsplash through the platform, cached for a year (see src/lib/img-proxy.ts). */
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!path.length || path.length > 3 || !path.every((p) => /^[\w.-]{1,120}$/.test(p))) return new Response("Not found", { status: 404 });
  const search = new URL(req.url).search.slice(0, 300);
  const res = await fetch(`https://images.unsplash.com/${path.join("/")}${search}`, { cache: "force-cache" }).catch(() => null);
  const type = res?.headers.get("content-type") ?? "";
  if (!res?.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
  return new Response(res.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

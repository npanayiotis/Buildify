import { partnerByCode } from "@/lib/partners";

/** The public name behind a partner code, for the "Recommended by …" note on pages opened from their link. */
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code") ?? "";
  const found = await partnerByCode(code).catch(() => null);
  if (!found?.name) return Response.json({ name: null }, { status: 404, headers: { "cache-control": "public, max-age=300" } });
  return Response.json({ name: found.name }, { headers: { "cache-control": "public, max-age=300" } });
}

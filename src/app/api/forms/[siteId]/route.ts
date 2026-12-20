import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db, formSubmissions, sites } from "@/lib/db";

/** Public endpoint for the contact forms on published sites (they live on other domains). */

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const schema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(1).max(5000),
  company: z.string().optional(), // honeypot
});

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}

export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const isJson = req.headers.get("content-type")?.includes("application/json");
  const raw = isJson ? await req.json().catch(() => null) : Object.fromEntries(await req.formData().catch(() => new FormData()));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: cors });

  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId), columns: { id: true, status: true } });
  if (!site || site.status === "draft" || site.status === "suspended") {
    return Response.json({ error: "not found" }, { status: 404, headers: cors });
  }

  // Bots fill the hidden field: pretend success and drop it.
  if (!parsed.data.company) {
    // Basic flood protection: max 30 messages per site per hour.
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(formSubmissions)
      .where(and(eq(formSubmissions.siteId, site.id), gt(formSubmissions.createdAt, new Date(Date.now() - 3600_000))));
    if (count >= 30) return Response.json({ error: "rate limited" }, { status: 429, headers: cors });

    const { name, email, phone, message } = parsed.data;
    await db.insert(formSubmissions).values({ siteId: site.id, name, email, phone, message });
  }

  if (isJson) return Response.json({ ok: true }, { headers: cors });
  // Without JavaScript: send the visitor back to the page they came from.
  const back = req.headers.get("referer");
  if (back) {
    const url = new URL(back);
    url.searchParams.set("sent", "1");
    return Response.redirect(url.toString(), 303);
  }
  return new Response("Ευχαριστούμε! Το μήνυμά σας στάλθηκε.", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

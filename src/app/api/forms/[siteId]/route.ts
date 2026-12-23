import { notifySite } from "@/lib/notifications";
import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db, formSubmissions, sites, users } from "@/lib/db";
import { sendFormNotification } from "@/lib/email";
import { planFor } from "@/lib/plans";
import { userLocale } from "@/lib/i18n/owner";
import { clientIp, rateLimited, rateLimitedShared } from "@/lib/public-api";

/** Public endpoint for the contact / booking forms on published sites (they live on other domains). */

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const schema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(5000).optional(),
  company: z.string().optional(), // honeypot
  kind: z.enum(["message", "booking"]).optional(),
});

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}

export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  // One visitor can't use up the site's hourly allowance.
  if (rateLimited(`form:${siteId}:${clientIp(req)}`, 5)) return Response.json({ error: "rate" }, { status: 429, headers: cors });
  const isJson = req.headers.get("content-type")?.includes("application/json");
  const raw: Record<string, unknown> = isJson
    ? ((await req.json().catch(() => null)) ?? {})
    : Object.fromEntries(await req.formData().catch(() => new FormData()));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: cors });

  // Extra fields of the form ("extra:Ημερομηνία" -> { "Ημερομηνία": "2026-12-24" })
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!key.startsWith("extra:") || typeof value !== "string" || !value.trim()) continue;
    if (Object.keys(data).length >= 15) break;
    data[key.slice(6, 80)] = value.trim().slice(0, 1000);
  }

  const { name, email, phone, message, company, kind } = parsed.data;
  if (!name && !email && !phone && !message && !Object.keys(data).length) {
    return Response.json({ error: "empty" }, { status: 400, headers: cors });
  }

  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site || site.status === "draft" || site.status === "suspended") {
    return Response.json({ error: "not found" }, { status: 404, headers: cors });
  }
  if (await rateLimitedShared(`form:${site.id}:${clientIp(req)}`, 10, 3600_000)) return Response.json({ error: "rate" }, { status: 429, headers: cors });

  // Bots fill the hidden field: pretend success and drop it.
  if (!company) {
    // Basic flood protection: max 30 messages per site per hour.
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(formSubmissions)
      .where(and(eq(formSubmissions.siteId, site.id), gt(formSubmissions.createdAt, new Date(Date.now() - 3600_000))));
    if (count >= 30) return Response.json({ error: "rate limited" }, { status: 429, headers: cors });

    await db.insert(formSubmissions).values({
      siteId: site.id,
      name,
      email,
      phone,
      message: message ?? "",
      kind: kind ?? "message",
      data: Object.keys(data).length ? data : null,
    });
    await notifySite(site.id, "message", { name: name || "", detail: (message ?? "").slice(0, 120), type: kind ?? "message" }, `/dashboard/sites/${site.id}/messages`);

    // Every plan gets an email for new messages and booking requests, so nothing is missed.
    {
      const owner = await db.query.users.findFirst({ where: eq(users.id, site.userId), columns: { email: true } });
      const to = site.settings?.notifyEmail || owner?.email;
      if (to) {
        await sendFormNotification({ to, siteName: site.name, siteId: site.id, name, email, phone, message, data, kind: kind ?? "message", locale: await userLocale(site.userId) }).catch((e) =>
          console.error("form notification failed", e),
        );
      }
    }
  }

  if (isJson) return Response.json({ ok: true }, { headers: cors });
  // Without JavaScript: send the visitor back to the page they came from.
  const back = req.headers.get("referer");
  if (back) {
    const url = new URL(back);
    url.searchParams.set("sent", "1");
    return Response.redirect(url.toString(), 303);
  }
  return new Response("OK", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

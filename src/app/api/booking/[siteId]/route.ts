import { notifySite } from "@/lib/notifications";
import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { addDays, availableSlots, closedDates, nowIn, normalizeBooking, toHHMM, toMinutes } from "@/lib/booking";
import { bookings, db } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { planFor } from "@/lib/plans";
import { intlLocale } from "@/lib/i18n";
import { userT } from "@/lib/i18n/owner";
import { clientIp, cors, preflight, publicSite, rateLimited, rateLimitedShared } from "@/lib/public-api";
import { normalizeTheme } from "@/lib/theme";
import { reviewsOn } from "@/lib/reviews";

type Ctx = { params: Promise<{ siteId: string }> };

export const OPTIONS = preflight;

async function bookable(siteId: string) {
  const site = await publicSite(siteId);
  if (!site || !planFor(site.plan).booking || !site.booking) return null;
  const settings = normalizeBooking(site.booking);
  return settings.enabled ? { site, settings } : null;
}

/** Public booking configuration for the widget. */
export async function GET(_req: Request, ctx: Ctx) {
  const { siteId } = await ctx.params;
  const res = await bookable(siteId);
  if (!res) return cors({ enabled: false, services: [] });
  const { settings, site } = res;
  const today = nowIn(settings.timezone).date;
  return cors({
    reviewAsk: reviewsOn(site),
    closed: closedDates(settings, today, addDays(today, settings.daysAhead)),
    enabled: true,
    services: settings.services.map((s) => ({ id: s.id, name: s.name, duration: s.duration, price: s.price })),
    today,
    daysAhead: settings.daysAhead,
    openDays: Object.entries(settings.hours)
      .filter(([, ranges]) => ranges.length > 0)
      .map(([d]) => Number(d)),
    maxPeople: settings.maxPeople,
  });
}

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  people: z.coerce.number().int().min(1).max(50).default(1),
  notes: z.string().trim().max(1000).optional().default(""),
  service: z.string().min(1).max(60),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  website: z.string().max(0).optional(), // honeypot
  /** "No review email, please": the chance to object when the email is collected (ePrivacy Art. 13(2)). */
  noReview: z.union([z.literal("on"), z.boolean()]).optional(),
});

/** Creates a booking if the time is still free. */
export async function POST(req: Request, ctx: Ctx) {
  const { siteId } = await ctx.params;
  if (rateLimited(`book:${siteId}:${clientIp(req)}`, 6)) return cors({ error: "Too many requests" }, 429);
  const res = await bookable(siteId);
  if (!res) return cors({ error: "Bookings are not available" }, 404);
  const { site, settings } = res;
  if (await rateLimitedShared(`book:${site.id}:${clientIp(req)}`, 15, 3600_000)) return cors({ error: "Too many requests" }, 429);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return cors({ error: "Invalid data" }, 400);
  const d = parsed.data;
  const service = settings.services.find((s) => s.id === d.service);
  if (!service) return cors({ error: "Unknown service" }, 400);
  const start = toMinutes(d.time);
  const people = Math.min(d.people, settings.maxPeople);

  // Serialize bookings per site and date so two people can't take the last slot at once.
  const created = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`${site.id}:${d.date}`}))`);
    const existing = await tx
      .select({ start: bookings.start, duration: bookings.duration, status: bookings.status })
      .from(bookings)
      .where(and(eq(bookings.siteId, site.id), eq(bookings.date, d.date)));
    if (!availableSlots(settings, existing, d.date, service.id).includes(start)) return null;
    const [row] = await tx
      .insert(bookings)
      .values({
        siteId: site.id,
        serviceId: service.id,
        serviceName: service.name,
        date: d.date,
        start,
        duration: service.duration,
        people,
        name: d.name,
        email: d.email,
        phone: d.phone || null,
        notes: d.notes || null,
        status: settings.autoConfirm ? "confirmed" : "pending",
        cancelToken: randomBytes(18).toString("base64url"),
        // Objected to the review email: marked as handled now, so it is never sent (and the business never asks this email again).
        reviewAskedAt: d.noReview ? new Date() : null,
      })
      .returning();
    return row;
  });
  if (!created) return cors({ error: "taken" }, 409);

  after(async () => {
    const theme = normalizeTheme(site.publishedTheme ?? site.theme);
    const en = theme.language === "en";
    const when = `${new Date(`${d.date}T12:00:00Z`).toLocaleDateString(en ? "en-GB" : "el-GR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} · ${toHHMM(start)}`;
    const cancelUrl = `${env.appUrl}/booking/cancel/${created.cancelToken}`;
    const owner = await ownerEmail(site);
    const confirmed = created.status === "confirmed";
    await notifySite(site.id, "booking", { name: d.name, detail: `${service.name} · ${when}`, status: created.status }, `/dashboard/sites/${site.id}/bookings`);
    await sendEmail({
      to: d.email,
      fromName: theme.siteName,
      replyTo: owner ?? undefined,
      subject: en ? `${confirmed ? "Booking confirmed" : "Booking received"} · ${theme.siteName}` : `${confirmed ? "Η κράτησή σας επιβεβαιώθηκε" : "Λάβαμε την κράτησή σας"} · ${theme.siteName}`,
      html: emailLayout(
        en ? (confirmed ? "Your booking is confirmed" : "We received your booking") : confirmed ? "Η κράτησή σας επιβεβαιώθηκε" : "Λάβαμε την κράτησή σας",
        `<p><strong>${escapeHtml(service.name)}</strong><br>${escapeHtml(when)}${people > 1 ? `<br>${people} ${en ? "people" : "άτομα"}` : ""}</p>
         ${confirmed ? "" : `<p>${en ? "We'll confirm it shortly." : "Θα σας την επιβεβαιώσουμε σύντομα."}</p>`}
         ${emailButton(cancelUrl, en ? "Cancel booking" : "Ακύρωση κράτησης")}`,
        theme.siteName,
      ),
    });
    if (owner) {
      // The owner reads it in their own language; the customer got theirs in the site's language.
      const { t: ot, locale } = await userT(site.userId);
      const ownerWhen = `${new Date(`${d.date}T12:00:00Z`).toLocaleDateString(intlLocale(locale), { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} · ${toHHMM(start)}`;
      await sendEmail({
        to: owner,
        replyTo: d.email,
        subject: ot("Νέα κράτηση: {name} · {when}", { name: d.name, when: ownerWhen }),
        html: emailLayout(
          ot("Νέα κράτηση"),
          `<p><strong>${escapeHtml(service.name)}</strong> · ${escapeHtml(ownerWhen)}</p>
           <p>${escapeHtml(d.name)}<br>${escapeHtml(d.email)}${d.phone ? `<br>${escapeHtml(d.phone)}` : ""}<br>${ot("{n} άτομα", { n: people })}</p>
           ${d.notes ? `<p>${escapeHtml(d.notes)}</p>` : ""}
           ${emailButton(`${env.appUrl}/dashboard/sites/${site.id}/bookings`, ot("Άνοιγμα κρατήσεων"))}`,
          site.name,
        ),
      });
    }
  });

  return cors({ status: created.status, id: created.id }, 201);
}


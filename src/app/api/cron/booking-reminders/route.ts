import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { addDays, normalizeBooking, nowIn, toHHMM } from "@/lib/booking";
import { bookings, db, sites } from "@/lib/db";
import { emailButton, emailEnabled, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { planFor } from "@/lib/plans";
import { normalizeTheme } from "@/lib/theme";
import { askBookingReviews } from "@/lib/reviews";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Daily job (Vercel Cron, see vercel.json): emails customers a reminder the day before their booking.
 * Vercel calls it with "Authorization: Bearer $CRON_SECRET".
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  if (!emailEnabled()) return Response.json({ sent: 0, reason: "email not configured" });

  const active = (await db.select().from(sites).where(isNotNull(sites.booking))).filter(
    (s) => s.status === "live" && planFor(s.plan).booking && normalizeBooking(s.booking).enabled,
  );
  let sent = 0;
  for (const site of active) {
    const settings = normalizeBooking(site.booking);
    const tomorrow = addDays(nowIn(settings.timezone).date, 1);
    const due = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.siteId, site.id),
          eq(bookings.date, tomorrow),
          eq(bookings.status, "confirmed"),
          isNotNull(bookings.email),
          isNull(bookings.reminderSentAt),
        ),
      );
    if (!due.length) continue;
    const theme = normalizeTheme(site.publishedTheme ?? site.theme);
    const en = theme.language === "en";
    const owner = await ownerEmail(site);
    const done: string[] = [];
    for (const b of due) {
      const res = await sendEmail({
        to: b.email!,
        fromName: theme.siteName,
        replyTo: owner ?? undefined,
        subject: en ? `Reminder: your booking tomorrow at ${toHHMM(b.start)} · ${theme.siteName}` : `Υπενθύμιση: η κράτησή σας αύριο στις ${toHHMM(b.start)} · ${theme.siteName}`,
        html: emailLayout(
          en ? "See you tomorrow!" : "Σας περιμένουμε αύριο!",
          `<p><strong>${escapeHtml(b.serviceName)}</strong><br>${en ? "Tomorrow" : "Αύριο"} · ${toHHMM(b.start)}${b.people > 1 ? ` · ${b.people} ${en ? "people" : "άτομα"}` : ""}</p>
           ${theme.footer.address ? `<p>${escapeHtml(theme.footer.address)}</p>` : ""}
           <p>${en ? "Can't make it? Please let us know." : "Δεν μπορείτε να έρθετε; Ενημερώστε μας."}</p>
           ${emailButton(`${env.appUrl}/booking/cancel/${b.cancelToken}`, en ? "Cancel booking" : "Ακύρωση κράτησης")}`,
          theme.siteName,
        ),
      }).catch(() => false);
      if (res) done.push(b.id);
    }
    if (done.length) {
      await db.update(bookings).set({ reminderSentAt: new Date() }).where(inArray(bookings.id, done));
      sent += done.length;
    }
  }
  // Yesterday's customers of sites that ask for Google reviews.
  let reviews = 0;
  for (const site of active) reviews += await askBookingReviews(site, normalizeBooking(site.booking).timezone).catch((e) => (console.error("review emails failed", site.id, e), 0));
  return Response.json({ sent, reviews });
}

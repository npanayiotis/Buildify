"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import { normalizeBooking, toHHMM } from "@/lib/booking";
import { requireUser } from "@/lib/auth";
import { bookings, db, sites, type BookingSettings } from "@/lib/db";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { republishIfLive } from "@/lib/publish";
import { getOwnedSite } from "@/lib/sites";
import { normalizeTheme } from "@/lib/theme";

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
};
const hhmm = (s: unknown) => (typeof s === "string" && /^\d{2}:\d{2}$/.test(s) ? s : null);

export async function saveBookingSettings(siteId: string, input: BookingSettings) {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  if (!planFor(site.plan).booking) return { error: t("Οι κρατήσεις υπάρχουν στα πακέτα Pro και Business.") };

  const services = (input.services ?? [])
    .slice(0, 20)
    .map((s, i) => ({
      id: String(s.id || `s${i + 1}`).slice(0, 40),
      name: String(s.name ?? "").trim().slice(0, 80),
      duration: clamp(s.duration, 5, 600, 30),
      price: String(s.price ?? "").trim().slice(0, 30),
    }))
    .filter((s) => s.name);
  if (!services.length) return { error: t("Προσθέστε τουλάχιστον μία υπηρεσία.") };

  const hours: BookingSettings["hours"] = {};
  for (let d = 0; d < 7; d++) {
    hours[String(d)] = (input.hours?.[String(d)] ?? [])
      .map(([a, b]) => [hhmm(a), hhmm(b)] as const)
      .filter((r): r is readonly [string, string] => Boolean(r[0] && r[1] && r[0] < r[1]))
      .slice(0, 4)
      .map(([a, b]) => [a, b]);
  }
  let timezone = "Europe/Nicosia";
  try {
    new Intl.DateTimeFormat("en", { timeZone: input.timezone });
    timezone = input.timezone;
  } catch {}

  const settings: BookingSettings = {
    enabled: Boolean(input.enabled),
    timezone,
    services,
    hours,
    interval: clamp(input.interval, 5, 240, 30),
    capacity: clamp(input.capacity, 1, 100, 1),
    maxPeople: clamp(input.maxPeople, 1, 50, 1),
    leadMinutes: clamp(input.leadMinutes, 0, 60 * 24 * 7, 60),
    daysAhead: clamp(input.daysAhead, 1, 365, 30),
    autoConfirm: Boolean(input.autoConfirm),
  };
  await db.update(sites).set({ booking: settings }).where(eq(sites.id, site.id));
  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${site.id}/bookings`);
  return { ok: true, settings: normalizeBooking(settings) };
}

export async function setBookingStatus(siteId: string, bookingId: string, status: "confirmed" | "cancelled") {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  const [row] = await db
    .update(bookings)
    .set({ status })
    .where(and(eq(bookings.id, bookingId), eq(bookings.siteId, site.id)))
    .returning();
  if (row) {
    const theme = normalizeTheme(site.publishedTheme ?? site.theme);
    const en = theme.language === "en";
    const when = `${row.date} · ${toHHMM(row.start)}`;
    after(() =>
      sendEmail({
        to: row.email,
        subject:
          status === "confirmed"
            ? `${en ? "Booking confirmed" : "Η κράτησή σας επιβεβαιώθηκε"} · ${theme.siteName}`
            : `${en ? "Booking cancelled" : "Η κράτησή σας ακυρώθηκε"} · ${theme.siteName}`,
        html: emailLayout(
          status === "confirmed" ? (en ? "Your booking is confirmed" : "Η κράτησή σας επιβεβαιώθηκε") : en ? "Your booking was cancelled" : "Η κράτησή σας ακυρώθηκε",
          `<p><strong>${escapeHtml(row.serviceName)}</strong><br>${escapeHtml(when)}</p>`,
          theme.siteName,
        ),
      }).then(() => undefined),
    );
  }
  revalidatePath(`/dashboard/sites/${site.id}/bookings`);
}

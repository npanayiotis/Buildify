"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { availableSlots, isDate, normalizeBooking, toHHMM, toMinutes } from "@/lib/booking";
import { ownerEmail } from "@/lib/notify";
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
  if (!planFor(site.plan).booking) return { error: t("Οι κρατήσεις υπάρχουν στα πακέτα Επιχείρηση και E-shop.") };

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
    closures: (input.closures ?? [])
      .filter((c) => isDate(c.from))
      .slice(0, 60)
      .map((c) => ({ from: c.from, to: isDate(c.to) && c.to >= c.from ? c.to : c.from, label: String(c.label ?? "").trim().slice(0, 60) })),
  };
  await db.update(sites).set({ booking: settings }).where(eq(sites.id, site.id));
  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${site.id}/bookings`);
  return { ok: true, settings: normalizeBooking(settings) };
}

export async function setBookingStatus(siteId: string, bookingId: string, status: "confirmed" | "cancelled") {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "operate");
  const [row] = await db
    .update(bookings)
    .set({ status })
    .where(and(eq(bookings.id, bookingId), eq(bookings.siteId, site.id)))
    .returning();
  if (row?.email) {
    const email = row.email;
    const replyTo = (await ownerEmail(site)) ?? undefined;
    const theme = normalizeTheme(site.publishedTheme ?? site.theme);
    const en = theme.language === "en";
    const when = `${row.date} · ${toHHMM(row.start)}`;
    after(() =>
      sendEmail({
        to: email,
        fromName: theme.siteName,
        replyTo,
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

export type ManualBookingInput = {
  serviceId: string;
  date: string;
  time: string;
  people: number;
  name: string;
  phone: string;
  email: string;
  notes: string;
  force: boolean;
};

/** The owner adds a booking taken by phone or in person. It blocks the slot online too. */
export async function addManualBooking(siteId: string, input: ManualBookingInput): Promise<{ error?: string; taken?: boolean; ok?: boolean }> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "operate");
  if (!planFor(site.plan).booking) return { error: t("Οι κρατήσεις υπάρχουν στα πακέτα Επιχείρηση και E-shop.") };
  const settings = normalizeBooking(site.booking);
  const service = settings.services.find((s) => s.id === input.serviceId);
  const name = String(input.name ?? "").trim().slice(0, 100);
  if (!service) return { error: t("Διαλέξτε υπηρεσία.") };
  if (!isDate(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) return { error: t("Διαλέξτε ημερομηνία και ώρα.") };
  if (name.length < 2) return { error: t("Γράψτε το όνομα του πελάτη.") };
  const email = String(input.email ?? "").trim().slice(0, 200);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: t("Το email δεν είναι σωστό.") };
  const start = toMinutes(input.time);

  const result = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`${site.id}:${input.date}`}))`);
    const existing = await tx
      .select({ start: bookings.start, duration: bookings.duration, status: bookings.status })
      .from(bookings)
      .where(and(eq(bookings.siteId, site.id), eq(bookings.date, input.date)));
    // Ignore opening hours and notice for the owner, but warn when the time is already full.
    const relaxed = { ...settings, hours: Object.fromEntries(Array.from({ length: 7 }, (_, d) => [String(d), [["00:00", "23:59"]]])) as typeof settings.hours, leadMinutes: -100000, daysAhead: 3650, closures: [] };
    // Evaluate as if "now" were the start of that day, so only overlapping bookings (capacity) count.
    const free = availableSlots({ ...relaxed, interval: 5 }, existing, input.date, service.id, { date: input.date, minutes: 0 });
    if (!free.includes(start) && !input.force) return "taken" as const;
    await tx.insert(bookings).values({
      siteId: site.id,
      serviceId: service.id,
      serviceName: service.name,
      date: input.date,
      start,
      duration: service.duration,
      people: Math.min(Math.max(1, Math.round(Number(input.people) || 1)), 100),
      name,
      email: email || null,
      phone: String(input.phone ?? "").trim().slice(0, 40) || null,
      notes: String(input.notes ?? "").trim().slice(0, 1000) || null,
      status: "confirmed",
      source: "manual",
      cancelToken: randomBytes(18).toString("base64url"),
    });
    return "ok" as const;
  });
  if (result === "taken") return { taken: true };
  revalidatePath(`/dashboard/sites/${site.id}/bookings`);
  return { ok: true };
}

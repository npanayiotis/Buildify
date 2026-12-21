import type { Booking, BookingSettings } from "@/lib/db/schema";

/** Pure booking logic, shared by the API and the dashboard. All times are wall-clock in the site's timezone. */

export const DEFAULT_BOOKING: BookingSettings = {
  enabled: false,
  timezone: "Europe/Nicosia",
  services: [{ id: "s1", name: "Ραντεβού", duration: 30, price: "" }],
  hours: {
    "0": [],
    "1": [["09:00", "17:00"]],
    "2": [["09:00", "17:00"]],
    "3": [["09:00", "17:00"]],
    "4": [["09:00", "17:00"]],
    "5": [["09:00", "17:00"]],
    "6": [["10:00", "14:00"]],
  },
  interval: 30,
  capacity: 1,
  maxPeople: 1,
  leadMinutes: 60,
  daysAhead: 30,
  autoConfirm: true,
  closures: [],
};

export function normalizeBooking(b: Partial<BookingSettings> | null | undefined): BookingSettings {
  return {
    ...DEFAULT_BOOKING,
    ...b,
    hours: { ...DEFAULT_BOOKING.hours, ...b?.hours },
    services: b?.services?.length ? b.services : DEFAULT_BOOKING.services,
    closures: (b?.closures ?? []).filter((c) => isDate(c.from) && isDate(c.to)),
  };
}

/** True when the date falls in one of the closures (holidays, time off). */
export const isClosed = (settings: BookingSettings, date: string) => (settings.closures ?? []).some((c) => date >= c.from && date <= (c.to < c.from ? c.from : c.to));

/** Closed dates between two dates (inclusive), for the visitor's calendar. */
export function closedDates(settings: BookingSettings, from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < 400; d = addDays(d, 1)) if (isClosed(settings, d)) out.push(d);
  return out;
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};
export const toHHMM = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Today's date and current minute in a timezone. */
export function nowIn(timezone: string, at = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(at)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T12:00:00Z`).getTime());

/** Start times (minutes) still free for a service on a date. */
export function availableSlots(settings: BookingSettings, existing: Pick<Booking, "start" | "duration" | "status">[], date: string, serviceId: string, now = nowIn(settings.timezone)) {
  const service = settings.services.find((s) => s.id === serviceId);
  if (!service || !isDate(date)) return [];
  const lastDay = addDays(now.date, settings.daysAhead);
  if (date < now.date || date > lastDay || isClosed(settings, date)) return [];

  const active = existing.filter((b) => b.status !== "cancelled");
  const earliest = date === now.date ? now.minutes + settings.leadMinutes : date === addDays(now.date, 1) ? now.minutes + settings.leadMinutes - 1440 : -Infinity;
  const slots: number[] = [];
  for (const [from, to] of settings.hours[String(weekday(date))] ?? []) {
    const open = toMinutes(from);
    const close = toMinutes(to);
    for (let start = open; start + service.duration <= close; start += Math.max(5, settings.interval)) {
      if (start < earliest) continue;
      const end = start + service.duration;
      const overlapping = active.filter((b) => b.start < end && b.start + b.duration > start).length;
      if (overlapping < Math.max(1, settings.capacity)) slots.push(start);
    }
  }
  return slots;
}

import { and, eq } from "drizzle-orm";
import { availableSlots, normalizeBooking, toHHMM } from "@/lib/booking";
import { bookings, db } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { cors, preflight, publicSite } from "@/lib/public-api";

export const OPTIONS = preflight;

/** Free start times for a service on a date. */
export async function GET(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const url = new URL(req.url);
  const date = url.searchParams.get("date") ?? "";
  const service = url.searchParams.get("service") ?? "";
  const site = await publicSite(siteId);
  if (!site || !planFor(site.plan).booking || !site.booking) return cors({ slots: [] });
  const settings = normalizeBooking(site.booking);
  if (!settings.enabled) return cors({ slots: [] });
  const existing = await db
    .select({ start: bookings.start, duration: bookings.duration, status: bookings.status })
    .from(bookings)
    .where(and(eq(bookings.siteId, site.id), eq(bookings.date, date)));
  return cors({ slots: availableSlots(settings, existing, date, service).map(toHHMM) });
}

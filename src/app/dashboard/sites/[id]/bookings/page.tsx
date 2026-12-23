import { intlLocale } from "@/lib/i18n";
import { and, asc, eq, gte } from "drizzle-orm";
import { PlanLock } from "@/components/dashboard-bits";
import { Badge, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { normalizeBooking, nowIn, toHHMM, addDays } from "@/lib/booking";
import { bookings, db } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { can, getOwnedSite, getSiteRole, listPages } from "@/lib/sites";
import { BookingActions, BookingSettingsForm, ManualBooking } from "./client";

export async function generateMetadata() {
  return { title: (await getT())("Κρατήσεις") };
}

export default async function BookingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const user = await requireUser();
  const site = await getOwnedSite(user.id, id, "operate");
  const canManage = can((await getSiteRole(user.id, id))!.role, "manage");
  const plan = planFor(site.plan);
  if (!plan.booking) {
    return (
      <PlanLock
        siteId={site.id}
        title={t("Κρατήσεις & ραντεβού")}
        text={t("Οι πελάτες σας κλείνουν ραντεβού ή τραπέζι online, με διαθέσιμες ώρες σε πραγματικό χρόνο και email επιβεβαίωσης. Υπάρχει στα πακέτα Επιχείρηση και E-shop.")}
      />
    );
  }

  const settings = normalizeBooking(site.booking);
  const today = nowIn(settings.timezone).date;
  const [upcoming, pageList] = await Promise.all([
    db
      .select()
      .from(bookings)
      .where(and(eq(bookings.siteId, site.id), gte(bookings.date, addDays(today, -1))))
      .orderBy(asc(bookings.date), asc(bookings.start))
      .limit(300),
    listPages(site.id),
  ]);
  const hasWidget = pageList.some((p) => (p.draft.content ?? []).some((b) => b.type === "BookingWidget"));
  const dayFmt = new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const statusBadge = (s: string) =>
    s === "confirmed" ? <Badge color="green">{t("Επιβεβαιωμένη")}</Badge> : s === "pending" ? <Badge color="yellow">{t("Σε αναμονή")}</Badge> : <Badge color="gray">{t("Ακυρωμένη")}</Badge>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Κρατήσεις")}</h1>
        <p className="mt-1 text-white/60">{t("Ορίστε υπηρεσίες και ωράριο. Οι πελάτες βλέπουν μόνο τις ελεύθερες ώρες.")}</p>
      </div>

      {!hasWidget ? (
        <div className="rounded-xl bg-blue-500/10 p-4 text-sm text-blue-100 ring-1 ring-blue-400/30">
          {t("Για να κλείνουν ραντεβού οι πελάτες, προσθέστε το block «Online κρατήσεις» σε μια σελίδα από τον επεξεργαστή (ή φτιάξτε νέα σελίδα «Κρατήσεις»).")}
        </div>
      ) : null}

      <ManualBooking siteId={site.id} services={settings.services.map((s) => ({ id: s.id, name: s.name }))} />

      <Card className="p-6">
        <h2 className="mb-4 font-display text-lg font-bold">{t("Επόμενες κρατήσεις")}</h2>
        {upcoming.length === 0 ? (
          <p className="text-white/60">{t("Δεν υπάρχουν κρατήσεις ακόμα.")}</p>
        ) : (
          <div className="divide-y divide-white/10">
            {upcoming.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="w-32 shrink-0">
                  <p className="font-semibold">{dayFmt.format(new Date(`${b.date}T12:00:00Z`))}</p>
                  <p className="text-sm text-white/55">
                    {toHHMM(b.start)}–{toHHMM(b.start + b.duration)}
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {b.name} {b.people > 1 ? <span className="text-white/50">· {t("{n} άτομα", { n: b.people })}</span> : null}
                  </p>
                  <p className="truncate text-sm text-white/55">
                    {b.serviceName}
                    {b.email ? <> · <a href={`mailto:${b.email}`} className="hover:underline">{b.email}</a></> : null}
                    {b.phone ? <> · <a href={`tel:${b.phone}`} className="hover:underline">{b.phone}</a></> : null}
                    {b.source === "manual" ? <> · <span className="text-white/40">{t("Από τον ιδιοκτήτη")}</span></> : null}
                  </p>
                  {b.notes ? <p className="mt-0.5 text-sm text-white/70">“{b.notes}”</p> : null}
                </div>
                {statusBadge(b.status)}
                <BookingActions siteId={site.id} bookingId={b.id} status={b.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      {canManage ? <BookingSettingsForm siteId={site.id} initial={settings} /> : null}
    </div>
  );
}

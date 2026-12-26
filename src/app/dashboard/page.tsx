import { intlLocale } from "@/lib/i18n";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarDays, Eye, Handshake, Inbox, Pencil, Plus, ShoppingBag, TrendingDown, TrendingUp } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { ButtonLink, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { nowIn, toHHMM } from "@/lib/booking";
import { getLocale, getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { partnerOf } from "@/lib/partners";
import { subscriptionNotice } from "@/lib/subscription-notices";
import { workspaceSites, workspaceToday } from "@/lib/today";

export async function generateMetadata() {
  return { title: (await getT())("Σήμερα") };
}

/** The workspace's home: what today holds across all of the person's businesses. */
export default async function TodayPage() {
  const user = await requireUser("/dashboard");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [list, partner] = await Promise.all([workspaceSites(user.id), partnerOf(user.id)]);
  const data = await workspaceToday(list);
  const loc = intlLocale(locale);
  const first = user.name?.trim().split(/\s+/)[0];
  const hour = Math.floor(nowIn("Europe/Nicosia").minutes / 60);
  const hello = hour < 12 ? t("Καλημέρα") : t("Καλησπέρα");
  const dateLine = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${data.date}T12:00:00Z`));
  const money = new Intl.NumberFormat(loc, { style: "currency", currency: "EUR" });
  const ago = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
  const since = (d: Date) => {
    const m = Math.round((d.getTime() - data.at) / 60000);
    return Math.abs(m) < 60 ? ago.format(m, "minute") : Math.abs(m) < 1440 ? ago.format(Math.round(m / 60), "hour") : ago.format(Math.round(m / 1440), "day");
  };
  const single = list.length === 1 ? list[0] : null;
  const to = (part: string, siteId?: string) => (siteId ?? single?.id ? `/dashboard/sites/${siteId ?? single!.id}${part}` : "/dashboard/sites");
  const anyBooking = list.some((s) => planFor(s.plan).booking);
  const anyShop = list.some((s) => planFor(s.plan).shop);
  const k = data.kpis;
  const trend = k.visitsPrev7 > 0 ? Math.round(((k.visits7 - k.visitsPrev7) / k.visitsPrev7) * 100) : null;
  const maxDay = Math.max(1, ...data.visitsByDay.map((d) => d.views));
  const notices = list
    .filter((s) => s.role === "owner")
    .map((s) => ({ s, n: subscriptionNotice(s) }))
    .filter((x) => x.n);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-ink first-letter:uppercase">{dateLine}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.035em] sm:text-4xl">{first ? `${hello}, ${first}` : hello}</h1>
          {single && single.role !== "owner" ? (
            <p className="mt-1 text-sm text-slate-ink">
              {t("Ρόλος σας στο {site}: {role}", { site: single.name, role: single.role === "manager" ? t("Διαχειριστής") : t("Προσωπικό") })}
            </p>
          ) : null}
        </div>
        {single ? (
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={single.status === "live" && single.liveUrl ? single.liveUrl : `/preview/${single.id}`} target="_blank" variant="secondary">
              <Eye className="h-4 w-4" aria-hidden /> {t("Δείτε την ιστοσελίδα")}
            </ButtonLink>
            {single.role !== "staff" ? (
              <ButtonLink href={`/editor/${single.id}`}>
                <Pencil className="h-4 w-4" aria-hidden /> {t("Επεξεργασία ιστοσελίδας")}
              </ButtonLink>
            ) : null}
          </div>
        ) : null}
      </header>

      {list.length === 0 ? (
        <Card className="flex flex-col items-start gap-5 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-bold">{t("Στήστε την πρώτη σας επιχείρηση")}</h2>
            <p className="mt-1.5 text-slate-ink">{t("Διαλέξτε τον κλάδο σας, γράψτε όνομα και τηλέφωνο, και η πλατφόρμα στήνει ιστοσελίδα, ραντεβού και ό,τι άλλο χρειάζεστε. Δωρεάν μέχρι να βγείτε online.")}</p>
          </div>
          <ButtonLink href="/dashboard/new" className="shrink-0">
            <Plus className="h-4 w-4" aria-hidden /> {t("Ξεκινήστε")}
          </ButtonLink>
        </Card>
      ) : null}

      {notices.map(({ s, n }) => (
        <Link
          key={s.id}
          href={`/dashboard/sites/${s.id}/settings#plan`}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ring-1 ring-inset ${n!.kind === "ending" ? "bg-[#f6b521]/10 text-amber-200 ring-[#d99a0b]/30" : "bg-[#e5484d]/10 text-red-300 ring-[#e5484d]/25"}`}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1">
            <strong>{s.name}:</strong>{" "}
            {n!.kind === "past_due" ? t("Η πληρωμή απέτυχε: ενημερώστε την κάρτα") : n!.kind === "ending" ? t("Η συνδρομή λήγει σύντομα") : t("Εκτός λειτουργίας: η συνδρομή σταμάτησε")}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      ))}

      {list.length ? (
        <>
          {/* The day in numbers */}
          <section aria-label={t("Η μέρα σε αριθμούς")} className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-hair bg-hair sm:grid-cols-2 lg:grid-cols-4">
            <Kpi href={to("/bookings")} icon={CalendarDays} value={k.bookingsToday} label={t("Ραντεβού σήμερα")} note={k.pending ? t("{n} προς έγκριση", { n: k.pending }) : undefined} />
            <Kpi href={to("/shop")} icon={ShoppingBag} value={k.newOrders} label={t("Νέες παραγγελίες")} />
            <Kpi href={to("/messages")} icon={Inbox} value={k.unread} label={t("Αδιάβαστα μηνύματα")} />
            <div className="bg-snow p-5">
              <p className="text-sm text-slate-ink">{t("Επισκέψεις, 7 μέρες")}</p>
              <p className="tabular mt-1 flex items-baseline gap-2 font-display text-3xl font-bold">
                {k.visits7}
                {trend !== null ? (
                  <span className={`inline-flex items-center gap-0.5 text-sm font-semibold ${trend >= 0 ? "text-sea" : "text-red-300"}`}>
                    {trend >= 0 ? <TrendingUp className="h-3.5 w-3.5" aria-hidden /> : <TrendingDown className="h-3.5 w-3.5" aria-hidden />}
                    {trend > 0 ? "+" : ""}
                    {trend}%
                  </span>
                ) : null}
              </p>
              <div className="mt-3 flex h-9 items-end gap-1" aria-hidden>
                {data.visitsByDay.map((d, i) => (
                  <span key={d.day} className={`flex-1 rounded-sm ${i === data.visitsByDay.length - 1 ? "syr-grad" : "bg-violet-brand/20"}`} style={{ height: `${Math.max(6, (d.views / maxDay) * 100)}%` }} />
                ))}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
            {/* Today's schedule */}
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-hair px-5 py-4">
                <h2 className="font-display text-lg font-bold">{t("Το πρόγραμμα της μέρας")}</h2>
                {anyBooking ? (
                  <Link href={to("/bookings")} className="text-sm font-semibold text-violet-deep hover:underline">
                    {t("Όλα τα ραντεβού")}
                  </Link>
                ) : null}
              </div>
              {data.schedule.length ? (
                <ul className="divide-y divide-hair">
                  {data.schedule.map((b) => (
                    <li key={b.id}>
                      <Link href={`/dashboard/sites/${b.siteId}/bookings`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-paper">
                        <span className="tabular w-12 shrink-0 font-semibold">{toHHMM(b.start)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">
                            {b.name}
                            {b.people > 1 ? <span className="text-slate-ink"> · {t("{n} άτομα", { n: b.people })}</span> : null}
                          </span>
                          <span className="block truncate text-sm text-slate-ink">
                            {b.service}
                            {list.length > 1 ? ` · ${b.siteName}` : ""}
                          </span>
                        </span>
                        {b.status === "pending" ? (
                          <span className="shrink-0 rounded-lg bg-violet-brand px-2.5 py-1 text-xs font-semibold text-snow">{t("Προς έγκριση")}</span>
                        ) : (
                          <span className="shrink-0 text-xs font-semibold text-sea">{t("Επιβεβαιωμένο")}</span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-10 text-center text-slate-ink">
                  {anyBooking ? t("Κανένα ραντεβού για σήμερα.") : t("Τα online ραντεβού περιλαμβάνονται από το πακέτο Επιχείρηση.")}
                </p>
              )}
            </Card>

            {/* Waiting for an answer */}
            <div className="space-y-6">
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-hair px-5 py-4">
                  <h2 className="font-display text-lg font-bold">{t("Νέα μηνύματα")}</h2>
                  <Link href={to("/messages")} className="text-sm font-semibold text-violet-deep hover:underline">
                    {t("Όλα")}
                  </Link>
                </div>
                {data.messages.length ? (
                  <ul className="divide-y divide-hair">
                    {data.messages.map((m) => (
                      <li key={m.id}>
                        <Link href={`/dashboard/sites/${m.siteId}/messages`} className="block px-5 py-3 hover:bg-paper">
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="truncate font-medium">{m.name || t("Χωρίς όνομα")}</span>
                            <span className="shrink-0 text-xs text-slate-ink">{since(m.createdAt)}</span>
                          </span>
                          <span className="mt-0.5 line-clamp-1 text-sm text-slate-ink">{m.message}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-5 py-8 text-center text-slate-ink">{t("Δεν περιμένει κανένα μήνυμα.")}</p>
                )}
              </Card>

              {anyShop ? (
                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between border-b border-hair px-5 py-4">
                    <h2 className="font-display text-lg font-bold">{t("Νέες παραγγελίες")}</h2>
                    <Link href={to("/shop")} className="text-sm font-semibold text-violet-deep hover:underline">
                      {t("Όλες")}
                    </Link>
                  </div>
                  {data.orders.length ? (
                    <ul className="divide-y divide-hair">
                      {data.orders.map((o) => (
                        <li key={o.id}>
                          <Link href={`/dashboard/sites/${o.siteId}/shop`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-paper">
                            <span className="min-w-0">
                              <span className="block truncate font-medium">
                                #{o.number} · {o.customer}
                              </span>
                              <span className="block text-xs text-slate-ink">{since(o.createdAt)}</span>
                            </span>
                            <span className="tabular shrink-0 font-semibold">{money.format(o.total / 100)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-5 py-8 text-center text-slate-ink">{t("Καμία νέα παραγγελία.")}</p>
                  )}
                </Card>
              ) : null}
            </div>
          </div>

          {/* The businesses at a glance */}
          <section aria-labelledby="biz-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="biz-title" className="font-display text-lg font-bold">
                {t("Οι επιχειρήσεις σας")}
              </h2>
              <Link href="/dashboard/sites" className="text-sm font-semibold text-violet-deep hover:underline">
                {t("Όλες")}
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-snow">
              {list.slice(0, 5).map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                  <Link href={`/dashboard/sites/${s.id}`} className="min-w-0 flex-1 font-semibold hover:underline">
                    <span className="truncate">{s.name}</span>
                  </Link>
                  <span className="text-xs font-semibold text-slate-ink">{t(planFor(s.plan).name)}</span>
                  <SiteStatusBadge status={s.status} />
                  <Link href={`/dashboard/sites/${s.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-violet-deep hover:underline">
                    {t("Άνοιγμα")} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}

      {!partner ? (
        <Link href="/dashboard/partner" className="group flex items-center gap-4 rounded-2xl border border-hair bg-snow p-5 transition-colors hover:bg-navy/[0.03]">
          <Handshake className="h-6 w-6 shrink-0 text-violet-brand" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("Ξέρετε κι άλλες επιχειρήσεις που χρειάζονται σελίδα;")}</span>
            <span className="mt-0.5 block text-sm text-slate-ink">{t("Προτείνετε τη Syrvane και κερδίστε 20% από κάθε πληρωμή τους, κάθε μήνα.")}</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-violet-deep transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

function Kpi({ href, icon: Icon, value, label, note }: { href: string; icon: typeof Inbox; value: number; label: string; note?: string }) {
  return (
    <Link href={href} className="group bg-snow p-5 transition-colors hover:bg-navy/[0.03]">
      <span className="flex items-center justify-between text-slate-ink">
        <span className="text-sm">{label}</span>
        <Icon className="h-4 w-4 group-hover:text-violet-brand" aria-hidden />
      </span>
      <span className="tabular mt-1 block font-display text-3xl font-bold">{value}</span>
      {note ? <span className="mt-1 inline-block rounded-full bg-violet-brand/10 px-2 py-0.5 text-xs font-semibold text-violet-deep">{note}</span> : null}
    </Link>
  );
}

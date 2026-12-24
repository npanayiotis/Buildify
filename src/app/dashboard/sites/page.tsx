import Link from "next/link";
import { CalendarDays, ExternalLink, Inbox, LayoutDashboard, Pencil, Plus, ShoppingBag, AlertTriangle } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { ButtonLink, Card, PagePreview } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { subscriptionNotice } from "@/lib/subscription-notices";
import { siteActivity } from "@/lib/activity";
import { workspaceSites } from "@/lib/today";
import { canDiscard } from "@/lib/sites";
import { DiscardSite } from "@/components/discard-site";

export async function generateMetadata() {
  return { title: (await getT())("Οι επιχειρήσεις μου") };
}

export default async function BusinessesPage() {
  const user = await requireUser("/dashboard/sites");
  const t = await getT();
  // Own businesses plus teams the user was invited to as manager or staff.
  const list = await workspaceSites(user.id);
  const roleOf = Object.fromEntries(list.filter((s) => s.role !== "owner").map((s) => [s.id, s.role]));
  const activity = await siteActivity(list.map((s) => s.id));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.035em]">{t("Οι επιχειρήσεις μου")}</h1>
          <p className="mt-1 text-slate-ink">{t("Κάθε επιχείρηση έχει τη δική της ιστοσελίδα, ραντεβού, πωλήσεις και πελάτες.")}</p>
        </div>
        <ButtonLink href="/dashboard/new">
          <Plus className="h-4 w-4" /> {t("Νέα επιχείρηση")}
        </ButtonLink>
      </div>

      {list.length === 0 ? (
        <Card className="mt-8 flex flex-col items-center px-6 py-16 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-brand/10 text-violet-brand">
            <Plus className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-bold">{t("Στήστε την πρώτη σας επιχείρηση")}</h2>
          <p className="mt-2 max-w-sm text-slate-ink">{t("Διαλέξτε τον κλάδο σας και η πλατφόρμα στήνει ιστοσελίδα και εργαλεία. Είναι δωρεάν μέχρι να βγείτε online.")}</p>
          <ButtonLink href="/dashboard/new" className="mt-6">
            {t("Ξεκινήστε")}
          </ButtonLink>
        </Card>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((site) => (
            <Card key={site.id} className="overflow-hidden">
              <Link href={`/dashboard/sites/${site.id}`} tabIndex={-1} aria-hidden>
                <PagePreview src={`/preview/${site.id}`} />
              </Link>
              <div className="border-t border-hair p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-display text-lg font-bold">{site.name}</div>
                    <div className="text-xs font-semibold text-violet-deep">
                      {planFor(site.plan).name}
                      {roleOf[site.id] ? ` · ${roleOf[site.id] === "manager" ? t("Διαχειριστής") : t("Προσωπικό")}` : ""}
                    </div>
                    {site.liveUrl && site.status === "live" ? (
                      <a href={site.liveUrl} target="_blank" rel="noreferrer" className="mt-0.5 flex items-center gap-1 truncate text-sm text-violet-deep hover:underline">
                        {site.liveUrl.replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <div className="mt-0.5 text-sm text-slate-ink">{t("Δεν είναι ακόμα online")}</div>
                    )}
                  </div>
                  <SiteStatusBadge status={site.status} />
                </div>
                {(() => {
                  const n = subscriptionNotice(site);
                  if (!n) return null;
                  const msg = n.kind === "past_due" ? t("Η πληρωμή απέτυχε: ενημερώστε την κάρτα") : n.kind === "ending" ? t("Η συνδρομή λήγει σύντομα") : t("Εκτός λειτουργίας: η συνδρομή σταμάτησε");
                  return (
                    <a href={`/dashboard/sites/${site.id}/settings#plan`} className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ring-1 ${n.kind === "ending" ? "bg-amber-500/10 text-amber-200 ring-amber-400/30" : "bg-red-500/10 text-red-200 ring-red-400/30"}`}>
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden /> {msg}
                    </a>
                  );
                })()}
                <ActivityRow siteId={site.id} a={activity[site.id]} t={t} />
                <div className="mt-5 flex flex-wrap gap-2">
                  <ButtonLink href={`/dashboard/sites/${site.id}`} className="flex-1">
                    <LayoutDashboard className="h-4 w-4" aria-hidden /> {t("Άνοιγμα")}
                  </ButtonLink>
                  {roleOf[site.id] === "staff" ? null : (
                    <ButtonLink href={`/editor/${site.id}`} variant="secondary" aria-label={t("Επεξεργασία ιστοσελίδας")} title={t("Επεξεργασία ιστοσελίδας")}>
                      <Pencil className="h-4 w-4" aria-hidden />
                    </ButtonLink>
                  )}
                  {site.role === "owner" && canDiscard(site) ? <DiscardSite siteId={site.id} compact /> : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ActivityRow({ siteId, a, t }: { siteId: string; a: { messages: number; bookings: number; orders: number }; t: (k: string, v?: Record<string, string | number>) => string }) {
  const items = [
    { n: a.messages, href: `/dashboard/sites/${siteId}/messages`, icon: Inbox, label: t("{n} νέα μηνύματα", { n: a.messages }) },
    { n: a.bookings, href: `/dashboard/sites/${siteId}/bookings`, icon: CalendarDays, label: t("{n} κρατήσεις για επιβεβαίωση", { n: a.bookings }) },
    { n: a.orders, href: `/dashboard/sites/${siteId}/shop`, icon: ShoppingBag, label: t("{n} νέες παραγγελίες", { n: a.orders }) },
  ].filter((i) => i.n > 0);
  if (!items.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="inline-flex items-center gap-1.5 rounded-full bg-violet-brand/10 px-2.5 py-1 text-xs font-semibold text-violet-deep ring-1 ring-inset ring-violet-brand/20 hover:bg-violet-brand/15">
          <i.icon className="h-3.5 w-3.5" aria-hidden /> {i.label}
        </Link>
      ))}
    </div>
  );
}

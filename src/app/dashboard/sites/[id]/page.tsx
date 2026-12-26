import { intlLocale } from "@/lib/i18n";
import Link from "next/link";
import { and, asc, desc, eq, gt, gte, inArray, ne, sql } from "drizzle-orm";
import { AlertTriangle, ArrowRight, BookOpen, CalendarDays, CheckCircle2, Circle, Download, Eye, Inbox, MessageCircle, QrCode, Share2, ShoppingBag, Sparkles, Wallet } from "lucide-react";
import { Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { bookings, db, formSubmissions, orders, pages, siteVisits } from "@/lib/db";
import { toHHMM } from "@/lib/booking";
import { getLocale, getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { can, getOwnedSite, getSiteRole } from "@/lib/sites";
import { normalizeTheme } from "@/lib/theme";
import { env } from "@/lib/env";
import { SharePreview } from "./client";
import { SAMPLE_TEXT, sampleLeftovers } from "@/lib/sample-check";

export async function generateMetadata() {
  return { title: (await getT())("Διαχείριση σελίδας") };
}

function Stat({ icon: Icon, label, value, hint, href, tone }: { icon: typeof Inbox; label: string; value: string; hint?: string; href: string; tone: string }) {
  return (
    <Link href={href} className="group rounded-2xl border border-white/10 bg-white/[0.05] p-5 transition hover:border-white/25 hover:bg-white/[0.08]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-white/65">{label}</span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}>
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em]">{value}</p>
      {hint ? <p className="mt-1 text-xs text-white/50">{hint}</p> : null}
    </Link>
  );
}

function Panel({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: React.ReactNode }) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-violet-deep hover:underline">
          {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      {children}
    </Card>
  );
}

export default async function SiteHome({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ checkout?: string }> }) {
  const { id } = await params;
  const { checkout } = await searchParams;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const lang = intlLocale(locale);
  const money = new Intl.NumberFormat(lang, { style: "currency", currency: "EUR" });
  const dayFmt = new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const ago = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const user = await requireUser(`/dashboard/sites/${id}`);
  const site = await getOwnedSite(user.id, id, "operate");
  const role = (await getSiteRole(user.id, id))!.role;
  const canManage = can(role, "manage");
  const plan = planFor(site.plan);
  const base = `/dashboard/sites/${site.id}`;

  const today = new Date().toISOString().slice(0, 10);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const d30 = new Date();
  d30.setUTCDate(d30.getUTCDate() - 30);
  const since30 = d30.toISOString().slice(0, 10);
  const [[visits]] = await Promise.all([
    db.select({ n: sql<number>`coalesce(sum(${siteVisits.views}),0)::int` }).from(siteVisits).where(and(eq(siteVisits.siteId, site.id), gte(siteVisits.day, since30))),
  ]);
  const [[msgs], latestMsgs, [bk], nextBookings, [od], latestOrders, [edited]] = await Promise.all([
    db.select({ unread: sql<number>`count(*) filter (where ${formSubmissions.read} = false)::int`, total: sql<number>`count(*)::int` }).from(formSubmissions).where(eq(formSubmissions.siteId, site.id)),
    db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)).orderBy(desc(formSubmissions.createdAt)).limit(3),
    db
      .select({
        today: sql<number>`count(*) filter (where ${bookings.date} = ${today} and ${bookings.status} <> 'cancelled')::int`,
        pending: sql<number>`count(*) filter (where ${bookings.status} = 'pending')::int`,
        upcoming: sql<number>`count(*) filter (where ${bookings.status} <> 'cancelled')::int`,
      })
      .from(bookings)
      .where(and(eq(bookings.siteId, site.id), gte(bookings.date, today))),
    db
      .select()
      .from(bookings)
      .where(and(eq(bookings.siteId, site.id), gte(bookings.date, today), ne(bookings.status, "cancelled")))
      .orderBy(asc(bookings.date), asc(bookings.start))
      .limit(5),
    db
      .select({
        open: sql<number>`count(*) filter (where ${orders.status} in ('new','paid'))::int`,
        month: sql<number>`coalesce(sum(${orders.total} - ${orders.refunded}) filter (where ${orders.status} in ('paid','shipped','completed','refunded','new') and ${orders.createdAt} >= ${monthStart}), 0)::int`,
        monthCount: sql<number>`count(*) filter (where ${orders.status} <> 'pending_payment' and ${orders.status} <> 'cancelled' and ${orders.createdAt} >= ${monthStart})::int`,
      })
      .from(orders)
      .where(eq(orders.siteId, site.id)),
    db
      .select()
      .from(orders)
      .where(and(eq(orders.siteId, site.id), inArray(orders.status, ["new", "paid", "shipped", "completed", "refunded", "cancelled"])))
      .orderBy(desc(orders.createdAt))
      .limit(5),
    db.select({ n: sql<number>`count(*)::int` }).from(pages).where(and(eq(pages.siteId, site.id), gt(pages.updatedAt, new Date(site.createdAt.getTime() + 120_000)))),
  ]);

  // First steps, until the site is online with the owner's own content.
  const theme = normalizeTheme(site.theme);
  const steps = [
    { done: true, label: t("Διαλέξατε template"), href: base },
    { done: edited.n > 0, label: t("Βάλτε τα δικά σας κείμενα και φωτογραφίες"), href: `/editor/${site.id}` },
    { done: Boolean(theme.footer.phone && theme.footer.address), label: t("Συμπληρώστε τηλέφωνο και διεύθυνση"), href: `/editor/${site.id}` },
    { done: site.status === "live", label: t("Διαλέξτε πακέτο και δημοσιεύστε"), href: `${base}/settings#plan` },
    { done: Boolean(site.customDomain), label: t("Συνδέστε το δικό σας domain (προαιρετικό)"), href: `${base}/settings` },
  ];
  const showSteps = canManage && steps.slice(0, 4).some((s) => !s.done);
  // Sample reviews, team names or numbers from the template, which would be false claims on a real site.
  const leftovers = canManage
    ? sampleLeftovers(site.templateId, await db.select({ path: pages.path, title: pages.title, draft: pages.draft }).from(pages).where(eq(pages.siteId, site.id)))
    : [];
  const doneCount = steps.filter((s) => s.done).length;
  const statusLabel: Record<string, string> = {
    new: t("Νέα"),
    paid: t("Πληρώθηκε"),
    shipped: t("Στάλθηκε"),
    completed: t("Ολοκληρώθηκε"),
    refunded: t("Επιστροφή χρημάτων"),
    cancelled: t("Ακυρώθηκε"),
  };

  return (
    <div className="space-y-6">
      {checkout === "success" ? (
        <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
          {t("Η πληρωμή ολοκληρώθηκε! Η σελίδα σας δημοσιεύεται αυτόματα. Ανανεώστε τη σελίδα σε λίγα δευτερόλεπτα.")}
        </div>
      ) : null}

      {showSteps ? (
        <Card className="p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Sparkles className="h-5 w-5 text-amber-300" aria-hidden /> {t("Τα πρώτα βήματα")}
            </h2>
            <span className="text-sm text-white/60">{t("{n} από {total} έτοιμα", { n: doneCount, total: steps.length })}</span>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-white/10" aria-hidden>
            <div className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
          </div>
          <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {steps.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm ring-1 transition ${s.done ? "text-white/55 ring-white/5" : "font-semibold ring-white/15 hover:bg-white/[0.06]"}`}>
                  {s.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden /> : <Circle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden />}
                  <span>{s.label}</span>
                  <span className="sr-only">{s.done ? t("(έγινε)") : ""}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href={`/help/templates/${site.templateId}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-violet-brand hover:underline">
            <BookOpen className="h-4 w-4" aria-hidden /> {t("Οδηγός του template")}
          </Link>
        </Card>
      ) : null}

      {leftovers.length ? (
        <Card className="border-amber-400/30 p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <AlertTriangle className="h-5 w-5 text-amber-300" aria-hidden /> {t("Δείγματα του template που μένουν στη σελίδα σας")}
          </h2>
          <p className="mt-1 text-sm text-white/60">{t("Οι επισκέπτες θα τα διαβάσουν σαν αληθινά. Αλλάξτε τα με τα δικά σας ή σβήστε τις ενότητες.")}</p>
          <ul className="mt-4 space-y-2">
            {leftovers.map((l) => (
              <li key={l.kind + l.path}>
                <Link href={`/editor/${site.id}?page=${encodeURIComponent(l.path)}`} className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm ring-1 ring-white/15 hover:bg-white/[0.06]">
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
                  <span>
                    <span className="font-semibold">{t(l.pageTitle)}</span> · {t(SAMPLE_TEXT[l.kind])}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {site.status !== "live" && can(role, "manage") ? (
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold">{t("Δείξτε τη σελίδα πριν βγει online")}</h2>
          <p className="mb-4 mt-1 text-sm text-white/60">
            {t("Ένας ιδιωτικός σύνδεσμος για να τη δει ο συνεταίρος, η οικογένεια ή ένας φίλος από το κινητό τους. Δεν εμφανίζεται στο Google και τον σβήνετε όποτε θέλετε.")}
          </p>
          <SharePreview siteId={site.id} siteName={site.name} initialUrl={site.previewToken ? `${env.appUrl}/share/${site.previewToken}` : null} />
        </Card>
      ) : null}

      {site.status === "live" && site.liveUrl ? (
        <Card id="qr" className="scroll-mt-24 p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/sites/${site.id}/qr`} alt={t("QR code της σελίδας σας")} width={132} height={132} className="h-[132px] w-[132px] shrink-0 rounded-xl bg-white p-1.5" />
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <QrCode className="h-5 w-5 text-violet-deep" aria-hidden /> {t("Φέρτε πελάτες στη σελίδα σας")}
              </h2>
              <p className="mt-1 text-sm text-white/65">
                {t("Τυπώστε το QR code στη βιτρίνα, στο ταμείο, στα τραπέζια ή στις κάρτες σας: με το κινητό ανοίγει αμέσως η σελίδα σας. Και στείλτε το link σε πελάτες και φίλους.")}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                <a href={`/api/sites/${site.id}/qr?format=png&download=1`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 ring-1 ring-white/15 hover:bg-white/[0.06]">
                  <Download className="h-4 w-4" aria-hidden /> {t("QR code (PNG)")}
                </a>
                <a href={`/api/sites/${site.id}/qr?download=1`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 ring-1 ring-white/15 hover:bg-white/[0.06]">
                  <Download className="h-4 w-4" aria-hidden /> {t("QR code για τυπογραφείο (SVG)")}
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(t("Δείτε τη νέα μας ιστοσελίδα: {url}", { url: site.liveUrl }))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 ring-1 ring-white/15 hover:bg-white/[0.06]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden /> {t("Μοιραστείτε στο WhatsApp")}
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(site.liveUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 ring-1 ring-white/15 hover:bg-white/[0.06]"
                >
                  <Share2 className="h-4 w-4" aria-hidden /> {t("Μοιραστείτε στο Facebook")}
                </a>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      <section aria-label={t("Με μια ματιά")} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {site.status === "live" ? (
          <Stat icon={Eye} label={t("Επισκέψεις (30 μέρες)")} value={String(visits.n)} hint={t("Σελίδες που άνοιξαν οι επισκέπτες")} href={base} tone="bg-sky-500/15 text-sky-200" />
        ) : null}
        <Stat icon={Inbox} label={t("Νέα μηνύματα")} value={String(msgs.unread)} hint={t("{n} συνολικά", { n: msgs.total })} href={`${base}/messages`} tone="bg-purple-500/15 text-violet-deep" />
        {plan.booking ? (
          <>
            <Stat icon={CalendarDays} label={t("Κρατήσεις σήμερα")} value={String(bk.today)} hint={t("{n} επόμενες", { n: bk.upcoming })} href={`${base}/bookings`} tone="bg-blue-500/15 text-blue-200" />
            <Stat icon={CalendarDays} label={t("Περιμένουν επιβεβαίωση")} value={String(bk.pending)} hint={t("Αιτήματα κράτησης")} href={`${base}/bookings`} tone="bg-amber-400/15 text-amber-200" />
          </>
        ) : null}
        {plan.shop ? (
          <>
            <Stat icon={ShoppingBag} label={t("Παραγγελίες προς εκτέλεση")} value={String(od.open)} hint={t("Νέες ή πληρωμένες")} href={`${base}/shop`} tone="bg-pink-500/15 text-pink-200" />
            <Stat icon={Wallet} label={t("Πωλήσεις αυτού του μήνα")} value={money.format(od.month / 100)} hint={t("{n} παραγγελίες", { n: od.monthCount })} href={`${base}/shop`} tone="bg-emerald-500/15 text-emerald-200" />
          </>
        ) : null}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {plan.booking ? (
          <Panel title={t("Επόμενες κρατήσεις")} href={`${base}/bookings`} linkLabel={t("Όλες")}>
            {nextBookings.length ? (
              <ul className="divide-y divide-white/10 text-sm">
                {nextBookings.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{b.name}</div>
                      <div className="truncate text-white/60">
                        {b.serviceName}
                        {b.people > 1 ? ` · ${t("{n} άτομα", { n: b.people })}` : ""}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-semibold">{b.date === today ? t("Σήμερα") : dayFmt.format(new Date(`${b.date}T12:00:00Z`))}</div>
                      <div className="text-white/60">
                        {toHHMM(b.start)}
                        {b.status === "pending" ? <span className="ml-2 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">{t("Αναμονή")}</span> : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-white/60">{t("Καμία κράτηση στο πρόγραμμα. Όταν κάποιος κλείσει ραντεβού από τη σελίδα σας, θα το δείτε εδώ.")}</p>
            )}
          </Panel>
        ) : null}

        {plan.shop ? (
          <Panel title={t("Τελευταίες παραγγελίες")} href={`${base}/shop`} linkLabel={t("Όλες")}>
            {latestOrders.length ? (
              <ul className="divide-y divide-white/10 text-sm">
                {latestOrders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="truncate font-semibold">
                        #{o.number} · {o.customer.name}
                      </div>
                      <div className="text-white/60">{ago.format(o.createdAt)}</div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-semibold">{money.format(o.total / 100)}</div>
                      <div className={o.status === "new" || o.status === "paid" ? "font-semibold text-pink-200" : "text-white/60"}>{statusLabel[o.status] ?? o.status}</div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-white/60">{t("Δεν υπάρχουν παραγγελίες ακόμα. Προσθέστε προϊόντα στο E-shop για να ξεκινήσετε.")}</p>
            )}
          </Panel>
        ) : null}

        <Panel title={t("Τελευταία μηνύματα")} href={`${base}/messages`} linkLabel={t("Όλα")}>
          {latestMsgs.length ? (
            <ul className="divide-y divide-white/10 text-sm">
              {latestMsgs.map((m) => (
                <li key={m.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 font-semibold">
                      {!m.read ? <span className="h-2 w-2 shrink-0 rounded-full bg-purple-400" aria-label={t("Νέο")} /> : null}
                      <span className="truncate">{m.name || t("Χωρίς όνομα")}</span>
                    </span>
                    <span className="shrink-0 text-xs text-white/50">{ago.format(m.createdAt)}</span>
                  </div>
                  {m.message ? <p className="mt-1 line-clamp-2 text-white/70">{m.message}</p> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/60">{t("Δεν υπάρχουν μηνύματα ακόμα. Όταν κάποιος συμπληρώσει τη φόρμα επικοινωνίας, θα εμφανιστεί εδώ.")}</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

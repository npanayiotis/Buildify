import { requireAdmin } from "@/lib/platform";
import Link from "next/link";
import { desc, eq, gte, sql } from "drizzle-orm";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui";
import { and, inArray } from "drizzle-orm";
import { db, leads, orders, payments, sites, supportTickets, users } from "@/lib/db";
import { pendingItems } from "@/lib/admin";
import { PLANS, planFor, type PlanId } from "@/lib/plans";
import { getTemplate } from "@/templates";
import { ColumnChart } from "./charts";

type Point = { label: string; value: number };
const weekFmt = new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "numeric" });
const monthFmt = new Intl.DateTimeFormat("el-GR", { month: "short" });

/** Counts or sums per week (last 12) or month (last 12), with empty periods as zero. */
async function series(unit: "week" | "month", table: "users" | "sites" | "payments"): Promise<Point[]> {
  const value = table === "payments" ? sql`coalesce(sum(t.amount) filter (where t.status = 'paid'), 0)::int` : sql`count(t.*)::int`;
  const from = table === "users" ? sql`users` : table === "sites" ? sql`sites` : sql`payments`;
  const step = unit === "week" ? sql`interval '1 week'` : sql`interval '1 month'`;
  const u = sql.raw(`'${unit}'`);
  const rows = await db.execute<{ p: string; v: number }>(sql`
    select g.p::text as p, ${value} as v
    from generate_series(date_trunc(${u}, now()) - 11 * ${step}, date_trunc(${u}, now()), ${step}) as g(p)
    left join ${from} t on date_trunc(${u}, t.created_at) = g.p
    group by g.p order by g.p`);
  const list = (Array.isArray(rows) ? rows : (rows as { rows: { p: string; v: number }[] }).rows) as { p: string; v: number }[];
  return list.map((r) => ({ label: (unit === "week" ? weekFmt : monthFmt).format(new Date(r.p)), value: Number(r.v) }));
}

const eur = (cents: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(cents / 100);
/** Monthly value of one site's subscription (yearly plans count as a twelfth). */
const monthlyValue = (s: { plan: string; interval: string }) => (s.interval === "year" ? Math.round(planFor(s.plan).yearly / 12) : planFor(s.plan).monthly);

export default async function AdminHome() {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  // Server component: rendered once per request, so reading the clock here is fine.
  // eslint-disable-next-line react-hooks/purity
  const monthAgo = new Date(Date.now() - 30 * 86_400_000);
  const [[u], [u30], siteRows, [open], [orderStats], recent] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(users),
    db.select({ n: sql<number>`count(*)::int` }).from(users).where(gte(users.createdAt, monthAgo)),
    db.select({ status: sites.status, plan: sites.plan, sub: sites.subscriptionStatus, interval: sites.billingInterval }).from(sites),
    db.select({ n: sql<number>`count(*)::int` }).from(supportTickets).where(eq(supportTickets.status, "open")),
    db
      .select({
        n: sql<number>`count(*)::int`,
        total: sql<number>`coalesce(sum(${orders.total}),0)::int`,
        fees: sql<number>`coalesce(sum(${orders.platformFee} * (${orders.total} - ${orders.refunded}) / nullif(${orders.total},0)),0)::int`,
      })
      .from(orders)
      .where(and(gte(orders.createdAt, monthAgo), inArray(orders.status, ["paid", "shipped", "completed", "refunded"]))),
    db.select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt)).limit(8),
  ]);
  const [newLeads] = await db.select({ n: sql<number>`count(*)::int` }).from(leads).where(eq(leads.status, "new"));
  const [signups, newSites, revenue, pending, [paid30], byTemplate, [funnel]] = await Promise.all([
    series("week", "users"),
    series("week", "sites"),
    series("month", "payments"),
    pendingItems(),
    db
      .select({ n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(${payments.amount}),0)::int` })
      .from(payments)
      .where(and(eq(payments.status, "paid"), gte(payments.createdAt, monthAgo))),
    db.select({ id: sites.templateId, n: sql<number>`count(*)::int` }).from(sites).groupBy(sites.templateId).orderBy(desc(sql`count(*)`)).limit(6),
    db
      .select({
        users: sql<number>`count(*)::int`,
        withSite: sql<number>`count(*) filter (where exists (select 1 from ${sites} s where s.user_id = "users"."id"))::int`,
        live: sql<number>`count(*) filter (where exists (select 1 from ${sites} s where s.user_id = "users"."id" and s.status = 'live'))::int`,
        paying: sql<number>`count(*) filter (where exists (select 1 from ${sites} s where s.user_id = "users"."id" and s.subscription_status in ('active','trialing')))::int`,
      })
      .from(users),
  ]);
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");
  const steps = [
    { label: "Λογαριασμοί", n: funnel.users },
    { label: "Έφτιαξαν site", n: funnel.withSite },
    { label: "Έχουν site online", n: funnel.live },
    { label: "Πληρώνουν", n: funnel.paying },
  ];
  const paying = siteRows.filter((s) => s.sub === "active" || s.sub === "trialing");
  const mrr = paying.reduce((a, s) => a + monthlyValue(s), 0);
  const live = siteRows.filter((s) => s.status === "live").length;
  const byPlan = (Object.keys(PLANS) as PlanId[]).map((p) => {
    const mine = paying.filter((s) => s.plan === p);
    return { p, all: siteRows.filter((s) => s.plan === p).length, paying: mine.length, yearly: mine.filter((s) => s.interval === "year").length, revenue: mine.reduce((a, s) => a + monthlyValue(s), 0) };
  });
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium" });

  const stats = [
    { label: "Μηνιαία έσοδα (MRR)", value: eur(mrr), hint: `${paying.length} ενεργές συνδρομές` },
    { label: "Χρήστες", value: String(u.n), hint: `+${u30.n} τις τελευταίες 30 μέρες` },
    { label: "Sites", value: String(siteRows.length), hint: `${live} online` },
    { label: "Πληρωμές συνδρομών (30 μέρες)", value: eur(paid30.total), hint: `${paid30.n} πληρωμές`, href: "/admin/payments" },
    { label: "Ανοιχτά αιτήματα", value: String(open.n), hint: "υποστήριξης", href: "/admin/support" },
    { label: "Προμήθεια e-shop (30 μέρες)", value: eur(orderStats.fees), hint: `${orderStats.n} πληρωμένες παραγγελίες, ${eur(orderStats.total)} τζίρος` },
    { label: "Αιτήματα για εκπρόσωπο", value: String(newLeads.n), hint: "νέα, περιμένουν επικοινωνία", href: "/admin/leads" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Επισκόπηση</h1>
      {pending.total ? (
        <Link href="/admin/pending" className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-4 text-amber-100 hover:bg-amber-300/15">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" aria-hidden />
          <span className="font-semibold">{pending.total} εκκρεμότητες θέλουν την προσοχή σας</span>
          <span className="text-sm text-amber-100/80">
            {[
              pending.overdue.length && `${pending.overdue.length} καθυστερημένες συνδρομές`,
              pending.failedPayments.length && `${pending.failedPayments.length} αποτυχημένες πληρωμές`,
              pending.ending.length && `${pending.ending.length} sites κλείνουν σύντομα`,
              pending.failedPublish.length && `${pending.failedPublish.length} σφάλματα δημοσίευσης`,
              pending.tickets.length && `${pending.tickets.length} αιτήματα υποστήριξης`,
              pending.newLeads.length && `${pending.newLeads.length} νέα αιτήματα πελατών`,
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
          <span className="ml-auto text-sm font-semibold underline underline-offset-4">Άνοιγμα</span>
        </Link>
      ) : (
        <p className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-100">Καμία εκκρεμότητα. Όλα είναι εντάξει.</p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const inner = (
            <Card className="h-full p-5">
              <p className="text-sm text-white/60">{s.label}</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em]">{s.value}</p>
              <p className="mt-1 text-xs text-white/45">{s.hint}</p>
            </Card>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-amber-300">
              {inner}
            </Link>
          ) : (
            <div key={s.label}>{inner}</div>
          );
        })}
      </div>

      <section aria-labelledby="analytics-title" className="space-y-4">
        <h2 id="analytics-title" className="font-display text-xl font-bold">Στατιστικά</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="p-5">
            <ColumnChart title="Νέοι χρήστες ανά εβδομάδα" data={signups} />
          </Card>
          <Card className="p-5">
            <ColumnChart title="Νέα sites ανά εβδομάδα" data={newSites} />
          </Card>
          <Card className="p-5">
            <ColumnChart title="Έσοδα συνδρομών ανά μήνα" data={revenue} format={eur} />
          </Card>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-6">
            <h3 className="mb-4 font-display text-base font-bold">Από την εγγραφή στην πληρωμή</h3>
            <ol className="space-y-3">
              {steps.map((st, i) => (
                <li key={st.label}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{st.label}</span>
                    <span>
                      <b className="font-display text-base">{st.n}</b>
                      {i ? <span className="text-white/55"> · {pct(st.n, steps[i - 1].n)} του προηγούμενου</span> : null}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-white/10">
                    <div className="h-2 rounded-full bg-[#a78bfa]" style={{ width: `${steps[0].n ? Math.max(2, (st.n / steps[0].n) * 100) : 0}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="p-6">
            <h3 className="mb-4 font-display text-base font-bold">Τα πιο δημοφιλή templates</h3>
            {byTemplate.length ? (
              <ol className="space-y-3">
                {byTemplate.map((tp) => (
                  <li key={tp.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span>{getTemplate(tp.id)?.name ?? tp.id}</span>
                      <b className="font-display text-base">{tp.n}</b>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-white/10">
                      <div className="h-2 rounded-full bg-[#a78bfa]" style={{ width: `${(tp.n / byTemplate[0].n) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-white/60">Δεν υπάρχουν ακόμα sites.</p>
            )}
          </Card>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Sites ανά πακέτο</h2>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="text-left text-white/50">
              <tr>
                <th scope="col" className="pb-2 font-medium">Πακέτο</th>
                <th scope="col" className="pb-2 text-right font-medium">Sites</th>
                <th scope="col" className="pb-2 text-right font-medium">Πληρώνουν</th>
                <th scope="col" className="pb-2 text-right font-medium">Έσοδα / μήνα</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {byPlan.map((r) => (
                <tr key={r.p}>
                  <td className="py-2.5 font-semibold">{PLANS[r.p].name} · {eur(PLANS[r.p].monthly)}</td>
                  <td className="py-2.5 text-right">{r.all}</td>
                  <td className="py-2.5 text-right">
                    {r.paying}
                    {r.yearly ? <span className="text-white/45"> ({r.yearly} ετήσια)</span> : null}
                  </td>
                  <td className="py-2.5 text-right">{eur(r.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Νέοι χρήστες</h2>
          <ul className="divide-y divide-white/10 text-sm">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 truncate">
                  <span className="font-semibold">{r.name || "—"}</span> <span className="text-white/55">{r.email}</span>
                </span>
                <span className="shrink-0 text-white/45">{fmt.format(r.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

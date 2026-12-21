import Link from "next/link";
import { desc, eq, gte, sql } from "drizzle-orm";
import { Card } from "@/components/ui";
import { and, inArray } from "drizzle-orm";
import { db, leads, orders, sites, supportTickets, users } from "@/lib/db";
import { PLANS, planFor, type PlanId } from "@/lib/plans";

const eur = (cents: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(cents / 100);
/** Monthly value of one site's subscription (yearly plans count as a twelfth). */
const monthlyValue = (s: { plan: string; interval: string }) => (s.interval === "year" ? Math.round(planFor(s.plan).yearly / 12) : planFor(s.plan).monthly);

export default async function AdminHome() {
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
    { label: "Ανοιχτά αιτήματα", value: String(open.n), hint: "υποστήριξης", href: "/admin/support" },
    { label: "Προμήθεια e-shop (30 μέρες)", value: eur(orderStats.fees), hint: `${orderStats.n} πληρωμένες παραγγελίες, ${eur(orderStats.total)} τζίρος` },
    { label: "Αιτήματα για εκπρόσωπο", value: String(newLeads.n), hint: "νέα, περιμένουν επικοινωνία", href: "/admin/leads" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Επισκόπηση</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => {
          const inner = (
            <Card className="h-full p-5">
              <p className="text-sm text-white/60">{s.label}</p>
              <p className="mt-2 font-display text-3xl font-extrabold">{s.value}</p>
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Sites ανά πακέτο</h2>
          <table className="w-full text-sm">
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
          </table>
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

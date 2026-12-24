import { requireAdmin } from "@/lib/platform";
import Link from "next/link";
import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { ExternalLink } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { db, orders, payments, sites, users } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { ImportPayments } from "./import";

export const metadata = { title: "Πληρωμές" };

const eur = (cents: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" }).format(cents / 100);
const orderStatus: Record<string, string> = { paid: "Πληρώθηκε", shipped: "Στάλθηκε", completed: "Ολοκληρώθηκε", refunded: "Επιστροφή", new: "Νέα", pending_payment: "Αναμένει πληρωμή", cancelled: "Ακυρώθηκε" };

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ view?: string; status?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const { view = "subscriptions", status = "" } = await searchParams;
  // eslint-disable-next-line react-hooks/purity
  const monthAgo = new Date(Date.now() - 30 * 86_400_000);
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short" });

  const [[sub30], [failed30], [shop30]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(${payments.amount}),0)::int` }).from(payments).where(and(eq(payments.status, "paid"), gte(payments.createdAt, monthAgo))),
    db.select({ n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(${payments.amount}),0)::int` }).from(payments).where(and(eq(payments.status, "failed"), gte(payments.createdAt, monthAgo))),
    db
      .select({
        n: sql<number>`count(*)::int`,
        total: sql<number>`coalesce(sum(${orders.total}),0)::int`,
        fees: sql<number>`coalesce(sum(${orders.platformFee} * (${orders.total} - ${orders.refunded}) / nullif(${orders.total},0)),0)::int`,
      })
      .from(orders)
      .where(and(gte(orders.createdAt, monthAgo), eq(orders.payment, "card"), inArray(orders.status, ["paid", "shipped", "completed", "refunded"]))),
  ]);

  const tabs = [
    { id: "subscriptions", label: "Συνδρομές" },
    { id: "shop", label: "Παραγγελίες e-shop (κάρτα)" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Πληρωμές</h1>
        <ImportPayments />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-white/60">Συνδρομές, 30 μέρες</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em]">{eur(sub30.total)}</p>
          <p className="mt-1 text-xs text-white/50">{sub30.n} πληρωμές</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-white/60">Αποτυχημένες, 30 μέρες</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em]">{failed30.n}</p>
          <p className="mt-1 text-xs text-white/50">{eur(failed30.total)} δεν εισπράχθηκαν</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-white/60">Προμήθεια e-shop, 30 μέρες</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em]">{eur(shop30.fees)}</p>
          <p className="mt-1 text-xs text-white/50">
            {shop30.n} παραγγελίες με κάρτα, {eur(shop30.total)} τζίρος
          </p>
        </Card>
      </div>

      <nav aria-label="Είδος πληρωμών" className="flex gap-2">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/admin/payments?view=${t.id}`}
            aria-current={view === t.id ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${view === t.id ? "bg-navy text-snow ring-white" : "text-white/75 ring-white/15 hover:bg-white/10"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {view === "shop" ? <ShopOrders fmt={fmt} /> : <Subscriptions fmt={fmt} status={status} />}
    </div>
  );
}

async function Subscriptions({ fmt, status }: { fmt: Intl.DateTimeFormat; status: string }) {
  const rows = await db
    .select({ p: payments, siteName: sites.name, ownerName: users.name })
    .from(payments)
    .leftJoin(sites, eq(sites.id, payments.siteId))
    .leftJoin(users, eq(users.id, payments.userId))
    .where(status === "failed" || status === "paid" ? eq(payments.status, status) : undefined)
    .orderBy(desc(payments.createdAt))
    .limit(500);
  return (
    <Card className="overflow-x-auto">
      <div className="flex flex-wrap gap-2 border-b border-white/10 px-5 py-3 text-sm">
        {[
          ["", "Όλες"],
          ["paid", "Πληρωμένες"],
          ["failed", "Αποτυχημένες"],
        ].map(([v, l]) => (
          <Link key={v} href={`/admin/payments?view=subscriptions${v ? `&status=${v}` : ""}`} aria-current={status === v ? "page" : undefined} className={`rounded-lg px-3 py-1.5 font-medium ${status === v ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10"}`}>
            {l}
          </Link>
        ))}
      </div>
      {rows.length ? (
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-white/10 text-left text-white/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Ημερομηνία</th>
              <th scope="col" className="px-5 py-3 font-medium">Πελάτης</th>
              <th scope="col" className="px-5 py-3 font-medium">Site</th>
              <th scope="col" className="px-5 py-3 font-medium">Πακέτο</th>
              <th scope="col" className="px-5 py-3 font-medium">Κατάσταση</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Ποσό</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map(({ p, siteName, ownerName }) => (
              <tr key={p.id}>
                <td className="px-5 py-3 text-white/70">{fmt.format(p.createdAt)}</td>
                <td className="px-5 py-3">
                  <div className="font-semibold">{ownerName || "—"}</div>
                  {p.email ? <a href={`mailto:${p.email}`} className="text-white/55 hover:underline">{p.email}</a> : null}
                </td>
                <td className="px-5 py-3 text-white/80">{siteName ?? "—"}</td>
                <td className="px-5 py-3 text-white/80">
                  {p.plan ? planFor(p.plan).name : "—"}
                  {p.interval === "year" ? <span className="text-white/50"> · ετήσια</span> : null}
                </td>
                <td className="px-5 py-3">{p.status === "paid" ? <Badge color="green">Πληρώθηκε</Badge> : <Badge color="red">Απέτυχε</Badge>}</td>
                <td className="px-5 py-3 text-right font-semibold">
                  {p.invoiceUrl ? (
                    <a href={p.invoiceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                      {new Intl.NumberFormat("el-GR", { style: "currency", currency: p.currency }).format(p.amount / 100)} <ExternalLink className="h-3 w-3" aria-label="Τιμολόγιο στο Stripe" />
                    </a>
                  ) : (
                    new Intl.NumberFormat("el-GR", { style: "currency", currency: p.currency }).format(p.amount / 100)
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="px-5 py-10 text-center text-sm text-white/65">
          Δεν υπάρχουν πληρωμές ακόμα. Καταγράφονται αυτόματα από το Stripe μόλις κάποιος πληρώσει συνδρομή. Για παλιότερες πληρωμές πατήστε «Φόρτωση από Stripe».
        </p>
      )}
    </Card>
  );
}

async function ShopOrders({ fmt }: { fmt: Intl.DateTimeFormat }) {
  const rows = await db
    .select({ o: orders, siteName: sites.name })
    .from(orders)
    .innerJoin(sites, eq(sites.id, orders.siteId))
    .where(eq(orders.payment, "card"))
    .orderBy(desc(orders.createdAt))
    .limit(500);
  return (
    <Card className="overflow-x-auto">
      {rows.length ? (
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-white/10 text-left text-white/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Ημερομηνία</th>
              <th scope="col" className="px-5 py-3 font-medium">E-shop</th>
              <th scope="col" className="px-5 py-3 font-medium">Παραγγελία</th>
              <th scope="col" className="px-5 py-3 font-medium">Κατάσταση</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Σύνολο</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Προμήθεια</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map(({ o, siteName }) => (
              <tr key={o.id}>
                <td className="px-5 py-3 text-white/70">{fmt.format(o.createdAt)}</td>
                <td className="px-5 py-3 font-semibold">{siteName}</td>
                <td className="px-5 py-3 text-white/80">#{o.number}</td>
                <td className="px-5 py-3 text-white/80">{orderStatus[o.status] ?? o.status}</td>
                <td className="px-5 py-3 text-right">{eur(o.total)}</td>
                <td className="px-5 py-3 text-right font-semibold">{eur(o.total ? Math.round((o.platformFee * (o.total - o.refunded)) / o.total) : 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="px-5 py-10 text-center text-sm text-white/65">Δεν υπάρχουν ακόμα παραγγελίες με κάρτα στα e-shop.</p>
      )}
    </Card>
  );
}

import { requireAdmin } from "@/lib/platform";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { Badge, Card } from "@/components/ui";
import { db, supportTickets, users } from "@/lib/db";

export default async function AdminSupport({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const { status = "open" } = await searchParams;
  const filter = ["open", "answered", "closed"].includes(status) ? (status as "open" | "answered" | "closed") : null;
  const rows = await db
    .select({ t: supportTickets, email: users.email })
    .from(supportTickets)
    .innerJoin(users, eq(users.id, supportTickets.userId))
    .where(filter ? eq(supportTickets.status, filter) : undefined)
    .orderBy(desc(supportTickets.updatedAt))
    .limit(300);
  const counts = await db.select({ s: supportTickets.status, n: sql<number>`count(*)::int` }).from(supportTickets).groupBy(supportTickets.status);
  const n = (s: string) => counts.find((c) => c.s === s)?.n ?? 0;
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short" });
  const tabs = [
    { s: "open", label: `Ανοιχτά (${n("open")})` },
    { s: "answered", label: `Απαντήθηκαν (${n("answered")})` },
    { s: "closed", label: `Έκλεισαν (${n("closed")})` },
    { s: "all", label: "Όλα" },
  ];
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Αιτήματα υποστήριξης</h1>
      <nav aria-label="Φίλτρο" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.s}
            href={`/admin/support?status=${t.s}`}
            aria-current={(filter ?? "all") === t.s ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 ${(filter ?? "all") === t.s ? "bg-navy text-snow ring-navy" : "bg-white/5 text-white/75 ring-white/15 hover:bg-white/10"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="text-white/60">Δεν υπάρχουν αιτήματα εδώ.</p>
      ) : (
        <Card className="divide-y divide-white/10">
          {rows.map(({ t, email }) => {
            const last = t.messages[t.messages.length - 1];
            return (
              <Link key={t.id} href={`/admin/support/${t.id}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-white/[0.03]">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{t.subject}</p>
                  <p className="truncate text-sm text-white/55">
                    {email} · {last ? `${last.from === "admin" ? "Εσείς: " : ""}${last.text.slice(0, 90)}` : ""}
                  </p>
                </div>
                <span className="text-xs text-white/45">{fmt.format(t.updatedAt)}</span>
                {t.status === "open" ? <Badge color="yellow">Ανοιχτό</Badge> : t.status === "answered" ? <Badge color="green">Απαντήθηκε</Badge> : <Badge color="gray">Έκλεισε</Badge>}
              </Link>
            );
          })}
        </Card>
      )}
    </div>
  );
}

import { desc, sql } from "drizzle-orm";
import { Card } from "@/components/ui";
import { db, sites, users } from "@/lib/db";

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const needle = q.trim().toLowerCase();
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      createdAt: users.createdAt,
      sites: sql<number>`(select count(*)::int from ${sites} where ${sites.userId} = ${users.id})`,
      live: sql<number>`(select count(*)::int from ${sites} where ${sites.userId} = ${users.id} and ${sites.status} = 'live')`,
      paying: sql<number>`(select count(*)::int from ${sites} where ${sites.userId} = ${users.id} and ${sites.subscriptionStatus} in ('active','trialing'))`,
    })
    .from(users)
    .where(needle ? sql`lower(${users.email}) like ${`%${needle}%`} or lower(coalesce(${users.name},'')) like ${`%${needle}%`}` : undefined)
    .orderBy(desc(users.createdAt))
    .limit(500);
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium" });
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Χρήστες <span className="text-lg font-semibold text-white/45">({rows.length})</span></h1>
        <form role="search" className="flex gap-2">
          <label htmlFor="q" className="sr-only">Αναζήτηση χρήστη</label>
          <input id="q" name="q" defaultValue={q} placeholder="Email ή όνομα" className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm outline-none focus:border-amber-300/60" />
          <button className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15">Αναζήτηση</button>
        </form>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-white/10 text-left text-white/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Χρήστης</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Sites</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Online</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Συνδρομές</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Εγγραφή</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-5 py-3">
                  <div className="font-semibold">{r.name || "—"}</div>
                  <a href={`mailto:${r.email}`} className="text-white/55 hover:underline">{r.email}</a>
                </td>
                <td className="px-5 py-3 text-right">
                  <a href={`/admin/sites?owner=${encodeURIComponent(r.email)}`} className="hover:underline">{r.sites}</a>
                </td>
                <td className="px-5 py-3 text-right">{r.live}</td>
                <td className="px-5 py-3 text-right">{r.paying}</td>
                <td className="px-5 py-3 text-right text-white/55">{fmt.format(r.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

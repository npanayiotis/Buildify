import { requireAdmin } from "@/lib/platform";
import { desc, eq, sql } from "drizzle-orm";
import { ExternalLink } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { Card } from "@/components/ui";
import { db, sites, users } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { getTemplate } from "@/templates";
import { setComplimentary } from "../actions";

export default async function AdminSites({ searchParams }: { searchParams: Promise<{ q?: string; owner?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const { q = "", owner = "" } = await searchParams;
  const needle = (q || owner).trim().toLowerCase();
  const rows = await db
    .select({ site: sites, email: users.email })
    .from(sites)
    .innerJoin(users, eq(users.id, sites.userId))
    .where(needle ? sql`lower(${sites.name}) like ${`%${needle}%`} or lower(${users.email}) like ${`%${needle}%`} or lower(${sites.slug}) like ${`%${needle}%`}` : undefined)
    .orderBy(desc(sites.updatedAt))
    .limit(500);
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium" });
  const sub: Record<string, string> = { active: "Ενεργή", trialing: "Δοκιμή", past_due: "Καθυστέρηση", canceled: "Ακυρώθηκε", none: "—", incomplete: "Ημιτελής", unpaid: "Απλήρωτη" };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Sites <span className="text-lg font-semibold text-white/45">({rows.length})</span></h1>
        <form role="search" className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">Αναζήτηση site</label>
          <input id="q" name="q" defaultValue={q || owner} placeholder="Όνομα, διεύθυνση ή email" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm outline-none focus:border-amber-300/60 sm:w-64 sm:flex-none" />
          <button className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15">Αναζήτηση</button>
        </form>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b border-white/10 text-left text-white/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Site</th>
              <th scope="col" className="px-5 py-3 font-medium">Ιδιοκτήτης</th>
              <th scope="col" className="px-5 py-3 font-medium">Template</th>
              <th scope="col" className="px-5 py-3 font-medium">Πακέτο</th>
              <th scope="col" className="px-5 py-3 font-medium">Συνδρομή</th>
              <th scope="col" className="px-5 py-3 font-medium">Κατάσταση</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Αλλαγή</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map(({ site, email }) => (
              <tr key={site.id}>
                <td className="px-5 py-3">
                  <div className="font-semibold">{site.name}</div>
                  {site.liveUrl && site.status === "live" ? (
                    <a href={site.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-white/55 hover:underline">
                      {site.liveUrl.replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  ) : (
                    <span className="text-white/40">{site.slug}</span>
                  )}
                </td>
                <td className="px-5 py-3 text-white/75">{email}</td>
                <td className="px-5 py-3 text-white/75">{getTemplate(site.templateId)?.name ?? site.templateId}</td>
                <td className="px-5 py-3 font-semibold">{planFor(site.plan).name}</td>
                <td className="px-5 py-3 text-white/75">
                  {site.settings?.complimentary ? <span className="font-semibold text-sea">Δωρεάν (admin)</span> : (sub[site.subscriptionStatus] ?? site.subscriptionStatus)}
                  <form action={setComplimentary.bind(null, site.id, !site.settings?.complimentary)} className="mt-1">
                    <button className="text-xs font-semibold text-violet-brand hover:underline">{site.settings?.complimentary ? "Αφαίρεση δωρεάν" : "Κάν’ το δωρεάν"}</button>
                  </form>
                </td>
                <td className="px-5 py-3">
                  <SiteStatusBadge status={site.status} />
                </td>
                <td className="px-5 py-3 text-right text-white/55">{fmt.format(site.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

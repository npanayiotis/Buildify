import { requireAdmin } from "@/lib/platform";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui";
import { db, sites, supportTickets, users } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { AdminReplyForm } from "./reply";

export default async function AdminTicket({ params }: { params: Promise<{ id: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const { id } = await params;
  const ticket = await db.query.supportTickets.findFirst({ where: eq(supportTickets.id, id) });
  if (!ticket) notFound();
  const [owner, site] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, ticket.userId), columns: { email: true, name: true } }),
    ticket.siteId ? db.query.sites.findFirst({ where: eq(sites.id, ticket.siteId) }) : null,
  ]);
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="space-y-6">
      <Link href="/admin/support" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Όλα τα αιτήματα
      </Link>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-bold tracking-[-0.04em]">{ticket.subject}</h1>
          <ol className="space-y-3">
            {ticket.messages.map((m, i) => (
              <li key={i} className={m.from === "admin" ? "ml-8 rounded-xl bg-amber-400/10 p-4 ring-1 ring-amber-300/25" : "mr-8 rounded-xl bg-white/[0.05] p-4 ring-1 ring-white/10"}>
                <p className="mb-1 text-xs font-semibold text-white/50">
                  {m.from === "admin" ? "Syrvane" : owner?.name || owner?.email} · {fmt.format(new Date(m.at))}
                </p>
                <p className="whitespace-pre-line text-sm text-white/90">{m.text}</p>
              </li>
            ))}
          </ol>
          <AdminReplyForm ticketId={ticket.id} closed={ticket.status === "closed"} />
        </div>
        <Card className="h-fit space-y-3 p-5 text-sm">
          <h2 className="font-semibold">Πελάτης</h2>
          <p>
            {owner?.name || "—"}
            <br />
            <a href={`mailto:${owner?.email}`} className="text-violet-brand hover:underline">{owner?.email}</a>
          </p>
          {site ? (
            <>
              <h2 className="pt-2 font-semibold">Σελίδα</h2>
              <p>
                {site.name} · {planFor(site.plan).name}
                <br />
                <span className="text-white/55">{site.status}</span>
                {site.liveUrl ? (
                  <>
                    <br />
                    <a href={site.liveUrl} target="_blank" rel="noreferrer" className="text-violet-brand hover:underline">{site.liveUrl.replace(/^https?:\/\//, "")}</a>
                  </>
                ) : null}
              </p>
            </>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

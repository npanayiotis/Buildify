import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ExternalLink, Pencil, Plus, Settings } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { ButtonLink, Card, PagePreview } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, sites } from "@/lib/db";

export const metadata = { title: "Οι σελίδες μου" };

export default async function Dashboard() {
  const user = await requireUser("/dashboard");
  const list = await db.select().from(sites).where(eq(sites.userId, user.id)).orderBy(desc(sites.updatedAt));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Οι σελίδες μου</h1>
          <p className="mt-1 text-white/60">Γεια σου{user.name ? `, ${user.name.split(" ")[0]}` : ""}! Εδώ είναι όλες οι ιστοσελίδες σου.</p>
        </div>
        <ButtonLink href="/dashboard/new">
          <Plus className="h-4 w-4" /> Νέα σελίδα
        </ButtonLink>
      </div>

      {list.length === 0 ? (
        <Card className="mt-10 flex flex-col items-center px-6 py-16 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-purple-500/15 text-purple-300">
            <Plus className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-bold">Φτιάξτε την πρώτη σας σελίδα</h2>
          <p className="mt-2 max-w-sm text-white/60">Διαλέξτε ένα template και αλλάξτε το όπως θέλετε. Είναι δωρεάν μέχρι να βγει online.</p>
          <ButtonLink href="/dashboard/new" className="mt-6">
            Επιλογή template
          </ButtonLink>
        </Card>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((site) => (
            <Card key={site.id} className="overflow-hidden">
              <Link href={`/editor/${site.id}`}>
                <PagePreview src={`/preview/${site.id}`} />
              </Link>
              <div className="border-t border-white/10 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-display text-lg font-bold">{site.name}</div>
                    {site.liveUrl && site.status === "live" ? (
                      <a href={site.liveUrl} target="_blank" rel="noreferrer" className="mt-0.5 flex items-center gap-1 truncate text-sm text-purple-300 hover:underline">
                        {site.liveUrl.replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <div className="mt-0.5 text-sm text-white/45">Δεν έχει δημοσιευτεί ακόμα</div>
                    )}
                  </div>
                  <SiteStatusBadge status={site.status} />
                </div>
                <div className="mt-5 flex gap-2">
                  <ButtonLink href={`/editor/${site.id}`} className="flex-1">
                    <Pencil className="h-4 w-4" /> Επεξεργασία
                  </ButtonLink>
                  <ButtonLink href={`/dashboard/sites/${site.id}`} variant="secondary" aria-label="Ρυθμίσεις">
                    <Settings className="h-4 w-4" />
                  </ButtonLink>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { sql } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { PLANS } from "@/lib/plans";
import { templateAvailability, requireAdmin } from "@/lib/platform";
import { TEMPLATES } from "@/templates";
import { TemplateToggle } from "./toggle";

export default async function AdminTemplates() {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const [enabled, usage] = await Promise.all([
    templateAvailability(),
    db.select({ id: sites.templateId, n: sql<number>`count(*)::int` }).from(sites).groupBy(sites.templateId),
  ]);
  const used = Object.fromEntries(usage.map((u) => [u.id, u.n]));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Templates</h1>
        <p className="mt-1 max-w-2xl text-white/60">
          Διαλέξτε ποια templates πωλούνται. Ένα κρυφό template δεν εμφανίζεται στους πελάτες και δεν μπορεί να χρησιμοποιηθεί για νέα σελίδα. Τα sites που το χρησιμοποιούν ήδη συνεχίζουν κανονικά.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((t) => {
          const on = enabled[t.id] !== false;
          return (
            <li key={t.id} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-violet-brand">{t.category}</p>
                  <h2 className="mt-0.5 font-display text-lg font-bold">{t.name}</h2>
                </div>
                <TemplateToggle id={t.id} name={t.name} on={on} />
              </div>
              <p className="mt-2 flex-1 text-sm text-white/65">{t.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
                <span>{t.pages.length} σελίδες</span>
                <span>Πακέτο από {PLANS[t.plan ?? "basic"].name}</span>
                <span>{used[t.id] ?? 0} sites</span>
                <a href={`/templates/${t.id}`} className="font-semibold text-violet-brand hover:underline">Προεπισκόπηση</a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

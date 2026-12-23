import { requireAdmin } from "@/lib/platform";
import { desc } from "drizzle-orm";
import { Card } from "@/components/ui";
import { db, leads } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { getTemplate } from "@/templates";
import { LeadControls } from "./controls";

const KIND: Record<string, string> = { setup: "Σελίδα από εκπρόσωπο", multisite: "Πολλές σελίδες", contact: "Ερώτηση", report: "Αναφορά περιεχομένου (DSA)" };

/** Requests from the "With a representative" card and the contact page. */
export default async function AdminLeads() {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const rows = await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(300);
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Nicosia" });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Αιτήματα πελατών</h1>
        <p className="mt-1 text-white/60">Από την κάρτα «Με εκπρόσωπο» και τη σελίδα επικοινωνίας. Ο πελάτης έχει υπόσχεση για απάντηση μέσα σε μία εργάσιμη.</p>
      </div>
      {rows.length === 0 ? <Card className="p-8 text-center text-white/60">Δεν υπάρχουν αιτήματα ακόμα.</Card> : null}
      <div className="space-y-3">
        {rows.map((l) => (
          <div key={l.id} id={l.id} className="scroll-mt-24">
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-amber-200">{KIND[l.kind] ?? l.kind} · {fmt.format(l.createdAt)}</p>
                <p className="mt-1 font-semibold">
                  {l.name}
                  {l.business ? <span className="text-white/60"> · {l.business}</span> : null}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
                  <a href={`mailto:${l.email}`} className="text-violet-deep hover:underline">{l.email}</a>
                  {l.phone ? <a href={`tel:${l.phone}`} className="text-violet-deep hover:underline">{l.phone}</a> : null}
                  {l.phone ? <a href={`https://wa.me/${l.phone.replace(/\D/g, "")}`} className="text-emerald-300 hover:underline">WhatsApp</a> : null}
                </p>
                {l.templateId || l.plan ? (
                  <p className="mt-1 text-sm text-white/60">
                    {l.templateId ? `Template: ${getTemplate(l.templateId)?.name ?? l.templateId}` : null}
                    {l.templateId && l.plan ? " · " : null}
                    {l.plan ? `Πακέτο: ${planFor(l.plan).name}` : null}
                  </p>
                ) : null}
                {l.message ? <p className="mt-2 whitespace-pre-wrap text-sm text-white/80">{l.message}</p> : null}
              </div>
              <LeadControls id={l.id} status={l.status} note={l.note ?? ""} />
            </div>
          </Card>
          </div>
        ))}
      </div>
    </div>
  );
}

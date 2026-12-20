import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { PagePreview } from "@/components/ui";
import { TEMPLATES } from "@/templates";
import { getT } from "@/lib/i18n/server";

export const metadata = { title: "Templates" };

export default async function TemplatesPage() {
  const tr = await getT();
  return (
    <div className="mn-bg min-h-screen">
      <MarketingHeader />
      <div className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Templates</h1>
        <p className="mt-3 text-lg text-white/70">{tr("Διαλέξτε ένα σημείο εκκίνησης. Μπορείτε να αλλάξετε τα πάντα αργότερα.")}</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <Link key={t.id} href={`/templates/${t.id}`} className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] transition hover:shadow-xl">
              <PagePreview src={`/templates/${t.id}/view`} />
              <div className="p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-purple-300">{tr(t.category)}</div>
                <div className="mt-1 font-display text-lg font-bold">{tr(t.name)}</div>
                <p className="mt-1 text-sm text-white/70">{tr(t.description)}</p>
                <p className="mt-3 text-xs text-white/45">{tr("{n} σελίδες", { n: t.pages.length })}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <MarketingFooter />
    </div>
  );
}

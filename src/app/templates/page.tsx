import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { PagePreview } from "@/components/ui";
import { TEMPLATES } from "@/templates";

export const metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <div className="min-h-screen bg-white">
      <MarketingHeader />
      <div className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Templates</h1>
        <p className="mt-3 text-lg text-zinc-600">Διαλέξτε ένα σημείο εκκίνησης. Μπορείτε να αλλάξετε τα πάντα αργότερα.</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <Link key={t.id} href={`/templates/${t.id}`} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:shadow-xl">
              <PagePreview src={`/templates/${t.id}/view`} />
              <div className="p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">{t.category}</div>
                <div className="mt-1 font-display text-lg font-bold">{t.name}</div>
                <p className="mt-1 text-sm text-zinc-600">{t.description}</p>
                <p className="mt-3 text-xs text-zinc-400">{t.pages.length} σελίδες</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <MarketingFooter />
    </div>
  );
}

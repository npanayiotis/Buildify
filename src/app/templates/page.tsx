import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { PagePreview } from "@/components/ui";
import { PLANS } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";
import { getT } from "@/lib/i18n/server";

export const metadata = {
  title: "Templates",
  description: "Έτοιμα σχέδια ιστοσελίδας για εστιατόρια, κομμωτήρια, ιατρεία, καταστήματα, ξενοδοχεία και επαγγελματίες, με κρατήσεις και e-shop.",
  alternates: { canonical: "/templates" },
};
export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const tr = await getT();
  const TEMPLATES = await sellableTemplates();
  return (
    <div className="mn-bg min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-16 outline-none">
        <h1 className="font-display text-4xl font-bold tracking-[-0.04em]">{tr("Templates")}</h1>
        <p className="mt-3 text-lg text-white/70">{tr("Διαλέξτε ένα σημείο εκκίνησης. Μπορείτε να αλλάξετε τα πάντα αργότερα.")}</p>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <Link key={t.id} href={`/templates/${t.id}`} className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] transition hover:shadow-xl">
              <PagePreview src={`/templates/${t.id}/view`} />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-violet-deep">{tr(t.category)}</span>
                  {t.plan && t.plan !== "basic" ? (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/70">{tr("Πακέτο {plan}", { plan: tr(PLANS[t.plan].name) })}</span>
                  ) : null}
                </div>
                <div className="mt-1 font-display text-lg font-bold">{tr(t.name)}</div>
                <p className="mt-1 text-sm text-white/70">{tr(t.description)}</p>
                <p className="mt-3 text-xs text-white/45">{tr("{n} σελίδες", { n: t.pages.length })}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

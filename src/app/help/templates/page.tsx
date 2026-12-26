import Link from "next/link";
import { ArrowLeft, ChevronRight, LayoutTemplate } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { getT } from "@/lib/i18n/server";
import { sellableTemplates } from "@/lib/platform";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Οδηγοί για κάθε template"),
    description: t("Τι περιέχει κάθε template της Syrvane, ποιες σελίδες και λειτουργίες έχει και τι αλλάζετε πρώτα."),
    alternates: { canonical: "/help/templates" },
  };
}

/** One guide per template: what it contains and what to change first. */
export default async function TemplateGuides() {
  const [t, templates] = await Promise.all([getT(), sellableTemplates()]);
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-14 outline-none md:py-20">
        <Link href="/help" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {t("Όλοι οι οδηγοί")}
        </Link>
        <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-deep">
          <LayoutTemplate className="h-4 w-4" aria-hidden /> {t("Templates")}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Οδηγοί για κάθε template")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-white/75">{t("Διαλέξτε το template σας για να δείτε τι περιέχει, ποιες σελίδες έχει και τι αλλάζετε πρώτα.")}</p>
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {templates.map((x) => (
            <li key={x.id}>
              <Link
                href={`/help/templates/${x.id}`}
                className="group flex h-full items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-5 transition hover:border-white/30 hover:bg-white/[0.08]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{t(x.name)}</span>
                  <span className="mt-0.5 block text-sm text-violet-deep">{t(x.category)}</span>
                  <span className="mt-1 block text-sm text-white/65">{t(x.description)}</span>
                </span>
                <ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <MarketingFooter />
    </div>
  );
}

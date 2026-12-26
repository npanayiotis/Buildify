import { pick } from "@/lib/i18n";
import Link from "next/link";
import { BookOpen, ChevronRight, LayoutTemplate, LifeBuoy } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { GROUPS, GUIDES } from "@/lib/help/guides";
import { getLocale, getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Οδηγοί βοήθειας"),
    description: t("Βήμα-βήμα οδηγοί για να αλλάζετε κείμενα και φωτογραφίες, να δημοσιεύετε, να δέχεστε κρατήσεις και παραγγελίες με τη Syrvane."),
    alternates: { canonical: "/help" },
  };
}

export default async function HelpIndex() {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const lang = locale;
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-16 outline-none md:py-24">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-violet-deep">
          <BookOpen className="h-4 w-4" aria-hidden /> {t("Κέντρο βοήθειας")}
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Οδηγοί βοήθειας")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-white/75">
          {t("Όλα όσα χρειάζεστε για να αλλάζετε τη σελίδα σας μόνοι σας, βήμα βήμα. Χωρίς τεχνικές γνώσεις.")}
        </p>

        <Link
          href="/help/templates"
          className="group mt-10 flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.07] p-5 transition hover:border-white/30 hover:bg-white/[0.1]"
        >
          <LayoutTemplate className="h-6 w-6 shrink-0 text-violet-deep" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("Οδηγοί για κάθε template")}</span>
            <span className="mt-1 block text-sm text-white/65">{t("Τι περιέχει το template σας, ποιες σελίδες έχει και τι αλλάζετε πρώτα.")}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
        </Link>

        <div className="mt-14 space-y-14">
          {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => (
            <section key={g} aria-labelledby={`g-${g}`}>
              <h2 id={`g-${g}`} className="font-display text-2xl font-bold">{pick(GROUPS[g], lang)}</h2>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {GUIDES.filter((x) => x.group === g).map((x) => (
                  <li key={x.slug}>
                    <Link
                      href={`/help/${x.slug}`}
                      className="group flex h-full items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-5 transition hover:border-white/30 hover:bg-white/[0.08]"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{pick(x.title, lang)}</span>
                        <span className="mt-1 block text-sm text-white/65">{pick(x.summary, lang)}</span>
                      </span>
                      <ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.05] p-6">
          <LifeBuoy className="h-6 w-6 text-violet-deep" aria-hidden />
          <p className="min-w-0 flex-1 text-white/80">{t("Δεν βρήκατε αυτό που ψάχνετε; Ρωτήστε τον βοηθό κάτω δεξιά ή στείλτε μας μήνυμα.")}</p>
          <Link href="/dashboard/support" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/15">
            {t("Υποστήριξη")}
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

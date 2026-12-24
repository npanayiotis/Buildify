import { pick } from "@/lib/i18n";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { PagePreview } from "@/components/ui";
import { getLocale, getT } from "@/lib/i18n/server";
import { sellableTemplates } from "@/lib/platform";
import { PROFESSIONS } from "@/lib/professions";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Ιστοσελίδα για κάθε επάγγελμα"),
    description: t("Έτοιμες ιστοσελίδες για κομμωτήρια, εστιατόρια, ιατρεία, λογιστές, γυμναστήρια, καταστήματα και άλλες μικρές επιχειρήσεις."),
    alternates: { canonical: "/for" },
  };
}

export default async function ProfessionsIndex() {
  const [t, locale, templates] = await Promise.all([getT(), getLocale(), sellableTemplates()]);
  const lang = locale;
  const list = PROFESSIONS.filter((p) => templates.some((x) => x.id === p.template));
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-16 outline-none md:py-24">
        <h1 className="font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Ιστοσελίδα για κάθε επάγγελμα")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-white/75">{t("Διαλέξτε τη δουλειά σας και δείτε τι μπορεί να κάνει μια σελίδα για εσάς, με το template που φτιάξαμε για αυτήν.")}</p>
        <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.slug}>
              <Link href={`/for/${p.slug}`} className="group block overflow-hidden rounded-2xl bg-white/[0.05] ring-1 ring-white/12 transition hover:ring-white/30">
                <PagePreview src={`/templates/${p.template}/view`} title={pick(p.name, lang)} />
                <span className="flex items-center justify-between gap-3 p-4">
                  <span>
                    <span className="block font-semibold">{pick(p.name, lang)}</span>
                    <span className="mt-0.5 block text-sm text-white/65">{pick(p.title, lang)}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <MarketingFooter />
    </div>
  );
}

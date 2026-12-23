import { pick } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Lightbulb } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink } from "@/components/ui";
import { env } from "@/lib/env";
import { GUIDES, guideBySlug } from "@/lib/help/guides";
import { getLocale, getT } from "@/lib/i18n/server";
import { Rich } from "../rich";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  const lang = await getLocale();
  return { title: pick(g.title, lang), description: pick(g.summary, lang), alternates: { canonical: `/help/${g.slug}` } };
}

const plain = (s: string) => s.replace(/\*\*|`/g, "");

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const lang = locale;
  const i = GUIDES.indexOf(g);
  const next = GUIDES[i + 1];
  const steps = pick(g.steps, lang);
  // Lets Google show the steps and lets AI assistants quote them accurately.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: pick(g.title, lang),
    description: pick(g.summary, lang),
    inLanguage: lang,
    step: steps.map((s, k) => ({ "@type": "HowToStep", position: k + 1, text: plain(s) })),
    publisher: { "@type": "Organization", name: "Syrvane", url: env.appUrl },
  };
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <main id="content" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-14 outline-none md:py-20">
        <Link href="/help" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {t("Όλοι οι οδηγοί")}
        </Link>
        <h1 className="mt-6 font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{pick(g.title, lang)}</h1>
        <p className="mt-4 text-lg text-white/75">{pick(g.summary, lang)}</p>

        <ol className="mt-10 space-y-5">
          {steps.map((s, k) => (
            <li key={k} className="flex gap-4">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-sm font-bold">
                {k + 1}
              </span>
              <p className="pt-1 text-[17px] leading-relaxed text-white/85">
                <Rich text={s} />
              </p>
            </li>
          ))}
        </ol>

        {g.tips ? (
          <aside className="mt-10 rounded-2xl border border-amber-300/25 bg-amber-300/[0.07] p-5">
            <p className="flex items-center gap-2 font-semibold text-amber-100">
              <Lightbulb className="h-5 w-5" aria-hidden /> {t("Καλό να ξέρετε")}
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-white/80">
              {pick(g.tips, lang).map((x) => (
                <li key={x}>
                  <Rich text={x} />
                </li>
              ))}
            </ul>
          </aside>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
          {g.open ? <ButtonLink href={g.open.href}>{pick(g.open.label, lang)}</ButtonLink> : <span />}
          {next ? (
            <Link href={`/help/${next.slug}`} className="inline-flex items-center gap-1.5 font-semibold text-violet-deep hover:text-white">
              {pick(next.title, lang)} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : null}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

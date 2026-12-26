import { CookieSettings } from "@/components/attribution";
import { pick } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { getLocale, getT } from "@/lib/i18n/server";
import { LEGAL_DOCS, legalDoc } from "@/lib/legal/docs";
import { companyInfo, fillTokens } from "@/lib/legal/company";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ doc: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }) {
  const d = legalDoc((await params).doc);
  if (!d) return {};
  const lang = await getLocale();
  const info = companyInfo(lang);
  return { title: pick(d.title, lang), description: fillTokens(pick(d.summary, lang), info), alternates: { canonical: `/legal/${d.slug}` } };
}

/** **bold** and [links](/path) inside a line; everything else is plain text. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <strong key={i} className="font-semibold text-white">{p.slice(2, -2)}</strong>;
        const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          return (
            <Link key={i} href={link[2]} className="font-medium text-violet-brand underline underline-offset-2 hover:text-violet-deep">
              {link[1]}
            </Link>
          );
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

/** Paragraphs, with consecutive "- " lines grouped into one list. */
function Body({ lines }: { lines: string[] }) {
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (!list.length) return;
    out.push(
      <ul key={`l${out.length}`} className="list-disc space-y-1.5 pl-5">
        {list.map((x) => (
          <li key={x}>
            <Inline text={x} />
          </li>
        ))}
      </ul>,
    );
    list = [];
  };
  for (const line of lines) {
    if (line.startsWith("- ")) list.push(line.slice(2));
    else {
      flush();
      out.push(
        <p key={`p${out.length}`}>
          <Inline text={line} />
        </p>,
      );
    }
  }
  flush();
  return <div className="space-y-3">{out}</div>;
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const d = legalDoc((await params).doc);
  if (!d) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const lang = locale;
  const info = companyInfo(lang);
  const fill = (s: string) => fillTokens(s, info);

  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-14 outline-none md:py-20">
        <nav aria-label={t("Νομικά")} className="flex flex-wrap gap-2 text-sm">
          {LEGAL_DOCS.map((x) => (
            <Link
              key={x.slug}
              href={`/legal/${x.slug}`}
              aria-current={x.slug === d.slug ? "page" : undefined}
              className={
                x.slug === d.slug
                  ? "rounded-full bg-navy px-3 py-1 font-semibold text-snow"
                  : "rounded-full border border-white/15 px-3 py-1 text-white/75 hover:border-white/40 hover:text-white"
              }
            >
              {pick(x.title, lang)}
            </Link>
          ))}
        </nav>
        <h1 className="mt-8 font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{pick(d.title, lang)}</h1>
        <p className="mt-4 text-lg text-white/75">{fill(pick(d.summary, lang))}</p>
        {lang === "ru" ? (
          <p className="mt-4 rounded-lg border border-hair px-4 py-3 text-sm text-white/70">
            Это перевод для удобства. Если версии различаются, действует текст на греческом языке.
          </p>
        ) : null}
        {d.slug === "cookies" ? (
          <div className="mt-8">
            <CookieSettings />
          </div>
        ) : null}
        <div className="mt-10 space-y-10 text-[16.5px] leading-relaxed text-white/85">
          {d.sections.map((s, i) => (
            <section key={s.h.el} aria-labelledby={`s-${i}`}>
              <h2 id={`s-${i}`} className="mb-3 font-display text-xl font-bold text-white">
                {pick(s.h, lang)}
              </h2>
              <Body lines={pick(s, lang).map(fill)} />
            </section>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

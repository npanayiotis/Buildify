import { pick } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink, PagePreview } from "@/components/ui";
import { env } from "@/lib/env";
import { getUser } from "@/lib/auth";
import { getLocale, getT } from "@/lib/i18n/server";
import { isTemplateSellable } from "@/lib/platform";
import { PLANS, PRICE_VARS } from "@/lib/plans";
import { PROFESSIONS, professionBySlug } from "@/lib/professions";
import { getTemplate } from "@/templates";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = professionBySlug((await params).slug);
  if (!p) return { title: "Syrvane" };
  const lang = await getLocale();
  return {
    title: pick(p.title, lang),
    description: pick(p.lead, lang).slice(0, 160),
    alternates: { canonical: `/for/${p.slug}` },
    openGraph: { title: pick(p.title, lang), description: pick(p.lead, lang).slice(0, 200), images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
  };
}

/** A landing page for one kind of business: what the site does for them, the template made for them, their questions. */
export default async function ProfessionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = professionBySlug(slug);
  if (!p || !(await isTemplateSellable(p.template))) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const lang = locale;
  const tpl = getTemplate(p.template)!;
  const plan = PLANS[tpl.plan ?? "basic"];
  const target = `/dashboard/new?template=${p.template}`;
  // New visitors go straight to sign-up and then to the template; signed-in owners skip that step.
  const start = (await getUser()) ? target : `/signup?next=${encodeURIComponent(target)}`;
  const fill = (v: string) => v.replace(/\{(\w+)\}/g, (m, k: string) => (PRICE_VARS as Record<string, string>)[k] ?? m);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faq.map((f) => ({ "@type": "Question", name: pick(f.q, lang), acceptedAnswer: { "@type": "Answer", text: fill(pick(f.a, lang)) } })),
  };
  const crumbsLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Syrvane", item: `${env.appUrl}/` },
      { "@type": "ListItem", position: 2, name: t("Ανά επάγγελμα"), item: `${env.appUrl}/for` },
      { "@type": "ListItem", position: 3, name: pick(p.name, lang), item: `${env.appUrl}/for/${p.slug}` },
    ],
  };
  const others = PROFESSIONS.filter((x) => x.slug !== p.slug);

  return (
    <div className="mn-bg relative min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([faqLd, crumbsLd]).replace(/</g, "\\u003c") }} />
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="outline-none">
        <section aria-labelledby="pro-title" className="mx-auto grid grid-cols-1 max-w-6xl items-center gap-12 px-6 py-16 md:py-24 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <nav aria-label={t("Διαδρομή")} className="text-sm text-white/60">
              <Link href="/for" className="hover:text-white">
                {t("Ανά επάγγελμα")}
              </Link>{" "}
              / <span className="text-white/80">{pick(p.name, lang)}</span>
            </nav>
            <h1 id="pro-title" className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] md:text-6xl">
              {pick(p.title, lang)}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{pick(p.lead, lang)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={start}>
                {t("Ξεκινήστε δωρεάν")} <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={`/templates/${p.template}`} variant="secondary">
                {t("Δείτε το template")}
              </ButtonLink>
            </div>
            <p className="mt-4 text-sm text-white/60">
              {t("Από {price} τον μήνα με το πακέτο {plan}. Δωρεάν μέχρι να βγει online, εγγύηση επιστροφής χρημάτων 14 ημερών.", { price: plan.price, plan: t(plan.name) })}
            </p>
          </div>
          <Link href={`/templates/${p.template}`} aria-label={t("Δείτε το template")} className="block overflow-hidden rounded-2xl shadow-2xl shadow-purple-950/60 ring-1 ring-white/15 transition hover:ring-white/30">
            <PagePreview src={`/templates/${p.template}/view`} title={t("Προεπισκόπηση του template {name}", { name: t(tpl.name) })} />
          </Link>
        </section>

        <section aria-labelledby="pro-points" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="pro-points" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">
            {t("Τι κάνει η σελίδα για εσάς")}
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {p.points.map((pt) => (
              <li key={pt.title.el} className="rounded-2xl border border-white/12 bg-white/[0.05] p-6">
                <h3 className="flex items-start gap-2 font-display text-lg font-bold">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-emerald-300" aria-hidden /> {pick(pt.title, lang)}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{pick(pt.text, lang)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pro-how" className="border-y border-white/10 bg-white/[0.03] py-20">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="pro-how" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">
              {t("Έτοιμη σε τρία βήματα")}
            </h2>
            <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                [t("Γράφετε τα στοιχεία σας"), t("Όνομα, τηλέφωνο, διεύθυνση και ωράριο. Μπαίνουν αυτόματα σε όλη τη σελίδα.")],
                [t("Αλλάζετε ό,τι θέλετε"), t("Κείμενα, φωτογραφίες και χρώματα με κλικ, από τον υπολογιστή ή το κινητό.")],
                [t("Βγαίνετε online"), t("Διαλέγετε πακέτο και η σελίδα ανεβαίνει, με δικό σας domain αν θέλετε.")],
              ].map(([title, text], i) => (
                <li key={title} className="rounded-2xl border border-white/12 bg-white/[0.04] p-6">
                  <span className="font-display text-sm font-bold text-violet-deep">{t("Βήμα {n}", { n: i + 1 })}</span>
                  <h3 className="mt-2 font-display text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/75">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="pro-faq" className="mx-auto max-w-3xl px-6 py-20">
          <h2 id="pro-faq" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">
            {t("Συχνές ερωτήσεις")}
          </h2>
          <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/12 bg-white/[0.04]">
            {p.faq.map((f) => (
              <details key={f.q.el} className="group p-5">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">{pick(f.q, lang)}</summary>
                <p className="mt-3 leading-relaxed text-white/75">{fill(pick(f.a, lang))}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href={start}>
              {t("Φτιάξτε τη σελίδα σας")} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <Link href="/contact?topic=setup" className="text-sm font-semibold text-violet-deep hover:underline">
              {t("Ή αφήστε την σε εμάς")}
            </Link>
          </div>
        </section>

        <section aria-labelledby="pro-others" className="mx-auto max-w-6xl px-6 pb-24">
          <h2 id="pro-others" className="font-display text-xl font-bold">
            {t("Και για άλλες επιχειρήσεις")}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/for/${o.slug}`} className="inline-flex rounded-full bg-white/[0.06] px-4 py-2 text-sm ring-1 ring-white/12 hover:bg-white/10">
                  {pick(o.name, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

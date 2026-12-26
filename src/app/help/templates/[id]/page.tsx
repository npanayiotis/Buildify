import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Eye, FileText, Lightbulb } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink } from "@/components/ui";
import { templateGuide } from "@/lib/help/template-guide";
import { getLocale, getT } from "@/lib/i18n/server";
import { isAdmin, isTemplateSellable } from "@/lib/platform";
import { PLANS } from "@/lib/plans";
import { getTemplate } from "@/templates";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const tpl = getTemplate((await params).id);
  if (!tpl) return {};
  const t = await getT();
  return {
    title: t("Οδηγός template: {name}", { name: t(tpl.name) }),
    description: t("Τι περιέχει το template «{name}», ποιες σελίδες έχει και τι αλλάζετε πρώτα.", { name: t(tpl.name) }),
    alternates: { canonical: `/help/templates/${tpl.id}` },
  };
}

/** The guide for one template, read from the template itself (pages, sections, abilities, first steps). */
export default async function TemplateGuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tpl = getTemplate(id);
  if (!tpl || (!(await isTemplateSellable(id)) && !(await isAdmin()))) notFound();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const g = templateGuide(tpl);
  const plan = PLANS[tpl.plan ?? "basic"];
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-14 outline-none md:py-20">
        <Link href="/help/templates" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {t("Οδηγοί για κάθε template")}
        </Link>
        <p className="mt-6 text-sm font-semibold text-violet-deep">{t(tpl.category)}</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Οδηγός template: {name}", { name: t(tpl.name) })}</h1>
        <p className="mt-4 text-lg text-white/75">{t(tpl.description)}</p>
        <p className="mt-3 text-sm text-white/70">
          {t("Ταιριάζει με το πακέτο {plan} ({price} τον μήνα, τελική τιμή) ή μεγαλύτερο.", { plan: t(plan.name), price: plan.price })}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/dashboard/new?template=${tpl.id}`}>{t("Χρησιμοποιήστε αυτό το template")}</ButtonLink>
          <ButtonLink href={`/templates/${tpl.id}`} variant="secondary">
            <Eye className="h-4 w-4" aria-hidden /> {t("Δείτε το template")}
          </ButtonLink>
        </div>

        {g.abilities.length ? (
          <section aria-labelledby="can" className="mt-12">
            <h2 id="can" className="font-display text-2xl font-bold">{t("Τι μπορεί να κάνει")}</h2>
            <ul className="mt-4 space-y-2">
              {g.abilities.map((a) => (
                <li key={a} className="flex gap-3 text-white/85">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden /> {t(a)}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="first" className="mt-12">
          <h2 id="first" className="font-display text-2xl font-bold">{t("Τι αλλάζετε πρώτα")}</h2>
          <ol className="mt-5 space-y-4">
            {g.firstSteps.map((s, k) => (
              <li key={s} className="flex gap-4">
                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-sm font-bold">
                  {k + 1}
                </span>
                <p className="pt-1 leading-relaxed text-white/85">{t(s)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="pages" className="mt-12">
          <h2 id="pages" className="font-display text-2xl font-bold">{t("Οι σελίδες του template ({n})", { n: g.pages.length })}</h2>
          <ul className="mt-5 space-y-3">
            {g.pages.map((p) => (
              <li key={p.path} className="rounded-2xl border border-white/12 bg-white/[0.05] p-5">
                <p className="flex items-center gap-2 font-semibold">
                  <FileText className="h-4 w-4 text-violet-deep" aria-hidden /> {t(p.title)}
                  <code className="ml-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/60">{p.path}</code>
                </p>
                {/* Page descriptions are the template's Greek sample text, so they are shown only in Greek. */}
                {p.description && locale === "el" ? <p className="mt-1 text-sm text-white/70">{p.description}</p> : null}
                {p.sections.length ? (
                  <p className="mt-2 text-sm text-white/60">
                    {t("Ενότητες:")} {p.sections.map((s) => t(s)).join(", ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <aside className="mt-12 rounded-2xl border border-amber-300/25 bg-amber-300/[0.07] p-5">
          <p className="flex items-center gap-2 font-semibold text-amber-100">
            <Lightbulb className="h-5 w-5" aria-hidden /> {t("Καλό να ξέρετε")}
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-white/80">
            <li>{t("Όλα αλλάζουν: κείμενα, φωτογραφίες, χρώματα, σελίδες και ενότητες. Ό,τι δεν χρειάζεστε το σβήνετε.")}</li>
            <li>{t("Τα κείμενα, τα ονόματα και οι κριτικές του template είναι δείγματα. Πριν τη δημοσίευση βάλτε τα δικά σας, αληθινά στοιχεία.")}</li>
            <li>
              {t("Βήμα-βήμα οδηγίες για τον editor:")}{" "}
              <Link href="/help/edit-text" className="font-medium text-violet-deep hover:underline">{t("Αλλαγή κειμένων")}</Link>,{" "}
              <Link href="/help/photos" className="font-medium text-violet-deep hover:underline">{t("Φωτογραφίες")}</Link>,{" "}
              <Link href="/help/sections" className="font-medium text-violet-deep hover:underline">{t("Ενότητες: προσθήκη, μετακίνηση, διαγραφή")}</Link>.
            </li>
          </ul>
        </aside>
      </main>
      <MarketingFooter />
    </div>
  );
}

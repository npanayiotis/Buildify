import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Crown, Globe, Inbox, LayoutTemplate, MousePointerClick, Palette, Rocket, Smartphone, Sparkles,
} from "lucide-react";
import { GlowOrbs, IntroSplash, Particles, PopIn, Reveal, RingsMark } from "@/components/effects";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink, PagePreview } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { PLAN_FEATURES, PLAN_IDS, PLANS } from "@/lib/plans";
import { TEMPLATES } from "@/templates";

const steps = [
  { icon: LayoutTemplate, title: "Επιλέξτε template", text: "Έτοιμα σχέδια για εστιατόρια, επιχειρήσεις, γυμναστήρια, ιατρεία και άλλα." },
  { icon: MousePointerClick, title: "Κάντε το δικό σας", text: "Κείμενα, φωτογραφίες, χρώματα και ενότητες, με drag & drop και ζωντανή προεπισκόπηση." },
  { icon: Rocket, title: "Βγείτε online", text: "Με ένα κλικ η σελίδα σας ανεβαίνει, με δικό σας domain αν θέλετε." },
];

const features = [
  { icon: Smartphone, title: "Τέλεια σε κινητό", text: "Κάθε template προσαρμόζεται αυτόματα σε κινητό και tablet." },
  { icon: Palette, title: "Το δικό σας στυλ", text: "Χρώματα, γραμματοσειρές και λογότυπο αλλάζουν σε όλη τη σελίδα με μία κίνηση." },
  { icon: Globe, title: "Δικό σας domain", text: "Συνδέστε το www.epixeirisi.com σας, με δωρεάν SSL (Pro και Business)." },
  { icon: Inbox, title: "Φόρμες και κρατήσεις", text: "Μηνύματα και αιτήματα κράτησης έρχονται κατευθείαν στο dashboard σας." },
];


const faqs = [
  { q: "Χρειάζομαι γνώσεις προγραμματισμού;", a: "Όχι. Ό,τι βλέπετε το αλλάζετε με κλικ, όπως σε ένα έγγραφο." },
  { q: "Μπορώ να ακυρώσω όποτε θέλω;", a: "Ναι, χωρίς δέσμευση. Η σελίδα παραμένει online μέχρι το τέλος της περιόδου που έχετε πληρώσει." },
  { q: "Μπορώ να χρησιμοποιήσω δικό μου domain;", a: "Ναι, στα πακέτα Pro και Business. Το συνδέετε από τις ρυθμίσεις της σελίδας και σας δείχνουμε ακριβώς τι να αλλάξετε στον πάροχό σας." },
  { q: "Μπορώ να δοκιμάσω πριν πληρώσω;", a: "Βεβαίως. Φτιάχνετε και επεξεργάζεστε τη σελίδα σας δωρεάν. Πληρώνετε μόνο όταν θέλετε να βγει online." },
];

export default async function Home() {
  const t = await getT();
  return (
    <div className="mn-bg relative min-h-screen overflow-x-clip">
      <IntroSplash />
      <MarketingHeader />

      {/* Hero */}
      <section className="relative isolate">
        <GlowOrbs />
        <Particles />
        <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-20 text-center md:pt-28">
          <PopIn className="mx-auto mb-8 w-fit">
            <div className="mn-gradient mn-glow grid h-24 w-24 place-items-center rounded-full">
              <RingsMark size={56} />
            </div>
          </PopIn>
          <Reveal delay={0.2}>
            <p className="mn-glass mx-auto mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-white/85">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {t("6 επαγγελματικά templates · έτοιμα τώρα")}
            </p>
          </Reveal>
          <Reveal delay={0.35}>
            <h1 className="mx-auto max-w-4xl font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
              {t("Η ιστοσελίδα της επιχείρησής σας,")} <span className="mn-gradient-text">{t("έτοιμη σε λίγα λεπτά")}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.5}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
              {t("Επιλέξτε ένα template, αλλάξτε κείμενα και φωτογραφίες με drag & drop και βγείτε online με το δικό σας domain. Χωρίς προγραμματιστή.")}
            </p>
          </Reveal>
          <Reveal delay={0.65}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <ButtonLink href="/signup" className="group px-8 py-4 text-base">
                <Sparkles className="h-5 w-5" /> {t("Ξεκινήστε δωρεάν")}
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </ButtonLink>
              <ButtonLink href="/templates" variant="secondary" className="px-8 py-4 text-base">
                {t("Δείτε τα templates")}
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-white/55">{t("Δεν χρειάζεται κάρτα για να ξεκινήσετε.")}</p>
          </Reveal>
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-5 px-6 pb-24 md:grid-cols-3">
          {TEMPLATES.slice(0, 3).map((tp, i) => (
            <Reveal key={tp.id} delay={0.2 + i * 0.12}>
              <Link
                href={`/templates/${tp.id}`}
                className="mn-glass group block overflow-hidden rounded-2xl shadow-2xl shadow-black/40 transition duration-500 hover:-translate-y-2 hover:border-white/30 hover:shadow-purple-500/20"
              >
                <PagePreview src={`/templates/${tp.id}/view`} />
                <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm font-semibold">
                  {t(tp.name)}
                  <ArrowRight className="h-4 w-4 text-white/50 transition group-hover:translate-x-1 group-hover:text-white" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="text-center font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              {t("Τρία βήματα.")} <span className="mn-gradient-text">{t("Αυτό είναι όλο.")}</span>
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12}>
                <div className="mn-glass mn-glass-hover h-full rounded-2xl p-8">
                  <div className="mb-6 flex items-center gap-3">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg shadow-purple-900/50">
                      <s.icon className="h-6 w-6" />
                    </span>
                    <span className="text-sm font-semibold text-white/45">{t("Βήμα {n}", { n: i + 1 })}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{t(s.title)}</h3>
                  <p className="mt-2 leading-relaxed text-white/70">{t(s.text)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Templates */}
      <section className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{t("Templates για κάθε επιχείρηση")}</h2>
              <p className="mt-3 text-lg text-white/70">{t("Κάθε template έχει πολλές σελίδες και είναι έτοιμο να το κάνετε δικό σας.")}</p>
            </div>
            <ButtonLink href="/templates" variant="secondary">
              {t("Όλα τα templates")} <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.map((tp, i) => (
              <Reveal key={tp.id} delay={(i % 3) * 0.1}>
                <Link href={`/templates/${tp.id}`} className="mn-glass mn-glass-hover group block overflow-hidden rounded-2xl">
                  <PagePreview src={`/templates/${tp.id}/view`} />
                  <div className="p-5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-purple-300">{t(tp.category)}</div>
                    <div className="mt-1 font-display text-lg font-bold">{t(tp.name)}</div>
                    <p className="mt-1 text-sm text-white/65">{t(tp.description)}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="text-center font-display text-4xl font-extrabold tracking-tight md:text-5xl">{t("Γιατί Monderna;")}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-white/70">
              {t("Όλα όσα χρειάζεται μια επιχείρηση για να ξεχωρίσει online, σε ένα μέρος.")}
            </p>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.1}>
                <div className="mn-glass mn-glass-hover h-full rounded-2xl p-8 text-center">
                  <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                    <f.icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-lg font-bold">{t(f.title)}</h3>
                  <p className="mt-2 text-white/70">{t(f.text)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="text-center">
            <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{t("Πακέτα για κάθε επιχείρηση")}</h2>
            <p className="mt-3 text-lg text-white/70">{t("Φτιάξτε τη σελίδα σας δωρεάν. Πληρώνετε μόνο όταν βγει online. Χωρίς δέσμευση.")}</p>
          </Reveal>
          <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
            {PLAN_IDS.map((id, i) => {
              const plan = PLANS[id];
              const featured = id === "pro";
              const card = (
                <div className={featured ? "h-full rounded-[calc(1.5rem-1px)] bg-[#120f2a]/95 p-8 backdrop-blur" : "mn-glass h-full rounded-3xl p-8"}>
                  <div className="flex items-center justify-between">
                    <div className="font-display text-xl font-bold">{plan.name}</div>
                    {featured ? (
                      <span className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1 text-xs font-bold">
                        <Crown className="mr-1 inline h-3.5 w-3.5" />
                        {t("Δημοφιλές")}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-display text-5xl font-extrabold tracking-tight">{plan.price}</span>
                    <span className="text-white/60">{t("/ μήνα")}</span>
                  </div>
                  <ul className="mt-8 space-y-3">
                    {PLAN_FEATURES[id].map((x) => (
                      <li key={x} className="flex gap-3 text-[15px]">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" /> {t(x)}
                      </li>
                    ))}
                  </ul>
                  <ButtonLink href="/signup" variant={featured ? "primary" : "secondary"} className="group mt-8 w-full py-3.5">
                    {t("Ξεκινήστε δωρεάν")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </ButtonLink>
                </div>
              );
              return (
                <Reveal key={id} delay={i * 0.1} className="h-full">
                  {featured ? <div className="mn-border mn-glow h-full">{card}</div> : card}
                </Reveal>
              );
            })}
          </div>
          <p className="mt-8 text-center text-sm text-white/50">{t("Οι τιμές είναι ανά ιστοσελίδα. Αλλάζετε πακέτο όποτε θέλετε.")}</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative py-24">
        <div className="mx-auto max-w-3xl px-6">
          <Reveal>
            <h2 className="text-center font-display text-4xl font-extrabold tracking-tight">{t("Συχνές ερωτήσεις")}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mn-glass mt-10 divide-y divide-white/10 rounded-2xl">
              {faqs.map((f) => (
                <details key={f.q} className="group p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {t(f.q)}
                    <span className="text-2xl text-purple-300 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-white/70">{t(f.a)}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative isolate overflow-hidden py-28">
        <Particles count={16} />
        <Reveal className="relative mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-6xl">
            {t("Έτοιμοι να")} <span className="mn-gradient-text">{t("ξεχωρίσετε;")}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">{t("Φτιάξτε την ιστοσελίδα σας σήμερα. Η πρώτη σας σελίδα σας περιμένει.")}</p>
          <ButtonLink href="/signup" className="group mt-10 px-8 py-4 text-base">
            <Sparkles className="h-5 w-5" /> {t("Ξεκινήστε με τη Monderna")}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </ButtonLink>
        </Reveal>
      </section>

      <MarketingFooter />
    </div>
  );
}

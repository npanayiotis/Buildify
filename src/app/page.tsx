import Link from "next/link";
import {
  ArrowRight, Bell, CalendarCheck, CheckCircle2, Crown, GripVertical, Image as ImageIcon, LayoutTemplate, MessageSquare, MousePointerClick,
  Plus, Rocket, Search, ShoppingBag, UtensilsCrossed,
} from "lucide-react";
import { GlowOrbs, IntroSplash, Particles } from "@/components/effects";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink, PagePreview } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { PLAN_FEATURES, PLAN_IDS, PLANS } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";

/** What the customer's website does for them, grouped by the owner's everyday jobs. */
const jobs = [
  {
    icon: Search,
    title: "Σας βρίσκουν",
    points: ["Έτοιμη για Google και για κινητά", "Δικό σας domain με ασφαλή σύνδεση (SSL)", "Ελληνικά και αγγλικά για τους τουρίστες"],
  },
  {
    icon: CalendarCheck,
    title: "Κλείνουν ραντεβού",
    points: ["Μόνο οι ελεύθερες ώρες, σε πραγματικό χρόνο", "Email επιβεβαίωσης και υπενθύμιση την προηγούμενη μέρα", "Κλειστές μέρες και κρατήσεις από το τηλέφωνο"],
  },
  {
    icon: ShoppingBag,
    title: "Αγοράζουν",
    points: ["Καλάθι, απόθεμα και μεταφορικά", "Πληρωμή με κάρτα ή αντικαταβολή", "Τα χρήματα πάνε κατευθείαν στον λογαριασμό σας"],
  },
  {
    icon: MessageSquare,
    title: "Σας γράφουν",
    points: ["Φόρμες με τα πεδία που θέλετε", "Απάντηση με ένα κλικ σε email, τηλέφωνο ή WhatsApp", "Email για κάθε νέο μήνυμα, κράτηση ή παραγγελία"],
  },
];

const steps = [
  { icon: LayoutTemplate, title: "Διαλέξτε template", text: "Έτοιμα σχέδια με πολλές σελίδες, κείμενα και φωτογραφίες για τον κλάδο σας." },
  { icon: MousePointerClick, title: "Κάντε το δικό σας", text: "Πατήστε σε ό,τι θέλετε να αλλάξετε. Προσθέστε ενότητες, σύρετέ τες, σβήστε τες." },
  { icon: Rocket, title: "Βγείτε online", text: "Με ένα κλικ η σελίδα σας ανεβαίνει, με δικό σας domain αν θέλετε." },
];

const faqs = [
  { q: "Χρειάζομαι γνώσεις προγραμματισμού;", a: "Όχι. Ό,τι βλέπετε το αλλάζετε με κλικ, όπως σε ένα έγγραφο." },
  { q: "Πώς μαθαίνω ότι κάποιος έκλεισε κράτηση ή έκανε παραγγελία;", a: "Λαμβάνετε email αμέσως και το βλέπετε στον πίνακα ελέγχου σας, με μετρητή για ό,τι είναι νέο. Από εκεί επιβεβαιώνετε, ακυρώνετε ή απαντάτε στον πελάτη." },
  { q: "Πώς πληρώνομαι από το e-shop;", a: "Συνδέετε τον δικό σας λογαριασμό Stripe και οι πληρωμές με κάρτα πάνε κατευθείαν σε εσάς. Μπορείτε επίσης να δέχεστε αντικαταβολή." },
  { q: "Μπορώ να ακυρώσω όποτε θέλω;", a: "Ναι, χωρίς δέσμευση. Η σελίδα παραμένει online μέχρι το τέλος της περιόδου που έχετε πληρώσει." },
  { q: "Μπορώ να χρησιμοποιήσω δικό μου domain;", a: "Ναι, στα πακέτα Pro και Business. Το συνδέετε από τις ρυθμίσεις της σελίδας και σας δείχνουμε ακριβώς τι να αλλάξετε στον πάροχό σας." },
  { q: "Μπορώ να δοκιμάσω πριν πληρώσω;", a: "Βεβαίως. Φτιάχνετε και επεξεργάζεστε τη σελίδα σας δωρεάν. Πληρώνετε μόνο όταν θέλετε να βγει online." },
];

/** The hero's picture: a real template in a browser window, the editor's block list and a booking that just came in. */
function ProductShot({ templateId, t }: { templateId: string; t: (k: string, v?: Record<string, string | number>) => string }) {
  const blocks = [
    { icon: ImageIcon, label: t("Εικόνα με τίτλο") },
    { icon: UtensilsCrossed, label: t("Μενού") },
    { icon: CalendarCheck, label: t("Κρατήσεις") },
    { icon: MessageSquare, label: t("Επικοινωνία") },
  ];
  return (
    <figure className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <figcaption className="sr-only">{t("Ο editor της Monderna με ένα template εστιατορίου και μια νέα κράτηση")}</figcaption>
      <div aria-hidden className="overflow-hidden rounded-2xl border border-white/15 bg-[#140d2b] shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="ml-3 truncate rounded-md bg-white/[0.06] px-3 py-1 text-xs text-white/55">tolimani.cy</span>
        </div>
        <PagePreview src={`/templates/${templateId}/view`} aspect="aspect-[16/11]" />
      </div>

      <div aria-hidden className="absolute -left-6 top-16 hidden w-48 rounded-xl border border-white/15 bg-[#1b1236]/95 p-3 shadow-2xl backdrop-blur sm:block lg:-left-14">
        <p className="mb-2 px-1 text-xs font-semibold text-white/60">{t("Ενότητες")}</p>
        <ul className="space-y-1.5">
          {blocks.map((b, i) => (
            <li key={b.label} className={`flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${i === 2 ? "bg-purple-500/25 ring-1 ring-purple-300/50" : "bg-white/[0.05]"}`}>
              <GripVertical className="h-3.5 w-3.5 text-white/35" />
              <b.icon className="h-4 w-4 text-purple-200" />
              <span className="flex-1 truncate">{b.label}</span>
              {i === 2 ? <Plus className="h-3.5 w-3.5 text-white/70" /> : null}
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden className="absolute -bottom-6 -right-3 w-64 rounded-xl border border-white/15 bg-white p-4 text-neutral-900 shadow-2xl sm:-right-8">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold">{t("Νέα κράτηση")}</p>
            <p className="text-sm text-neutral-600">{t("Σάββατο, 20:30, 4 άτομα")}</p>
            <p className="mt-1 text-xs text-neutral-500">{t("Ελένη Χ., επιβεβαιώθηκε αυτόματα")}</p>
          </div>
        </div>
      </div>
    </figure>
  );
}

export default async function Home() {
  const t = await getT();
  const TEMPLATES = await sellableTemplates();
  const heroTemplate = TEMPLATES.find((x) => x.id === "restaurant") ?? TEMPLATES[0];
  return (
    <div className="mn-bg relative min-h-screen overflow-x-clip">
      <IntroSplash />
      <MarketingHeader />

      <main id="content" tabIndex={-1} className="outline-none">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="relative isolate">
          <GlowOrbs />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 pb-28 pt-16 md:pt-24 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-sm font-medium text-white/85">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                {t("Για επιχειρήσεις στην Κύπρο")}
              </p>
              <h1 id="hero-title" className="font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.3rem]">
                {t("Η ιστοσελίδα της επιχείρησής σας, με κρατήσεις και e‑shop, έτοιμη σήμερα.")}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
                {t("Διαλέξτε ένα από τα {n} templates, αλλάξτε κείμενα και φωτογραφίες με το ποντίκι και βγείτε online. Κρατήσεις, παραγγελίες και μηνύματα έρχονται σε ένα σημείο.", { n: TEMPLATES.length })}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <ButtonLink href="/signup" className="group px-7 py-3.5 text-base">
                  {t("Ξεκινήστε δωρεάν")}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </ButtonLink>
                <ButtonLink href="/templates" variant="secondary" className="px-7 py-3.5 text-base">
                  {t("Δείτε τα templates")}
                </ButtonLink>
              </div>
              <p className="mt-5 text-sm text-white/65">{t("Χωρίς κάρτα. Πληρώνετε μόνο όταν η σελίδα βγει online.")}</p>
            </div>
            {heroTemplate ? <ProductShot templateId={heroTemplate.id} t={t} /> : null}
          </div>
        </section>

        {/* What the website does */}
        <section aria-labelledby="jobs-title" className="relative border-y border-white/10 bg-white/[0.03] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="jobs-title" className="max-w-2xl font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              {t("Δεν είναι απλώς μια σελίδα. Δουλεύει για την επιχείρησή σας.")}
            </h2>
            <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {jobs.map((j) => (
                <div key={j.title}>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 shadow-lg shadow-purple-950/50">
                    <j.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold">{t(j.title)}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {j.points.map((p) => (
                      <li key={p} className="flex gap-2.5 text-[15px] leading-snug text-white/80">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden /> {t(p)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works: a real sequence, so it is numbered */}
        <section aria-labelledby="steps-title" className="relative py-24">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="steps-title" className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              {t("Από την ιδέα σε online σελίδα, σε ένα απόγευμα")}
            </h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="relative border-l-2 border-purple-400/40 pl-6">
                  <span className="font-display text-sm font-bold text-purple-200">{t("Βήμα {n}", { n: i + 1 })}</span>
                  <h3 className="mt-2 flex items-center gap-2.5 font-display text-xl font-bold">
                    <s.icon className="h-5 w-5 text-purple-200" aria-hidden /> {t(s.title)}
                  </h3>
                  <p className="mt-2 leading-relaxed text-white/75">{t(s.text)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Templates */}
        <section aria-labelledby="templates-title" className="relative py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="templates-title" className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{t("Templates για κάθε επιχείρηση")}</h2>
                <p className="mt-3 max-w-2xl text-lg text-white/75">{t("Κάθε template έχει πολλές σελίδες, αληθινά κείμενα και έτοιμα δείγματα, ώστε να δουλεύει από την πρώτη μέρα.")}</p>
              </div>
              <ButtonLink href="/templates" variant="secondary">
                {t("Όλα τα templates")}
              </ButtonLink>
            </div>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {TEMPLATES.slice(0, 6).map((tp) => (
                  <li key={tp.id}>
                    <Link href={`/templates/${tp.id}`} className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] transition hover:border-white/25">
                      <PagePreview src={`/templates/${tp.id}/view`} />
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-purple-200">{t(tp.category)}</span>
                          {tp.plan && tp.plan !== "basic" ? (
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white/75">{t("Πακέτο {plan}", { plan: PLANS[tp.plan].name })}</span>
                          ) : null}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold">{t(tp.name)}</h3>
                        <p className="mt-1 text-sm text-white/70">{t(tp.description)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" aria-labelledby="pricing-title" className="relative scroll-mt-20 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <h2 id="pricing-title" className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{t("Πακέτα για κάθε επιχείρηση")}</h2>
              <p className="mt-3 text-lg text-white/75">{t("Φτιάξτε τη σελίδα σας δωρεάν. Πληρώνετε μόνο όταν βγει online. Χωρίς δέσμευση.")}</p>
            </div>
            <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
              {PLAN_IDS.map((id) => {
                const plan = PLANS[id];
                const featured = id === "pro";
                const card = (
                  <div className={featured ? "flex h-full flex-col rounded-[calc(1.5rem-1px)] bg-[#150f2c] p-8" : "flex h-full flex-col rounded-3xl border border-white/15 bg-white/[0.05] p-8"}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                      {featured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1 text-xs font-bold">
                          <Crown className="h-3.5 w-3.5" aria-hidden /> {t("Δημοφιλές")}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-5 flex items-baseline gap-1">
                      <span className="font-display text-5xl font-extrabold tracking-tight">{plan.price}</span>
                      <span className="text-white/70">{t("/ μήνα")}</span>
                    </p>
                    <ul className="mt-8 flex-1 space-y-3">
                      {PLAN_FEATURES[id].map((x) => (
                        <li key={x} className="flex gap-3 text-[15px]">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden /> {t(x)}
                        </li>
                      ))}
                    </ul>
                    <ButtonLink href="/signup" variant={featured ? "primary" : "secondary"} className="mt-8 w-full py-3.5">
                      {t("Ξεκινήστε με το {plan}", { plan: plan.name })}
                    </ButtonLink>
                  </div>
                );
                return <div key={id} className="h-full">{featured ? <div className="mn-border mn-glow h-full">{card}</div> : card}</div>;
              })}
            </div>
            <p className="mt-8 text-sm text-white/65">{t("Οι τιμές είναι ανά ιστοσελίδα. Αλλάζετε πακέτο όποτε θέλετε.")}</p>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-title" className="relative py-24">
          <div className="mx-auto max-w-3xl px-6">
            <h2 id="faq-title" className="font-display text-4xl font-extrabold tracking-tight">{t("Συχνές ερωτήσεις")}</h2>
            <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/15 bg-white/[0.04]">
              {faqs.map((f) => (
                <details key={f.q} className="group p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded font-semibold">
                    {t(f.q)}
                    <Plus className="h-5 w-5 shrink-0 text-purple-200 transition group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="mt-3 leading-relaxed text-white/75">{t(f.a)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section aria-labelledby="cta-title" className="relative isolate overflow-hidden py-28">
          <Particles count={16} />
          <div className="relative mx-auto max-w-3xl px-6 text-center">
            <h2 id="cta-title" className="font-display text-4xl font-extrabold tracking-tight md:text-6xl">{t("Η επόμενη κράτησή σας μπορεί να έρθει απόψε.")}</h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/75">{t("Φτιάξτε τη σελίδα σας τώρα και βγείτε online όταν είστε έτοιμοι.")}</p>
            <ButtonLink href="/signup" className="group mt-10 px-8 py-4 text-base">
              {t("Ξεκινήστε δωρεάν")}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </ButtonLink>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}

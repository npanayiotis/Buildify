import Link from "next/link";
import { ArrowRight, Check, Globe, LayoutTemplate, MousePointerClick, Rocket, Smartphone, Inbox, Palette } from "lucide-react";
import { ButtonLink, Card, PagePreview } from "@/components/ui";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { env } from "@/lib/env";
import { TEMPLATES } from "@/templates";

const steps = [
  { icon: LayoutTemplate, title: "Επιλέξτε template", text: "Έτοιμα σχέδια για εστιατόρια, επιχειρήσεις, γυμναστήρια, ιατρεία και άλλα." },
  { icon: MousePointerClick, title: "Αλλάξτε ό,τι θέλετε", text: "Κείμενα, φωτογραφίες, χρώματα και ενότητες, με drag & drop και ζωντανή προεπισκόπηση." },
  { icon: Rocket, title: "Βγείτε online", text: "Με ένα κλικ η σελίδα σας ανεβαίνει, με δικό σας domain αν θέλετε." },
];

const features = [
  { icon: Smartphone, title: "Τέλεια σε κινητό", text: "Κάθε template προσαρμόζεται αυτόματα σε κινητό και tablet." },
  { icon: Palette, title: "Το δικό σας στυλ", text: "Χρώματα, γραμματοσειρές και λογότυπο αλλάζουν σε όλη τη σελίδα με μία κίνηση." },
  { icon: Globe, title: "Δικό σας domain", text: "Συνδέστε το www.epixeirisi.com σας, με δωρεάν SSL." },
  { icon: Inbox, title: "Φόρμες επικοινωνίας", text: "Τα μηνύματα των πελατών σας έρχονται κατευθείαν στο dashboard σας." },
];

const faqs = [
  { q: "Χρειάζομαι γνώσεις προγραμματισμού;", a: "Όχι. Ό,τι βλέπετε το αλλάζετε με κλικ, όπως σε ένα έγγραφο." },
  { q: "Μπορώ να ακυρώσω όποτε θέλω;", a: "Ναι, χωρίς δέσμευση. Η σελίδα παραμένει online μέχρι το τέλος της περιόδου που έχετε πληρώσει." },
  { q: "Μπορώ να χρησιμοποιήσω δικό μου domain;", a: "Ναι. Το συνδέετε από τις ρυθμίσεις της σελίδας και σας δείχνουμε ακριβώς τι να αλλάξετε στον πάροχό σας." },
  { q: "Μπορώ να δοκιμάσω πριν πληρώσω;", a: "Βεβαίως. Φτιάχνετε και επεξεργάζεστε τη σελίδα σας δωρεάν. Πληρώνετε μόνο όταν θέλετε να βγει online." },
];

export default function Home() {
  return (
    <div className="bg-white">
      <MarketingHeader />

      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[600px] bg-[radial-gradient(60%_60%_at_50%_0%,#e0e7ff,transparent)]" />
        <div className="mx-auto max-w-6xl px-6 pb-16 pt-20 text-center md:pt-28">
          <p className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-indigo-700 ring-1 ring-indigo-100">
            Νέο · 6 επαγγελματικά templates
          </p>
          <h1 className="mx-auto max-w-4xl font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-zinc-900 md:text-7xl">
            Η ιστοσελίδα της επιχείρησής σας, <span className="text-indigo-600">έτοιμη σε λίγα λεπτά</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600">
            Επιλέξτε ένα template, αλλάξτε κείμενα και φωτογραφίες με drag &amp; drop και βγείτε online με το δικό σας domain.
            Χωρίς προγραμματιστή.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/signup" className="px-6 py-3 text-base">
              Ξεκινήστε δωρεάν <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/templates" variant="secondary" className="px-6 py-3 text-base">
              Δείτε τα templates
            </ButtonLink>
          </div>
          <p className="mt-4 text-sm text-zinc-500">Δεν χρειάζεται κάρτα για να ξεκινήσετε.</p>
        </div>

        <div className="mx-auto grid max-w-6xl gap-5 px-6 pb-24 md:grid-cols-3">
          {TEMPLATES.slice(0, 3).map((t) => (
            <Link key={t.id} href={`/templates/${t.id}`} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg shadow-zinc-200/60 transition hover:-translate-y-1">
              <PagePreview src={`/templates/${t.id}/view`} />
              <div className="border-t border-zinc-100 px-4 py-3 text-left text-sm font-semibold">{t.name}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-zinc-100 bg-zinc-50 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center font-display text-3xl font-extrabold tracking-tight md:text-4xl">Τρία βήματα. Αυτό είναι όλο.</h2>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Card key={s.title} className="p-7">
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-600 text-white">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-zinc-400">Βήμα {i + 1}</span>
                </div>
                <h3 className="font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-zinc-600">{s.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Templates για κάθε επιχείρηση</h2>
              <p className="mt-3 text-lg text-zinc-600">Κάθε template έχει πολλές σελίδες και είναι έτοιμο να το κάνετε δικό σας.</p>
            </div>
            <ButtonLink href="/templates" variant="secondary">
              Όλα τα templates <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.map((t) => (
              <Link key={t.id} href={`/templates/${t.id}`} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:shadow-xl">
                <PagePreview src={`/templates/${t.id}/view`} />
                <div className="p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">{t.category}</div>
                  <div className="mt-1 font-display text-lg font-bold">{t.name}</div>
                  <p className="mt-1 text-sm text-zinc-600">{t.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-zinc-950 py-24 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-4">
          {features.map((f) => (
            <div key={f.title}>
              <f.icon className="h-7 w-7 text-indigo-400" />
              <h3 className="mt-4 font-display text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-zinc-400">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Μία απλή τιμή</h2>
          <p className="mt-3 text-lg text-zinc-600">Φτιάξτε τη σελίδα σας δωρεάν. Πληρώνετε μόνο όταν βγει online.</p>
          <Card className="mx-auto mt-12 max-w-md p-8 text-left ring-2 ring-indigo-600">
            <div className="text-sm font-semibold text-indigo-600">Ανά ιστοσελίδα</div>
            <div className="mt-2 font-display text-5xl font-extrabold tracking-tight">{env.priceLabel}</div>
            <ul className="mt-8 space-y-3 text-zinc-700">
              {[
                "Όλα τα templates και οι ενότητες",
                "Απεριόριστες σελίδες και αλλαγές",
                "Δικό σας domain με SSL",
                "Φόρμα επικοινωνίας με μηνύματα στο dashboard",
                "Γρήγορη φιλοξενία σε παγκόσμιο CDN",
                "Ακύρωση όποτε θέλετε",
              ].map((x) => (
                <li key={x} className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" /> {x}
                </li>
              ))}
            </ul>
            <ButtonLink href="/signup" className="mt-8 w-full py-3">
              Ξεκινήστε δωρεάν
            </ButtonLink>
          </Card>
        </div>
      </section>

      <section className="border-t border-zinc-100 bg-zinc-50 py-24">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-center font-display text-3xl font-extrabold tracking-tight">Συχνές ερωτήσεις</h2>
          <div className="mt-10 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                  {f.q}
                  <span className="text-xl text-zinc-400 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-zinc-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}

import { ArrowRight, BadgeEuro, BarChart3, Briefcase, Calculator, Handshake, Headset, Link2, Megaphone, Palette, Printer, Repeat, Users } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { DEFAULT_RATE, HOLD_DAYS, MIN_PAYOUT } from "@/lib/partners";
import { PLANS } from "@/lib/plans";
import { EarningsCalculator } from "./calculator";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Πρόγραμμα συνεργατών Syrvane: 20% κάθε μήνα"),
    description: t("Για λογιστές, τυπογραφεία, γραφικούς σχεδιαστές και συμβούλους: προτείνετε τη Syrvane στους πελάτες σας και κερδίστε 20% από κάθε πληρωμή τους."),
    alternates: { canonical: "/partners" },
  };
}

/** The partner programme for people who already advise small businesses, and its terms. */
export default async function PartnersPage() {
  const t = await getT();
  const min = `€${MIN_PAYOUT / 100}`;
  const steps = [
    { icon: Users, title: t("Γίνεστε συνεργάτης"), text: t("Δωρεάν, με τον ίδιο λογαριασμό Syrvane. Παίρνετε αμέσως τον προσωπικό σας σύνδεσμο.") },
    { icon: Link2, title: t("Μοιράζεστε τον σύνδεσμο"), text: t("Στους πελάτες σας, στο email, στο site ή στις κάρτες σας. Όποιος γραφτεί από αυτόν μετράει για εσάς, και για 90 μέρες αν επιτρέψει να το θυμόμαστε.") },
    { icon: Repeat, title: t("Κερδίζετε κάθε μήνα"), text: t("{rate}% από κάθε πληρωμή συνδρομής του πελάτη, χωρίς ΦΠΑ, για όσο μένει συνδρομητής.", { rate: DEFAULT_RATE }) },
    { icon: BadgeEuro, title: t("Πληρώνεστε με μεταφορά"), text: t("Μία φορά τον μήνα, στο IBAN σας, όταν το υπόλοιπο φτάσει τα {min}.", { min }) },
  ];
  const terms = [
    t("Το πρόγραμμα είναι δωρεάν. Γίνεστε συνεργάτης από τον λογαριασμό σας, στη σελίδα «Συνεργάτες»."),
    t("Ένας πελάτης μετράει για εσάς αν δημιουργήσει λογαριασμό αφού ανοίξει τον σύνδεσμό σας και δεν είχε ήδη λογαριασμό: στην ίδια επίσκεψη πάντα, και μέσα σε 90 μέρες από τον ίδιο browser αν επέτρεψε το cookie που το θυμάται. Ο νόμος δεν μας επιτρέπει να βάλουμε αυτό το cookie χωρίς τη συγκατάθεσή του."),
    t("Κερδίζετε {rate}% από το ποσό χωρίς ΦΠΑ κάθε πληρωμής συνδρομής του πελάτη, μηνιαίας ή ετήσιας, για όσο είναι συνδρομητής. Δεν περιλαμβάνονται οι προμήθειες e-shop και οι εφάπαξ υπηρεσίες.", { rate: DEFAULT_RATE }),
    t("Κάθε ποσό μένει σε αναμονή {days} μέρες από την πληρωμή. Αν ο πελάτης πάρει πίσω τα χρήματα ή αμφισβητήσει τη χρέωση, το αντίστοιχο ποσό ακυρώνεται ή μειώνεται. Αν σας έχει ήδη πληρωθεί, αφαιρείται από την επόμενη πληρωμή σας. Σας ενημερώνουμε με email.", { days: HOLD_DAYS }),
    t("Πληρώνουμε μία φορά τον μήνα, όταν το ποσό προς πληρωμή φτάσει τα {min}: αυτόματα μέσω Stripe, αν συνδέσετε δωρεάν λογαριασμό Stripe, αλλιώς με τραπεζική μεταφορά στο IBAN σας. Μικρότερα ποσά μεταφέρονται στον επόμενο μήνα.", { min }),
    t("Όταν προτείνετε τη Syrvane δημόσια ή σε πελάτες σας (social media, email, ιστοσελίδα), λέτε καθαρά ότι είστε συνεργάτης και παίρνετε προμήθεια, όπως ορίζει ο νόμος για τη διαφήμιση. Τα έτοιμα κείμενα στη σελίδα «Συνεργάτες» το λένε ήδη."),
    t("Δεν μετράνε οι δικές σας σελίδες και οι λογαριασμοί που φτιάχνετε για τον εαυτό σας. Δεν επιτρέπεται spam, διαφήμιση με το όνομα Syrvane στις αναζητήσεις Google ή παραπλανητικές υποσχέσεις."),
    t("Τα κέρδη είναι δικό σας εισόδημα και τα δηλώνετε εσείς. Αν χρειάζεται, μας στέλνετε τιμολόγιο ή απόδειξη για κάθε πληρωμή."),
    t("Μπορούμε να αλλάξουμε τους όρους με ειδοποίηση 30 ημερών, ή να διακόψουμε τη συνεργασία σε περίπτωση κατάχρησης. Τα κέρδη που έχουν ήδη γίνει προς πληρωμή σάς πληρώνονται."),
  ];
  const audiences = [
    { icon: Calculator, title: t("Λογιστές και λογιστικά γραφεία"), text: t("Κάθε πελάτης σας είναι μια μικρή επιχείρηση που χρειάζεται ιστοσελίδα. Τους δίνετε μια λύση που εμπιστεύεστε.") },
    { icon: Palette, title: t("Γραφίστες και web designers"), text: t("Φτιάχνετε λογότυπο ή κάρτες; Προτείνετε τη σελίδα μαζί, χωρίς να τη στήνετε και να τη συντηρείτε εσείς.") },
    { icon: Printer, title: t("Τυπογραφεία"), text: t("Μαζί με τις κάρτες και τα φυλλάδια, ο πελάτης παίρνει και ιστοσελίδα με QR code για τη βιτρίνα του.") },
    { icon: Briefcase, title: t("Σύμβουλοι και επαγγελματίες"), text: t("Σύμβουλοι επιχειρήσεων, ασφαλιστές, πωλητές: όποιος μιλά κάθε μέρα με ιδιοκτήτες μικρών επιχειρήσεων.") },
  ];
  const offer = [
    { icon: Link2, title: t("Ο δικός σας σύνδεσμος"), text: t("Με το όνομά σας: όποιος τον ανοίγει βλέπει «Σας το συστήνει» και το όνομά σας.") },
    { icon: Megaphone, title: t("Έτοιμο υλικό"), text: t("Κείμενα για email, social media και WhatsApp με τον σύνδεσμό σας μέσα, και QR code για εκτύπωση.") },
    { icon: BarChart3, title: t("Πίνακας κερδών"), text: t("Βλέπετε σε πραγματικό χρόνο εγγραφές, πελάτες που πληρώνουν και κέρδη.") },
    { icon: Headset, title: t("Εμείς κάνουμε τη δουλειά"), text: t("Το στήσιμο, την υποστήριξη και τις απορίες των πελατών τα αναλαμβάνουμε εμείς, στα ελληνικά.") },
  ];
  const faqs = [
    { q: t("Πρέπει να πουλήσω κάτι ή να στήνω σελίδες;"), a: t("Όχι. Προτείνετε τη Syrvane και μοιράζεστε τον σύνδεσμό σας. Ο πελάτης γράφεται μόνος του, και αν θέλει, τη στήνουμε εμείς για αυτόν.") },
    { q: t("Πληρώνει ο πελάτης περισσότερο επειδή ήρθε από εμένα;"), a: t("Όχι. Η τιμή είναι ακριβώς η ίδια. Η προμήθειά σας βγαίνει από το δικό μας μερίδιο.") },
    { q: t("Τι γίνεται αν ο πελάτης ακυρώσει;"), a: t("Σταματούν τα κέρδη από αυτόν τον πελάτη. Ό,τι έχει ήδη γίνει προς πληρωμή σάς πληρώνεται.") },
    { q: t("Χρειάζομαι εταιρεία;"), a: t("Όχι. Αρκεί ένας τραπεζικός λογαριασμός. Τα κέρδη τα δηλώνετε εσείς ως εισόδημα, και αν χρειάζεται μας στέλνετε τιμολόγιο ή απόδειξη.") },
    { q: t("Πρέπει να λέω ότι είμαι συνεργάτης;"), a: t("Ναι. Όταν προτείνετε τη Syrvane δημόσια ή σε πελάτες σας, λέτε ότι είστε συνεργάτης και παίρνετε προμήθεια. Είναι υποχρέωση από τον νόμο και χτίζει εμπιστοσύνη. Τα έτοιμα κείμενα το λένε ήδη.") },
  ];
  const calcPlans = (["basic", "pro", "business"] as const).map((id) => ({ id, name: t(PLANS[id].name), monthly: PLANS[id].monthly }));
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="outline-none">
        <section className="mx-auto max-w-4xl px-6 py-16 text-center md:py-24">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] md:text-6xl">{t("Κερδίστε 20% κάθε μήνα, για κάθε πελάτη που μας φέρνετε")}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/75">
            {t("Για λογιστές, τυπογραφεία, γραφικούς σχεδιαστές και συμβούλους που βοηθούν ήδη μικρές επιχειρήσεις. Εσείς προτείνετε, εμείς στήνουμε και υποστηρίζουμε.")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/signup?next=/dashboard/partner">
              {t("Γίνετε συνεργάτης")} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/login?next=/dashboard/partner" variant="secondary">
              {t("Έχω ήδη λογαριασμό")}
            </ButtonLink>
          </div>
        </section>

        <section aria-labelledby="who-title" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="who-title" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">{t("Για ποιους είναι")}</h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((a) => (
              <li key={a.title} className="rounded-2xl border border-white/12 bg-white/[0.05] p-6">
                <a.icon className="h-6 w-6 text-violet-deep" aria-hidden />
                <h3 className="mt-3 font-display text-lg font-bold">{a.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{a.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="how-title" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">{t("Πώς δουλεύει")}</h2>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-white/12 bg-white/[0.05] p-6">
                <span className="font-display text-sm font-bold text-violet-deep">{t("Βήμα {n}", { n: i + 1 })}</span>
                <h3 className="mt-2 flex items-center gap-2 font-display text-lg font-bold">
                  <s.icon className="h-5 w-5 text-violet-deep" aria-hidden /> {s.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="offer-title" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="offer-title" className="flex items-center gap-3 font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">
            <Handshake className="h-8 w-8 text-violet-deep" aria-hidden /> {t("Τι σας δίνουμε")}
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {offer.map((o) => (
              <li key={o.title} className="rounded-2xl border border-white/12 bg-white/[0.05] p-6">
                <o.icon className="h-6 w-6 text-violet-deep" aria-hidden />
                <h3 className="mt-3 font-display text-lg font-bold">{o.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{o.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="calc-title" className="mx-auto max-w-4xl px-6 pb-20">
          <h2 id="calc-title" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">{t("Πόσα μπορείτε να κερδίσετε")}</h2>
          <div className="mt-6">
            <EarningsCalculator plans={calcPlans} rate={DEFAULT_RATE} vat={0.19} />
          </div>
        </section>

        <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-6 pb-20">
          <h2 id="faq-title" className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Συχνές ερωτήσεις")}</h2>
          <div className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/12 bg-white/[0.04]">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">
                  <span className="mr-2 inline-block transition group-open:rotate-90" aria-hidden>›</span>
                  {f.q}
                </summary>
                <p className="mt-2 leading-relaxed text-white/75">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/signup?next=/dashboard/partner">
              {t("Γίνετε συνεργάτης")} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </section>

        <section id="terms" aria-labelledby="terms-title" className="mx-auto max-w-3xl scroll-mt-24 px-6 pb-24">
          <h2 id="terms-title" className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Όροι του προγράμματος")}</h2>
          <ol className="mt-6 list-decimal space-y-3 pl-5 leading-relaxed text-white/80">
            {terms.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

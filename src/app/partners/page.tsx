import { ArrowRight, BadgeEuro, Link2, Repeat, Users } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { DEFAULT_RATE, HOLD_DAYS, MIN_PAYOUT } from "@/lib/partners";
import { formatEuro, PLANS } from "@/lib/plans";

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
    { icon: Link2, title: t("Μοιράζεστε τον σύνδεσμο"), text: t("Στους πελάτες σας, στο email, στο site ή στις κάρτες σας. Όποιος γραφτεί από αυτόν μέσα σε 90 μέρες μετράει για εσάς.") },
    { icon: Repeat, title: t("Κερδίζετε κάθε μήνα"), text: t("{rate}% από κάθε πληρωμή συνδρομής του πελάτη, χωρίς ΦΠΑ, για όσο μένει συνδρομητής.", { rate: DEFAULT_RATE }) },
    { icon: BadgeEuro, title: t("Πληρώνεστε με μεταφορά"), text: t("Μία φορά τον μήνα, στο IBAN σας, όταν το υπόλοιπο φτάσει τα {min}.", { min }) },
  ];
  const terms = [
    t("Το πρόγραμμα είναι δωρεάν. Γίνεστε συνεργάτης από τον λογαριασμό σας, στη σελίδα «Συνεργάτες»."),
    t("Ένας πελάτης μετράει για εσάς αν δημιουργήσει λογαριασμό μέσα σε 90 μέρες αφού ανοίξει τον σύνδεσμό σας, από τον ίδιο browser, και δεν είχε ήδη λογαριασμό."),
    t("Κερδίζετε {rate}% από το ποσό χωρίς ΦΠΑ κάθε πληρωμής συνδρομής του πελάτη, μηνιαίας ή ετήσιας, για όσο είναι συνδρομητής. Δεν περιλαμβάνονται οι προμήθειες e-shop και οι εφάπαξ υπηρεσίες.", { rate: DEFAULT_RATE }),
    t("Κάθε ποσό μένει σε αναμονή {days} μέρες από την πληρωμή. Αν ο πελάτης πάρει πίσω τα χρήματα ή αμφισβητήσει τη χρέωση, το αντίστοιχο ποσό ακυρώνεται ή μειώνεται. Αν σας έχει ήδη πληρωθεί, αφαιρείται από την επόμενη πληρωμή σας. Σας ενημερώνουμε με email.", { days: HOLD_DAYS }),
    t("Πληρώνουμε μία φορά τον μήνα, όταν το ποσό προς πληρωμή φτάσει τα {min}: αυτόματα μέσω Stripe, αν συνδέσετε δωρεάν λογαριασμό Stripe, αλλιώς με τραπεζική μεταφορά στο IBAN σας. Μικρότερα ποσά μεταφέρονται στον επόμενο μήνα.", { min }),
    t("Δεν μετράνε οι δικές σας σελίδες και οι λογαριασμοί που φτιάχνετε για τον εαυτό σας. Δεν επιτρέπεται spam, διαφήμιση με το όνομα Syrvane στις αναζητήσεις Google ή παραπλανητικές υποσχέσεις."),
    t("Τα κέρδη είναι δικό σας εισόδημα και τα δηλώνετε εσείς. Αν χρειάζεται, μας στέλνετε τιμολόγιο ή απόδειξη για κάθε πληρωμή."),
    t("Μπορούμε να αλλάξουμε τους όρους με ειδοποίηση 30 ημερών, ή να διακόψουμε τη συνεργασία σε περίπτωση κατάχρησης. Τα κέρδη που έχουν ήδη γίνει προς πληρωμή σάς πληρώνονται."),
  ];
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
          <p className="mt-6 text-sm text-white/60">{t("Παράδειγμα: 10 πελάτες στο πακέτο Επιχείρηση ({price} τον μήνα) σας φέρνουν περίπου {earn} κάθε μήνα.", { price: PLANS.pro.price, earn: formatEuro(Math.floor((PLANS.pro.monthly / 1.19) * (DEFAULT_RATE / 100) * 10 / 100) * 100) })}</p>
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

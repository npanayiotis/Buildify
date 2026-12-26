import Link from "next/link";
import { ArrowRight, Ban, BadgeEuro, CalendarCheck, Globe, Handshake, Headset, Inbox, QrCode, ShieldCheck, ShoppingBag, UserCheck } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink } from "@/components/ui";
import { getLocale, getT } from "@/lib/i18n/server";
import { companyInfo } from "@/lib/legal/company";
import { PLANS, SETUP_FROM } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Ποιοι είμαστε"),
    description: t("Η Syrvane είναι μια πλατφόρμα από την Κύπρο για τις μικρές επιχειρήσεις: ιστοσελίδα, ραντεβού, e-shop και πελάτες σε ένα μέρος, στα ελληνικά."),
    alternates: { canonical: "/about" },
  };
}

/** Who Syrvane is, what it offers and how it works, with the provider's legal details. */
export default async function AboutPage() {
  const [t, locale, templates] = await Promise.all([getT(), getLocale(), sellableTemplates()]);
  const info = companyInfo(locale);
  const named = Boolean(process.env.LEGAL_COMPANY_NAME?.trim());
  const offer = [
    { icon: Globe, title: t("Ιστοσελίδα από έτοιμο σχέδιο"), text: t("{n} templates για διαφορετικά επαγγέλματα, με σελίδες, κείμενα και φωτογραφίες. Τα αλλάζετε μόνοι σας, από υπολογιστή ή κινητό.", { n: templates.length }), href: "/templates" },
    { icon: CalendarCheck, title: t("Ραντεβού και κρατήσεις"), text: t("Οι πελάτες κλείνουν μόνο ελεύθερες ώρες, εσείς εγκρίνετε, κι εκείνοι παίρνουν υπενθύμιση."), href: "/help/bookings" },
    { icon: ShoppingBag, title: t("E-shop"), text: t("Προϊόντα, καλάθι, κουπόνια και μεταφορικά, με πληρωμές κατευθείαν στον λογαριασμό σας."), href: "/help/shop" },
    { icon: Inbox, title: t("Πελάτες και μηνύματα"), text: t("Κάθε μήνυμα, κράτηση και παραγγελία σε ένα μέρος, με ειδοποίηση."), href: "/help/messages" },
    { icon: QrCode, title: t("Εργαλεία για περισσότερους πελάτες"), text: t("QR code, κουμπί για κριτικές Google, «Ανοιχτά τώρα» στο ωράριο και μοίρασμα σε WhatsApp."), href: "/help/more-customers" },
    { icon: Headset, title: t("Τη στήνουμε για εσάς"), text: t("Με την επιλογή «Με εκπρόσωπο», από {setup} εφάπαξ, στήνουμε τη σελίδα με τα δικά σας κείμενα και φωτογραφίες.", { setup: SETUP_FROM }), href: "/contact?topic=setup" },
  ];
  const ways = [
    { icon: BadgeEuro, title: t("Καθαρές τιμές"), text: t("Από {price} τον μήνα, τελική τιμή. Χωρίς κόστος κατασκευής και χωρίς κρυφές χρεώσεις.", { price: PLANS.basic.price }) },
    { icon: ShieldCheck, title: t("Τα δεδομένα σας μένουν δικά σας"), text: t("Servers στην Ευρώπη. Κατεβάζετε πελάτες, παραγγελίες και κρατήσεις όποτε θέλετε, και δεν πουλάμε ποτέ δεδομένα.") },
    { icon: UserCheck, title: t("Άνθρωποι, όχι ρομπότ"), text: t("Υποστήριξη στα ελληνικά από ανθρώπους, με απάντηση σε μία εργάσιμη.") },
    { icon: ArrowRight, title: t("Χωρίς δέσμευση"), text: t("Ακυρώνετε όποτε θέλετε. Μέσα σε 14 μέρες από την πρώτη πληρωμή σας επιστρέφουμε όλα τα χρήματα.") },
  ];
  const nots = [
    t("Δεν φτιάχνουμε ιστοσελίδες ή εφαρμογές κατά παραγγελία: η Syrvane είναι πλατφόρμα με έτοιμα σχέδια που προσαρμόζετε."),
    t("Δεν πουλάμε domains και δεν παίρνουμε προμήθεια από καμία εταιρεία domain ή φιλοξενίας."),
    t("Δεν υποσχόμαστε πρώτες θέσεις στο Google: κανείς δεν μπορεί. Σας δίνουμε όμως όλα όσα χρειάζονται τεχνικά."),
  ];
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="outline-none">
        <section className="mx-auto max-w-3xl px-6 pb-12 pt-16 md:pt-24">
          <h1 className="font-display text-4xl font-bold tracking-[-0.04em] md:text-6xl">{t("Ποιοι είμαστε")}</h1>
          <p className="mt-5 text-xl leading-relaxed text-white/85">
            {t("Η Syrvane είναι μια πλατφόρμα από την Κύπρο για τις μικρές επιχειρήσεις: ιστοσελίδα, ραντεβού, e-shop και πελάτες σε ένα μέρος, στα ελληνικά.")}
          </p>
          <p className="mt-5 leading-relaxed text-white/75">
            {t("Οι περισσότερες επιχειρήσεις στην Κύπρο είναι μικρές: ένα κομμωτήριο, μια ταβέρνα, ένα λογιστικό γραφείο. Χρειάζονται μια σελίδα που δουλεύει και φέρνει πελάτες, όχι ένα έργο που κοστίζει χιλιάδες και μετά μένει ξεχασμένο. Γι' αυτό η Syrvane δίνει έτοιμα σχέδια για κάθε επάγγελμα, που τα αλλάζετε μόνοι σας, με μια μηνιαία συνδρομή.")}
          </p>
        </section>

        <section aria-labelledby="offer-title" className="mx-auto max-w-6xl px-6 pb-16">
          <h2 id="offer-title" className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Τι προσφέρουμε")}</h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offer.map((o) => (
              <li key={o.title}>
                <Link href={o.href} className="group block h-full rounded-2xl border border-white/12 bg-white/[0.05] p-6 transition hover:border-white/30 hover:bg-white/[0.08]">
                  <o.icon className="h-6 w-6 text-violet-deep" aria-hidden />
                  <h3 className="mt-3 font-display text-lg font-bold">{o.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/75">{o.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-6 pb-16">
          <h2 id="how-title" className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Πώς δουλεύουμε")}</h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ways.map((w) => (
              <li key={w.title} className="rounded-2xl border border-white/12 bg-white/[0.05] p-6">
                <w.icon className="h-6 w-6 text-violet-deep" aria-hidden />
                <h3 className="mt-3 font-display text-lg font-bold">{w.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{w.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="not-title" className="mx-auto max-w-3xl px-6 pb-16">
          <h2 id="not-title" className="flex items-center gap-3 font-display text-3xl font-bold tracking-[-0.04em]">
            <Ban className="h-7 w-7 text-violet-deep" aria-hidden /> {t("Τι δεν κάνουμε")}
          </h2>
          <ul className="mt-6 list-disc space-y-2 pl-5 leading-relaxed text-white/80">
            {nots.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="partner-title" className="mx-auto max-w-3xl px-6 pb-16">
          <div className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-white/[0.05] p-6 sm:flex-row sm:items-center">
            <Handshake className="h-8 w-8 shrink-0 text-violet-deep" aria-hidden />
            <div className="min-w-0 flex-1">
              <h2 id="partner-title" className="font-display text-xl font-bold">{t("Συνεργαστείτε μαζί μας")}</h2>
              <p className="mt-1 text-white/75">{t("Λογιστές, γραφίστες, τυπογραφεία και σύμβουλοι κερδίζουν 20% κάθε μήνα για κάθε πελάτη που μας φέρνουν.")}</p>
            </div>
            <ButtonLink href="/partners" variant="secondary">{t("Γίνετε συνεργάτης")}</ButtonLink>
          </div>
        </section>

        <section aria-labelledby="company-title" className="mx-auto max-w-3xl px-6 pb-24">
          <h2 id="company-title" className="font-display text-2xl font-bold">{t("Στοιχεία παρόχου")}</h2>
          <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-white/80 sm:grid-cols-[auto_1fr]">
            {named ? (
              <>
                <dt className="font-semibold text-white">{t("Πάροχος")}</dt>
                <dd>{info.company}</dd>
                <dt className="font-semibold text-white">{t("Διεύθυνση")}</dt>
                <dd>{info.address}</dd>
                {process.env.LEGAL_COMPANY_REG?.trim() ? (
                  <>
                    <dt className="font-semibold text-white">{t("Αρ. εγγραφής")}</dt>
                    <dd>{info.reg}</dd>
                  </>
                ) : null}
                {process.env.LEGAL_COMPANY_VAT?.trim() ? (
                  <>
                    <dt className="font-semibold text-white">{t("ΑΦΜ/ΦΠΑ")}</dt>
                    <dd>{info.vat}</dd>
                  </>
                ) : null}
              </>
            ) : null}
            <dt className="font-semibold text-white">{t("Email")}</dt>
            <dd>
              <a href={`mailto:${info.email}`} className="text-violet-deep hover:underline">{info.email}</a>
            </dd>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/signup">{t("Ξεκινήστε δωρεάν")}</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">{t("Μιλήστε μαζί μας")}</ButtonLink>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

import Link from "next/link";
import { professionForTemplate } from "@/lib/professions";
import {
  ArrowRight, BadgeEuro, BookOpen, CreditCard, Headset, Repeat, SlidersHorizontal, Sparkles, UserPlus, Bell, Briefcase, Camera, CalendarCheck, CheckCircle2, Crown, Dumbbell, GripVertical, HandCoins, Hotel, Image as ImageIcon,
  LayoutTemplate, MessageSquare, MousePointerClick, Plus, Rocket, Scissors, Search, ServerCog, ShieldCheck, ShoppingBag, Stethoscope, UtensilsCrossed,
} from "lucide-react";
import { GlowOrbs, Particles } from "@/components/effects";
import { SiteIntro } from "@/components/scene3d";
import { HeroScene } from "@/components/hero-scene";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { ButtonLink, PagePreview } from "@/components/ui";
import { PricingCards } from "@/components/pricing";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { formatEuro, monthlyEquivalent, PLAN_FEATURES, PLAN_IDS, PLANS, PRICE_VARS, SETUP_FROM } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";

export const metadata = { alternates: { canonical: "/" } };

/** Starting price of a site built by a Syrvane representative (one-off). */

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

/** Who it's for: each card opens the template made for that kind of business. */
const audiences = [
  { icon: UtensilsCrossed, title: "Εστιατόρια και καφέ", text: "Μενού, ωράριο, κρατήσεις τραπεζιών", template: "restaurant" },
  { icon: Scissors, title: "Κομμωτήρια και ομορφιά", text: "Τιμοκατάλογος και ραντεβού online", template: "salon" },
  { icon: Stethoscope, title: "Ιατρεία και υγεία", text: "Υπηρεσίες, ιατρός, ραντεβού", template: "medical" },
  { icon: ShoppingBag, title: "Καταστήματα", text: "E-shop με μεγέθη, κουπόνια, κάρτα", template: "shop" },
  { icon: Briefcase, title: "Επαγγελματίες και γραφεία", text: "Υπηρεσίες, ομάδα, φόρμα επικοινωνίας", template: "business" },
  { icon: Hotel, title: "Φιλοξενία", text: "Δωμάτια, παροχές, αιτήματα κράτησης", template: "hotel" },
  { icon: Dumbbell, title: "Γυμναστήρια και μαθήματα", text: "Πρόγραμμα, συνδρομές, δοκιμαστικό", template: "gym" },
  { icon: Camera, title: "Φωτογράφοι και δημιουργοί", text: "Portfolio για τη δουλειά σας", template: "portfolio" },
];

/** Plain promises that matter to a small business, each one true for every plan. */
const promises = [
  { icon: BadgeEuro, title: "Χωρίς κόστος κατασκευής", text: "Μόνο μια μικρή μηνιαία συνδρομή. Η σελίδα φτιάχνεται δωρεάν." },
  { icon: HandCoins, title: "Τα χρήματα πάνε σε εσάς", text: "Οι πληρωμές με κάρτα μπαίνουν απευθείας στον λογαριασμό σας. Στο e-shop κρατάμε μόνο 1%." },
  { icon: ShieldCheck, title: "Χωρίς δέσμευση", text: "Ακυρώνετε όποτε θέλετε και κατεβάζετε όλα τα δεδομένα σας." },
  { icon: ServerCog, title: "Δεδομένα στην Ευρώπη", text: "Πλατφόρμα και βάση δεδομένων στη Φρανκφούρτη, γρήγορο δίκτυο και ασφαλής σύνδεση (https), χωρίς να ασχοληθείτε με τίποτα." },
];

/** The paid part of the journey, step by step. */
const billingSteps = [
  { icon: UserPlus, title: "Δωρεάν λογαριασμός", text: "Φτιάχνετε λογαριασμό και τη σελίδα σας χωρίς κάρτα, όσο χρόνο θέλετε." },
  { icon: CreditCard, title: "Δωρεάν εβδομάδα, μετά πακέτο", text: "Βγάζετε τη σελίδα online δωρεάν για 7 μέρες. Για να μείνει online, διαλέγετε πακέτο, μηνιαία ή ετήσια χρέωση, και πληρώνετε με κάρτα στη σελίδα του Stripe." },
  { icon: Repeat, title: "Αυτόματη ανανέωση", text: "Η κάρτα χρεώνεται αυτόματα κάθε μήνα ή χρόνο και το τιμολόγιο έρχεται στο email σας." },
  { icon: SlidersHorizontal, title: "Αλλαγές όποτε θέλετε", text: "Αλλάζετε πακέτο ή κάρτα με ένα κλικ, ή ακυρώνετε. Σας ειδοποιούμε πριν σταματήσει οτιδήποτε." },
];

/** Honest comparison with the usual ways to get a website ("usually", not about any one company). */
const compareRows = ["Για να ξεκινήσετε", "Ποιος τη φτιάχνει", "Κρατήσεις και e-shop", "Υποστήριξη", "Αλλαγές αργότερα", "Αν δεν σας αρέσει"];
const compareCols = [
  {
    name: "Γραφείο web design",
    cells: ["Συνήθως €500–1.500 εφάπαξ, συν φιλοξενία", "Εκείνοι, σε μερικές εβδομάδες", "Συνήθως με επιπλέον κόστος", "Όσο κρατά η συνεργασία", "Συχνά με χρέωση για κάθε αλλαγή", "Έχετε ήδη πληρώσει"],
  },
  {
    name: "Διεθνή εργαλεία",
    cells: ["Μηνιαία συνδρομή", "Εσείς, μόνοι σας", "Συχνά σε ακριβότερα πακέτα ή με προμήθεια", "Συνήθως στα αγγλικά, με email", "Μόνοι σας", "Εξαρτάται από το εργαλείο"],
  },
  {
    name: "Syrvane",
    highlight: true,
    cells: [
      "Από {price} τον μήνα, χωρίς κόστος κατασκευής",
      "Εσείς σε λίγα λεπτά, ή εμείς για εσάς από {setup}",
      "Μέσα στα πακέτα. Στο e-shop 1% μόνο στις κάρτες",
      "Στα ελληνικά, από ανθρώπους, απάντηση σε μία εργάσιμη",
      "Δωρεάν, όσες φορές θέλετε",
      "Επιστροφή όλων των χρημάτων μέσα σε 14 μέρες",
    ],
  },
];

const supportPoints = [
  { icon: MessageSquare, title: "Απάντηση σε μία εργάσιμη", text: "Γράψτε μας από τον πίνακά σας ή τη σελίδα επικοινωνίας. Απαντά άνθρωπος, όχι ρομπότ." },
  { icon: Headset, title: "Τη στήνουμε μαζί σας", text: "Αν δεν έχετε χρόνο, ένας εκπρόσωπός μας φτιάχνει τη σελίδα με τα δικά σας υλικά." },
  { icon: BookOpen, title: "Οδηγοί βήμα-βήμα", text: "Για κείμενα, φωτογραφίες, κρατήσεις, e-shop και Google, στα ελληνικά και στα αγγλικά." },
  { icon: Sparkles, title: "Βοηθός όλο το 24ωρο", text: "Άμεσες απαντήσεις στις συχνές ερωτήσεις, μέσα στην πλατφόρμα." },
];

const steps = [
  { icon: LayoutTemplate, title: "Διαλέξτε template", text: "Έτοιμα σχέδια με πολλές σελίδες, κείμενα και φωτογραφίες για τον κλάδο σας." },
  { icon: MousePointerClick, title: "Κάντε το δικό σας", text: "Πατήστε σε ό,τι θέλετε να αλλάξετε. Προσθέστε ενότητες, σύρετέ τες, σβήστε τες." },
  { icon: Rocket, title: "Βγείτε online", text: "Με ένα κλικ η σελίδα σας ανεβαίνει, με δικό σας domain αν θέλετε." },
];

const faqs = [
  { q: "Πώς πληρώνω και πότε χρεώνομαι;", a: "Με κάρτα, μέσω Stripe, όταν διαλέξετε πακέτο: στη δημοσίευση ή στο τέλος της δωρεάν εβδομάδας. Μετά η κάρτα χρεώνεται αυτόματα κάθε μήνα (ή κάθε χρόνο, αν διαλέξετε ετήσια χρέωση με 2 μήνες δώρο) και το τιμολόγιο έρχεται στο email σας. Αλλάζετε πακέτο ή ακυρώνετε όποτε θέλετε." },
  { q: "Παίρνει η Syrvane προμήθεια από τις πωλήσεις μου;", a: "Μόνο στο e-shop και μόνο στις πληρωμές με κάρτα: 1% της παραγγελίας. Τα υπόλοιπα πάνε απευθείας στον δικό σας λογαριασμό Stripe. Στην αντικαταβολή και στις κρατήσεις δεν κρατάμε τίποτα. Το Stripe έχει τις δικές του χρεώσεις για τις κάρτες." },
  { q: "Μπορεί να μου φτιάξει κάποιος τη σελίδα;", a: "Ναι. Με την επιλογή «Με εκπρόσωπο» σας καλούμε, μαθαίνουμε την επιχείρησή σας και στήνουμε τη σελίδα με τα δικά σας κείμενα και φωτογραφίες, από {setup} εφάπαξ μαζί με ένα από τα πακέτα." },
  { q: "Χρειάζομαι γνώσεις προγραμματισμού;", a: "Όχι. Ό,τι βλέπετε το αλλάζετε με κλικ, όπως σε ένα έγγραφο." },
  { q: "Μπορώ να αλλάζω κείμενα και φωτογραφίες μόνος μου, και μετά τη δημοσίευση;", a: "Ναι, όσες φορές θέλετε και χωρίς χρέωση. Ανοίγετε τον editor, κάνετε κλικ σε ό,τι θέλετε να αλλάξετε, ανεβάζετε φωτογραφίες από τον υπολογιστή ή το κινητό και πατάτε Δημοσίευση. Υπάρχουν βήμα-βήμα οδηγοί για όλα." },
  { q: "Είναι μόνο για επιχειρήσεις;", a: "Όχι. Ελεύθεροι επαγγελματίες, καλλιτέχνες, σύλλογοι ή όποιος θέλει τη δική του σελίδα μπορεί να ξεκινήσει από ένα template και να το κάνει δικό του." },
  { q: "Πώς μαθαίνω ότι κάποιος έκλεισε κράτηση ή έκανε παραγγελία;", a: "Λαμβάνετε email αμέσως και το βλέπετε στον πίνακα ελέγχου σας, με μετρητή για ό,τι είναι νέο. Από εκεί επιβεβαιώνετε, ακυρώνετε ή απαντάτε στον πελάτη." },
  { q: "Πώς πληρώνομαι από το e-shop;", a: "Συνδέετε τον δικό σας λογαριασμό Stripe και οι πληρωμές με κάρτα πάνε κατευθείαν σε εσάς. Μπορείτε επίσης να δέχεστε αντικαταβολή." },
  { q: "Μπορώ να ακυρώσω όποτε θέλω;", a: "Ναι, χωρίς δέσμευση. Η σελίδα παραμένει online μέχρι το τέλος της περιόδου που έχετε πληρώσει." },
  { q: "Μπορώ να χρησιμοποιήσω δικό μου domain;", a: "Ναι, σε όλα τα πακέτα. Το domain το αγοράζετε εσείς από όποιον πάροχο θέλετε και μένει δικό σας. Το συνδέετε από τις ρυθμίσεις της σελίδας και σας δείχνουμε ακριβώς τι να αλλάξετε. Αν θέλετε, το κάνουμε μαζί σας βήμα-βήμα." },
  { q: "Κι αν δεν μου αρέσει μετά την πληρωμή;", a: "Μέσα σε 14 μέρες από την πρώτη πληρωμή ακυρώνετε και σας επιστρέφουμε όλα τα χρήματα, χωρίς ερωτήσεις." },
  { q: "Μπορώ να δοκιμάσω πριν πληρώσω;", a: "Βεβαίως. Φτιάχνετε και επεξεργάζεστε τη σελίδα σας δωρεάν, και μπορείτε να τη βγάλετε online δωρεάν για 7 μέρες, χωρίς κάρτα. Αν δεν διαλέξετε πακέτο, βγαίνει offline. Και αφού πληρώσετε, έχετε 14 μέρες για επιστροφή όλων των χρημάτων." },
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
    <figure className="relative mx-auto w-full">
      <figcaption className="sr-only">{t("Ο editor της Syrvane με ένα template εστιατορίου και μια νέα κράτηση")}</figcaption>
      <div aria-hidden className="mn-frame shadow-2xl shadow-black/60">
      <div className="overflow-hidden rounded-[1.35rem] bg-[#140d2b]">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="ml-3 truncate rounded-md bg-white/[0.06] px-3 py-1 text-xs text-white/55">tolimani.cy</span>
        </div>
        <PagePreview src={`/templates/${templateId}/view`} aspect="aspect-[16/9]" />
      </div>
      </div>

      <div aria-hidden className="absolute -left-4 top-24 hidden w-52 rounded-2xl border border-white/15 bg-[#1b1236]/90 p-3 shadow-2xl backdrop-blur-xl md:block lg:-left-16">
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

      <div aria-hidden className="absolute -bottom-8 right-3 w-64 rounded-2xl bg-white p-4 text-neutral-900 shadow-2xl ring-1 ring-black/5 sm:-right-10">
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
      <SiteIntro tagline={t("Η ιστοσελίδα σας, ζωντανή σε λίγα λεπτά")} />
      <MarketingHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Syrvane",
              url: env.appUrl,
              logo: `${env.appUrl}/brand/syrvane-icon.svg`,
              description: t("Ιστοσελίδες με κρατήσεις και e-shop για μικρές επιχειρήσεις, επαγγελματίες και όποιον θέλει τη δική του σελίδα."),
            },
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "Syrvane",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              offers: PLAN_IDS.map((id) => ({ "@type": "Offer", name: t(PLANS[id].name), price: (PLANS[id].monthly / 100).toFixed(2), priceCurrency: "EUR" })),
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({ "@type": "Question", name: t(f.q), acceptedAnswer: { "@type": "Answer", text: t(f.a, PRICE_VARS) } })),
            },
          ]).replace(/</g, "\\u003c"),
        }}
      />

      <main id="content" tabIndex={-1} className="outline-none">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="relative isolate -mt-[68px]">
          <div aria-hidden className="mn-grid pointer-events-none absolute inset-0 -z-10" />
          <GlowOrbs />
          <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-[112px] md:pt-[136px]">
            <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-4">
              <HeroScene className="order-first mx-auto aspect-square w-full max-w-[340px] sm:max-w-[420px] lg:order-last lg:-mr-10 lg:max-w-[560px]" />
              <div className="text-center lg:text-left">
                <h1 id="hero-title" className="font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[4.2rem]">
                  {t("Η επαγγελματική σας ιστοσελίδα, έτοιμη σήμερα.")} {t("Χωρίς προγραμματιστή.")}
                </h1>
                <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-white/75 md:text-xl lg:mx-0">
                  {t("Διαλέξτε ένα από τα {n} έτοιμα σχέδια, βάλτε τα δικά σας κείμενα και φωτογραφίες και βγείτε online. Κρατήσεις, παραγγελίες και μηνύματα έρχονται σε ένα σημείο, και τα αλλάζετε όλα μόνοι σας, όποτε θέλετε.", { n: TEMPLATES.length })}
                </p>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <ButtonLink href="/signup" className="group px-7 py-3.5 text-base">
                    {t("Ξεκινήστε δωρεάν")}
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </ButtonLink>
                  <ButtonLink href="/templates" variant="secondary" className="px-7 py-3.5 text-base">
                    {t("Δείτε τα templates")}
                  </ButtonLink>
                </div>
                <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/70 lg:justify-start">
                  {["Χωρίς κάρτα για να ξεκινήσετε", "Από {price} τον μήνα", "Ακύρωση όποτε θέλετε"].map((x) => (
                    <li key={x} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden /> {t(x, PRICE_VARS)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {heroTemplate ? (
              <div className="relative mx-auto mt-20 max-w-5xl">
                <div aria-hidden className="absolute -inset-x-10 -bottom-10 top-10 -z-10 rounded-[3rem] bg-gradient-to-r from-blue-600/40 via-purple-600/40 to-pink-600/40 blur-3xl" />
                <ProductShot templateId={heroTemplate.id} t={t} />
              </div>
            ) : null}
          </div>
        </section>

        {/* Who it's for */}
        <section aria-labelledby="for-title" className="isolate relative pb-24">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="for-title" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">{t("Φτιαγμένο για τη δική σας δουλειά")}</h2>
            <p className="mt-3 max-w-2xl text-lg text-white/75">
              {t("Κάθε σχέδιο έρχεται με τις σελίδες, τα κείμενα και τις λειτουργίες που χρειάζεται ο κλάδος σας.")}{" "}
              <Link href="/for" className="font-semibold text-purple-200 underline-offset-4 hover:underline">
                {t("Δείτε όλα τα επαγγέλματα")}
              </Link>
            </p>
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {audiences
                .filter((a) => TEMPLATES.some((x) => x.id === a.template))
                .map((a) => (
                  <li key={a.title}>
                    <Link
                      href={professionForTemplate(a.template) ? `/for/${professionForTemplate(a.template)!.slug}` : `/templates/${a.template}`}
                      className="group flex h-full items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-4 transition hover:border-white/30 hover:bg-white/[0.09]"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-purple-100 transition group-hover:bg-gradient-to-br group-hover:from-blue-500 group-hover:via-purple-500 group-hover:to-pink-500 group-hover:text-white">
                        <a.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{t(a.title)}</span>
                        <span className="mt-0.5 block text-sm text-white/65">{t(a.text)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </section>

        {/* What the website does: light band for a calmer, more readable middle of the page */}
        <section aria-labelledby="jobs-title" className="isolate relative bg-[#f7f5fc] py-24 text-zinc-900">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="jobs-title" className="max-w-2xl font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">
              {t("Δεν είναι απλώς μια σελίδα. Δουλεύει για την επιχείρησή σας.")}
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-zinc-600">{t("Οι πελάτες σας σας βρίσκουν, κλείνουν, αγοράζουν και σας γράφουν. Εσείς τα βλέπετε όλα σε ένα σημείο.")}</p>
            <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {jobs.map((j) => (
                <div key={j.title}>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25">
                    <j.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold">{t(j.title)}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {j.points.map((p) => (
                      <li key={p} className="flex gap-2.5 text-[15px] leading-snug text-zinc-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {t(p)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works: a real sequence, so it is numbered */}
        <section aria-labelledby="steps-title" className="isolate relative border-t border-zinc-200 bg-[#f7f5fc] py-24 text-zinc-900">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="steps-title" className="font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">
              {t("Από την ιδέα σε online σελίδα, σε ένα απόγευμα")}
            </h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="relative border-l-2 border-purple-300 pl-6">
                  <span className="font-display text-sm font-bold text-purple-700">{t("Βήμα {n}", { n: i + 1 })}</span>
                  <h3 className="mt-2 flex items-center gap-2.5 font-display text-xl font-bold">
                    <s.icon className="h-5 w-5 text-purple-600" aria-hidden /> {t(s.title)}
                  </h3>
                  <p className="mt-2 leading-relaxed text-zinc-600">{t(s.text)}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-zinc-700">
              {t("Και μετά τη δημοσίευση αλλάζετε ό,τι θέλετε, όσες φορές θέλετε.")}{" "}
              <Link href="/help" className="font-semibold text-purple-700 underline-offset-4 hover:underline">
                {t("Δείτε τους οδηγούς βήμα-βήμα")}
              </Link>
            </p>

            <ul className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-4">
              {promises.map((p) => (
                <li key={p.title} className="bg-white p-6">
                  <p.icon className="h-6 w-6 text-purple-600" aria-hidden />
                  <h3 className="mt-3 font-semibold">{t(p.title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">{t(p.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Templates */}
        <section aria-labelledby="templates-title" className="isolate relative py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="templates-title" className="font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Templates για κάθε επιχείρηση")}</h2>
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
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white/75">{t("Πακέτο {plan}", { plan: t(PLANS[tp.plan].name) })}</span>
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
        <section aria-labelledby="compare-title" className="isolate relative py-24">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="compare-title" className="max-w-3xl font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Γιατί μικρές επιχειρήσεις διαλέγουν τη Syrvane")}</h2>
            <p className="mt-4 max-w-2xl text-lg text-white/75">{t("Συγκρίνετε με τους συνηθισμένους τρόπους να αποκτήσετε ιστοσελίδα.")}</p>
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {compareCols.map((col) => (
                <div
                  key={col.name}
                  className={
                    col.highlight
                      ? "rounded-2xl bg-gradient-to-br from-blue-600/30 via-purple-600/30 to-pink-600/25 p-6 ring-2 ring-purple-400/70 lg:order-first"
                      : "rounded-2xl border border-white/12 bg-white/[0.04] p-6"
                  }
                >
                  <h3 className="font-display text-xl font-bold">{col.highlight ? "Syrvane" : t(col.name)}</h3>
                  <dl className="mt-5 space-y-4">
                    {compareRows.map((row, i) => (
                      <div key={row}>
                        <dt className="text-xs font-semibold text-white/55">{t(row)}</dt>
                        <dd className={`mt-0.5 text-[15px] leading-snug ${col.highlight ? "font-medium text-white" : "text-white/75"}`}>{t(col.cells[i], PRICE_VARS)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" aria-labelledby="pricing-title" className="isolate relative scroll-mt-20 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <h2 id="pricing-title" className="font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Πακέτα για κάθε επιχείρηση")}</h2>
              <p className="mt-3 text-lg text-white/75">{t("Διαλέξτε ανάλογα με το τι θέλετε να κάνει η σελίδα σας. Ή αφήστε έναν εκπρόσωπό μας να τη φτιάξει για εσάς.")}</p>
            </div>
            <PricingCards
              setupFrom={SETUP_FROM}
              plans={PLAN_IDS.map((id) => ({
                id,
                name: t(PLANS[id].name),
                tagline: t(PLANS[id].tagline),
                monthly: formatEuro(PLANS[id].monthly),
                yearlyPerMonth: formatEuro(monthlyEquivalent(PLANS[id])),
                yearly: formatEuro(PLANS[id].yearly),
                features: PLAN_FEATURES[id].map((f) => t(f)),
              }))}
            />
          </div>
        </section>

        {/* How the subscription works */}
        <section aria-labelledby="billing-title" className="relative border-y border-white/10 bg-white/[0.03] py-20">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="billing-title" className="font-display text-3xl font-bold tracking-[-0.04em] md:text-4xl">{t("Πώς λειτουργεί η συνδρομή")}</h2>
            <p className="mt-3 max-w-2xl text-lg text-white/75">{t("Απλά και διαφανή, χωρίς κρυφές χρεώσεις.")}</p>
            <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {billingSteps.map((b, i) => (
                <li key={b.title} className="relative rounded-2xl border border-white/12 bg-white/[0.04] p-6">
                  <span className="font-display text-sm font-bold text-purple-200">{t("Βήμα {n}", { n: i + 1 })}</span>
                  <h3 className="mt-2 flex items-center gap-2 font-display text-lg font-bold">
                    <b.icon className="h-5 w-5 text-purple-200" aria-hidden /> {t(b.title)}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/75">{t(b.text)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Support: people behind the product */}
        <section aria-labelledby="support-title" className="isolate relative py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-purple-200">
                <Headset className="h-4 w-4" aria-hidden /> {t("Υποστήριξη")}
              </p>
              <h2 id="support-title" className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] md:text-5xl">
                {t("Δεν είστε μόνοι σας. Είμαστε εδώ για να σας βοηθάμε.")}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-white/75">
                {t("Πίσω από τη Syrvane υπάρχουν άνθρωποι που μιλούν τη γλώσσα σας και ξέρουν τις μικρές επιχειρήσεις. Από την πρώτη μέρα μέχρι την πρώτη σας κράτηση ή παραγγελία, είμαστε δίπλα σας.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/contact">{t("Μιλήστε μαζί μας")}</ButtonLink>
                <ButtonLink href="/help" variant="secondary">
                  {t("Οδηγοί βοήθειας")}
                </ButtonLink>
              </div>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {supportPoints.map((p) => (
                <li key={p.title} className="rounded-2xl border border-white/12 bg-white/[0.05] p-5">
                  <p.icon className="h-6 w-6 text-purple-200" aria-hidden />
                  <h3 className="mt-3 font-semibold">{t(p.title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/70">{t(p.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-title" className="relative py-24">
          <div className="mx-auto max-w-3xl px-6">
            <h2 id="faq-title" className="font-display text-4xl font-bold tracking-[-0.04em]">{t("Συχνές ερωτήσεις")}</h2>
            <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/15 bg-white/[0.04]">
              {faqs.map((f) => (
                <details key={f.q} className="group p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded font-semibold">
                    {t(f.q)}
                    <Plus className="h-5 w-5 shrink-0 text-purple-200 transition group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="mt-3 leading-relaxed text-white/75">{t(f.a, PRICE_VARS)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section aria-labelledby="cta-title" className="relative isolate overflow-hidden py-28">
          <HeroScene variant="cta" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[min(760px,140vw)] -translate-x-1/2 -translate-y-1/2 opacity-45 [mask-image:radial-gradient(closest-side,#000_25%,transparent_56%)]" />
          <div className="relative mx-auto max-w-3xl px-6 text-center">
            <h2 id="cta-title" className="font-display text-4xl font-bold tracking-[-0.04em] md:text-6xl">{t("Η επόμενη κράτησή σας μπορεί να έρθει απόψε.")}</h2>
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

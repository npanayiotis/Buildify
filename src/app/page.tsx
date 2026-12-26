import Link from "next/link";
import { professionForTemplate } from "@/lib/professions";
import {
  ArrowRight, BadgeEuro, BarChart3, BookOpen, Briefcase, CalendarCheck, Camera, Check, CheckCircle2, CreditCard, Dumbbell, Globe, HandCoins, Headset,
  Hotel, Inbox, MessageSquare, Newspaper, Plus, QrCode, Repeat, Scissors, ServerCog, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Stethoscope, UserPlus, Users, UtensilsCrossed,
} from "lucide-react";
import { MarketingFooter, MarketingHeader, PartnerBand } from "@/components/marketing";
import { HeroCube } from "@/components/hero-cube";
import { ButtonLink, PagePreview } from "@/components/ui";
import { PricingCards } from "@/components/pricing";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { formatEuro, monthlyEquivalent, PLAN_FEATURES, PLAN_IDS, PLANS, PRICE_VARS, SETUP_FROM } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";

export const metadata = { alternates: { canonical: "/" } };

type T = (k: string, v?: Record<string, string | number>) => string;

/** The platform, part by part: what the owner does with each one, and from which plan. */
const modules = [
  {
    icon: Globe,
    name: "Ιστοσελίδα",
    plan: null,
    text: "Έτοιμο σχέδιο για τον κλάδο σας, που το αλλάζετε μόνοι σας από υπολογιστή ή κινητό. Δικό σας domain, Google, ελληνικά και αγγλικά.",
  },
  {
    icon: CalendarCheck,
    name: "Ραντεβού και κρατήσεις",
    plan: "pro",
    text: "Οι πελάτες κλείνουν μόνο τις ελεύθερες ώρες. Εσείς εγκρίνετε με ένα κλικ, και εκείνοι παίρνουν υπενθύμιση την προηγούμενη μέρα.",
  },
  {
    icon: ShoppingBag,
    name: "E-shop και πληρωμές",
    plan: "business",
    text: "Προϊόντα, καλάθι, κουπόνια και μεταφορικά. Οι πληρωμές με κάρτα πάνε κατευθείαν στον δικό σας λογαριασμό.",
  },
  {
    icon: Inbox,
    name: "Πελάτες και μηνύματα",
    plan: null,
    text: "Κάθε μήνυμα, κράτηση και παραγγελία καταλήγει σε ένα μέρος, με ειδοποίηση. Απαντάτε σε email, τηλέφωνο ή WhatsApp.",
  },
  {
    icon: BarChart3,
    name: "Αναφορές",
    plan: null,
    text: "Πόσοι μπήκαν, πόσοι σας έγραψαν, πόσες κρατήσεις και πωλήσεις. Και μια μηνιαία αναφορά στο email σας.",
  },
  {
    icon: QrCode,
    name: "Περισσότεροι πελάτες",
    plan: null,
    text: "QR code για βιτρίνα και τραπέζια, κουμπί για κριτικές Google, «Ανοιχτά τώρα» στο ωράριο και μοίρασμα στο WhatsApp με ένα κλικ.",
  },
  {
    icon: Newspaper,
    name: "Blog",
    plan: null,
    text: "Άρθρα για ό,τι ρωτούν οι πελάτες σας, που φέρνουν επισκέψεις από το Google και από τις απαντήσεις των AI.",
  },
  {
    icon: Users,
    name: "Η ομάδα σας",
    plan: null,
    text: "Δώστε πρόσβαση σε συνεργάτη ή προσωπικό, με όρια: το προσωπικό βλέπει ραντεβού και μηνύματα, όχι χρήματα.",
  },
];

/** Who it's for: each card opens the page made for that kind of business. */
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
  { icon: BadgeEuro, title: "Χωρίς κόστος κατασκευής", text: "Μόνο μια μηνιαία συνδρομή. Ξεκινάτε δωρεάν." },
  { icon: HandCoins, title: "Τα χρήματα πάνε σε εσάς", text: "Οι πληρωμές με κάρτα μπαίνουν απευθείας στον λογαριασμό σας. Στο e-shop κρατάμε μόνο 1%." },
  { icon: ShieldCheck, title: "Χωρίς δέσμευση", text: "Ακυρώνετε όποτε θέλετε και κατεβάζετε όλα τα δεδομένα σας." },
  { icon: ServerCog, title: "Δεδομένα στην Ευρώπη", text: "Πλατφόρμα και βάση δεδομένων στη Φρανκφούρτη, με ασφαλή σύνδεση (https)." },
];

/** The paid part of the journey, step by step. */
const billingSteps = [
  { icon: UserPlus, title: "Δωρεάν λογαριασμός", text: "Στήνετε την επιχείρησή σας στην πλατφόρμα χωρίς κάρτα, όσο χρόνο θέλετε." },
  { icon: CreditCard, title: "Δωρεάν εβδομάδα, μετά πακέτο", text: "Βγαίνετε online δωρεάν για 7 μέρες. Για να συνεχίσετε, διαλέγετε πακέτο, μηνιαία ή ετήσια χρέωση, και πληρώνετε με κάρτα στη σελίδα του Stripe." },
  { icon: Repeat, title: "Αυτόματη ανανέωση", text: "Η κάρτα χρεώνεται αυτόματα κάθε μήνα ή χρόνο και το τιμολόγιο έρχεται στο email σας." },
  { icon: SlidersHorizontal, title: "Αλλαγές όποτε θέλετε", text: "Αλλάζετε πακέτο ή κάρτα με ένα κλικ, ή ακυρώνετε. Σας ειδοποιούμε πριν σταματήσει οτιδήποτε." },
];

/** Honest comparison with the usual ways to get the same things ("usually", not about any one company). */
const compareRows = ["Τι παίρνετε", "Για να ξεκινήσετε", "Πού βλέπετε τα πάντα", "Υποστήριξη", "Αλλαγές αργότερα", "Αν δεν σας αρέσει"];
const compareCols = [
  {
    name: "Γραφείο web design",
    cells: ["Ιστοσελίδα. Ραντεβού ή e-shop συνήθως με επιπλέον κόστος", "Συνήθως €500–2.000 εφάπαξ, συν φιλοξενία", "Η σελίδα εδώ, οι κρατήσεις αλλού", "Όσο κρατά η συνεργασία", "Συχνά με χρέωση για κάθε αλλαγή", "Έχετε ήδη πληρώσει"],
  },
  {
    name: "Ξεχωριστά εργαλεία",
    cells: ["Ένα εργαλείο για σελίδα, άλλο για ραντεβού, άλλο για e-shop", "Μία συνδρομή για το καθένα", "Σε τρία ή τέσσερα διαφορετικά μέρη", "Συνήθως στα αγγλικά, με email", "Μόνοι σας, σε κάθε εργαλείο χωριστά", "Εξαρτάται από το εργαλείο"],
  },
  {
    name: "Syrvane",
    highlight: true,
    cells: [
      "Ιστοσελίδα, ραντεβού, e-shop, πελάτες και αναφορές μαζί",
      "Από {price} τον μήνα, χωρίς κόστος κατασκευής",
      "Σε μία οθόνη, την «Σήμερα»",
      "Στα ελληνικά, από ανθρώπους, απάντηση σε μία εργάσιμη",
      "Δωρεάν, όσες φορές θέλετε",
      "Επιστροφή όλων των χρημάτων μέσα σε 14 μέρες",
    ],
  },
];

const supportPoints = [
  { icon: MessageSquare, title: "Απάντηση σε μία εργάσιμη", text: "Γράψτε μας από την πλατφόρμα ή τη σελίδα επικοινωνίας. Απαντά άνθρωπος, όχι ρομπότ." },
  { icon: Headset, title: "Τη στήνουμε μαζί σας", text: "Αν δεν έχετε χρόνο, ένας εκπρόσωπός μας στήνει τα πάντα με τα δικά σας υλικά." },
  { icon: BookOpen, title: "Οδηγοί βήμα-βήμα", text: "Για ιστοσελίδα, ραντεβού, e-shop και Google, στα ελληνικά, στα αγγλικά και στα ρωσικά." },
  { icon: Sparkles, title: "Βοηθός όλο το 24ωρο", text: "Άμεσες απαντήσεις στις συχνές ερωτήσεις, μέσα στην πλατφόρμα." },
];

const steps = [
  { title: "Πείτε μας τι επιχείρηση έχετε", text: "Διαλέγετε τον κλάδο σας και γράφετε όνομα, τηλέφωνο, διεύθυνση και ωράριο. Τα υπόλοιπα στήνονται μόνα τους." },
  { title: "Κάντε την δική σας", text: "Αλλάζετε κείμενα, φωτογραφίες και υπηρεσίες, ορίζετε ώρες για ραντεβού ή βάζετε προϊόντα." },
  { title: "Ανοίξτε τις πόρτες", text: "Βγαίνετε online με ένα κλικ. Από εκεί και πέρα, κάθε πρωί ανοίγετε τη «Σήμερα» και βλέπετε τι έχει η μέρα." },
];

const faqs = [
  { q: "Τι ακριβώς είναι η Syrvane;", a: "Μια πλατφόρμα για τη μικρή επιχείρηση: η ιστοσελίδα σας, τα ραντεβού, το e-shop, τα μηνύματα των πελατών και οι αναφορές, σε ένα μέρος. Τα στήνετε μόνοι σας χωρίς προγραμματιστή, ή τα στήνουμε εμείς για εσάς." },
  { q: "Πώς πληρώνω και πότε χρεώνομαι;", a: "Με κάρτα, μέσω Stripe, όταν διαλέξετε πακέτο: στη δημοσίευση ή στο τέλος της δωρεάν εβδομάδας. Μετά η κάρτα χρεώνεται αυτόματα κάθε μήνα (ή κάθε χρόνο, αν διαλέξετε ετήσια χρέωση με 2 μήνες δώρο) και το τιμολόγιο έρχεται στο email σας. Αλλάζετε πακέτο ή ακυρώνετε όποτε θέλετε." },
  { q: "Παίρνει η Syrvane προμήθεια από τις πωλήσεις μου;", a: "Μόνο στο e-shop και μόνο στις πληρωμές με κάρτα: 1% της παραγγελίας. Τα υπόλοιπα πάνε απευθείας στον δικό σας λογαριασμό Stripe. Στην αντικαταβολή και στις κρατήσεις δεν κρατάμε τίποτα. Το Stripe έχει τις δικές του χρεώσεις για τις κάρτες." },
  { q: "Μπορεί να μου τα στήσει κάποιος;", a: "Ναι. Με την επιλογή «Με εκπρόσωπο» σας καλούμε, μαθαίνουμε την επιχείρησή σας και στήνουμε τα πάντα με τα δικά σας κείμενα και φωτογραφίες, από {setup} εφάπαξ μαζί με ένα από τα πακέτα." },
  { q: "Χρειάζομαι γνώσεις προγραμματισμού;", a: "Όχι. Ό,τι βλέπετε το αλλάζετε με κλικ, όπως σε ένα έγγραφο." },
  { q: "Πώς μαθαίνω ότι κάποιος έκλεισε ραντεβού ή έκανε παραγγελία;", a: "Λαμβάνετε email αμέσως και το βλέπετε στη «Σήμερα» της πλατφόρμας, με μετρητή για ό,τι είναι νέο. Από εκεί επιβεβαιώνετε, ακυρώνετε ή απαντάτε στον πελάτη." },
  { q: "Πώς πληρώνομαι από το e-shop;", a: "Συνδέετε τον δικό σας λογαριασμό Stripe και οι πληρωμές με κάρτα πάνε κατευθείαν σε εσάς. Μπορείτε επίσης να δέχεστε αντικαταβολή." },
  { q: "Με βοηθάτε να βρίσκω πελάτες;", a: "Ναι. Κάθε σελίδα βγαίνει έτοιμη για Google, και έχετε QR code για τη βιτρίνα, κουμπί για κριτικές Google, «Ανοιχτά τώρα» στο ωράριο και, αν θέλετε, email που ζητά κριτική μετά από ραντεβού ή παραγγελία. Κανείς δεν μπορεί να εγγυηθεί θέσεις στο Google, αλλά ξεκινάτε με όλα όσα χρειάζονται." },
  { q: "Μπορώ να χρησιμοποιήσω δικό μου domain;", a: "Ναι, σε όλα τα πακέτα. Το domain το αγοράζετε εσείς από όποιον πάροχο θέλετε και μένει δικό σας. Το συνδέετε από τις ρυθμίσεις και σας δείχνουμε ακριβώς τι να αλλάξετε. Αν θέλετε, το κάνουμε μαζί σας βήμα-βήμα." },
  { q: "Μπορώ να ακυρώσω όποτε θέλω;", a: "Ναι, χωρίς δέσμευση. Όλα μένουν online μέχρι το τέλος της περιόδου που έχετε πληρώσει." },
  { q: "Κι αν δεν μου αρέσει μετά την πληρωμή;", a: "Μέσα σε 14 μέρες από την πρώτη πληρωμή ακυρώνετε και σας επιστρέφουμε όλα τα χρήματα, χωρίς ερωτήσεις." },
  { q: "Μπορώ να δοκιμάσω πριν πληρώσω;", a: "Βεβαίως. Στήνετε τα πάντα δωρεάν, και μπορείτε να βγείτε online δωρεάν για 7 μέρες, χωρίς κάρτα. Αν δεν διαλέξετε πακέτο, η σελίδα βγαίνει offline. Και αφού πληρώσετε, έχετε 14 μέρες για επιστροφή όλων των χρημάτων." },
];

/**
 * The hero's picture: the platform's "Today" screen for a hair salon. It is the first thing an owner sees each morning,
 * so it is the clearest way to show what Syrvane is.
 */
function TodayBoard({ t }: { t: T }) {
  const appts = [
    { time: "10:00", who: t("Μαρία Κ."), what: t("Κούρεμα και χτένισμα"), state: "ok" },
    { time: "11:30", who: t("Ελένη Χ."), what: t("Βαφή ρίζας"), state: "new" },
    { time: "13:00", who: t("Άννα Π."), what: t("Manicure"), state: "ok" },
    { time: "17:30", who: t("Σοφία Λ."), what: t("Κούρεμα"), state: "ok" },
  ];
  const week = [38, 52, 44, 61, 57, 74, 69];
  const max = Math.max(...week);
  return (
    <figure className="relative">
      <figcaption className="sr-only">{t("Η οθόνη «Σήμερα» της Syrvane για ένα κομμωτήριο: ραντεβού, παραγγελίες, μηνύματα και επισκέψεις")}</figcaption>
      <div aria-hidden className="overflow-hidden rounded-2xl border border-hair bg-snow shadow-[0_30px_80px_-40px_rgb(15_23_48/0.45)]">
        <div className="flex items-center justify-between border-b border-hair px-5 py-3.5">
          <div>
            <p className="text-xs text-slate-ink">{t("Τρίτη 23 Δεκεμβρίου")}</p>
            <p className="font-display text-lg font-bold tracking-[-0.02em]">{t("Σήμερα στο Studio Άλμα")}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sea/10 px-2.5 py-1 text-xs font-semibold text-sea">
            <span className="h-1.5 w-1.5 rounded-full bg-sea" /> {t("Online")}
          </span>
        </div>
        <div className="grid grid-cols-3 divide-x divide-hair border-b border-hair">
          {[
            { n: "7", l: t("ραντεβού") },
            { n: "3", l: t("νέες παραγγελίες") },
            { n: "2", l: t("μηνύματα") },
          ].map((k) => (
            <div key={k.l} className="px-5 py-3.5">
              <p className="tabular font-display text-2xl font-bold">{k.n}</p>
              <p className="text-xs text-slate-ink">{k.l}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1.35fr_1fr]">
          <ul className="divide-y divide-hair">
            {appts.map((a) => (
              <li key={a.time} className="flex items-center gap-3 px-5 py-3">
                <span className="tabular w-11 text-sm font-semibold">{a.time}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{a.who}</span>
                  <span className="block truncate text-xs text-slate-ink">{a.what}</span>
                </span>
                {a.state === "new" ? (
                  <span className="rounded-lg bg-violet-brand px-2.5 py-1 text-xs font-semibold text-snow">{t("Έγκριση")}</span>
                ) : (
                  <Check className="h-4 w-4 text-sea" />
                )}
              </li>
            ))}
          </ul>
          <div className="hidden border-l border-hair p-5 sm:block">
            <p className="text-xs text-slate-ink">{t("Επισκέψεις στη σελίδα, 7 μέρες")}</p>
            <p className="tabular mt-1 font-display text-2xl font-bold">395 <span className="text-sm font-semibold text-sea">+18%</span></p>
            <div className="mt-4 flex h-20 items-end gap-1.5">
              {week.map((v, i) => (
                <span key={i} className={`flex-1 rounded-t ${i === week.length - 1 ? "syr-grad" : "bg-violet-brand/20"}`} style={{ height: `${(v / max) * 100}%` }} />
              ))}
            </div>
            <div className="mt-5 rounded-xl bg-paper p-3">
              <p className="text-xs font-semibold">{t("Νέα παραγγελία #1042")}</p>
              <p className="text-xs text-slate-ink">{t("Σαμπουάν επανόρθωσης ×2, €36,00")}</p>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute -bottom-6 -left-4 hidden w-60 rounded-2xl border border-hair bg-snow p-4 shadow-[0_20px_50px_-24px_rgb(15_23_48/0.45)] md:block lg:-left-10">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-brand/10 text-violet-brand">
            <CalendarCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{t("Νέο ραντεβού")}</p>
            <p className="text-sm text-slate-ink">{t("Πέμπτη 12:00, Βαφή")}</p>
          </div>
        </div>
      </div>
    </figure>
  );
}

function SectionHead({ id, title, text, children }: { id: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 id={id} className="font-display text-3xl font-bold tracking-[-0.035em] md:text-[2.6rem] md:leading-[1.1]">
          {title}
        </h2>
        {text ? <p className="mt-3 text-lg leading-relaxed text-slate-ink">{text}</p> : null}
      </div>
      {children}
    </div>
  );
}

export default async function Home() {
  const t = await getT();
  const TEMPLATES = await sellableTemplates();
  return (
    <div className="mn-bg relative min-h-screen overflow-x-clip">
      <MarketingHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              // Google shows this as the site's name above the result (like "Shopify").
              name: "Syrvane",
              alternateName: ["syrvane.com", "Syrvane Cyprus"],
              url: `${env.appUrl}/`,
              inLanguage: ["el", "en", "ru"],
            },
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Syrvane",
              url: env.appUrl,
              // Google needs a raster logo (PNG/JPG, at least 112×112) for the logo in results.
              logo: `${env.appUrl}/apple-icon.png`,
              ...(env.supportEmail ? { contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: env.supportEmail, availableLanguage: ["Greek", "English"] } } : {}),
              areaServed: "CY",
              description: t("Η πλατφόρμα για τη μικρή επιχείρηση: ιστοσελίδα, ραντεβού, πωλήσεις και πελάτες σε ένα μέρος."),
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
        {/* Hero: the promise on the left, the platform's own "Today" screen on the right. */}
        <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
          {/* The turning cube sits behind everything in the hero, faded toward the edges. */}
          <HeroCube className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(65%_75%_at_55%_45%,#000_35%,transparent_80%)]" />
          <div className="relative mx-auto grid grid-cols-1 max-w-6xl items-center gap-14 px-6 pb-24 pt-14 md:pt-20 lg:grid-cols-[1fr_1.08fr]">
            <div>
              <h1 id="hero-title" className="font-display text-[2.5rem] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[3.4rem] lg:text-[3.9rem]">
                {t("Όλη η επιχείρησή σας,")} <span className="syr-grad-text">{t("σε μία πλατφόρμα.")}</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-ink md:text-xl">
                {t("Ιστοσελίδα, ραντεβού, παραγγελίες, πελάτες και πληρωμές, στο ίδιο μέρος. Κάθε πρωί ανοίγετε τη Syrvane και ξέρετε τι έχει η μέρα σας.")}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink href="/signup" className="group px-6 py-3 text-base">
                  {t("Ξεκινήστε δωρεάν")}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </ButtonLink>
                <ButtonLink href="#platform" variant="secondary" className="px-6 py-3 text-base">
                  {t("Τι περιλαμβάνει")}
                </ButtonLink>
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-ink">
                {["Χωρίς κάρτα για να ξεκινήσετε", "Από {price} τον μήνα", "Ακύρωση όποτε θέλετε"].map((x) => (
                  <li key={x} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-sea" aria-hidden /> {t(x, PRICE_VARS)}
                  </li>
                ))}
              </ul>
            </div>
            <TodayBoard t={t} />
          </div>
        </section>

        {/* The platform, part by part */}
        <section id="platform" aria-labelledby="platform-title" className="scroll-mt-20 border-t border-hair syr-wash-soft py-24">
          <div className="mx-auto max-w-6xl px-6">
            <SectionHead id="platform-title" title={t("Ό,τι χρειάζεται μια μικρή επιχείρηση για να δουλεύει online")} text={t("Κάθε κομμάτι μιλάει με τα υπόλοιπα: ένα ραντεβού από την ιστοσελίδα εμφανίζεται στη «Σήμερα», ο πελάτης μπαίνει στους πελάτες σας και η αναφορά του μήνα το μετράει.")} />
            <ul className="mt-14 grid grid-cols-1 gap-x-12 border-t border-hair md:grid-cols-2">
              {modules.map((m) => (
                <li key={m.name} className="flex gap-4 border-b border-hair py-7">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-brand/10 text-violet-brand">
                    <m.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="flex flex-wrap items-center gap-2 font-display text-lg font-bold tracking-[-0.02em]">
                      {t(m.name)}
                      {m.plan ? <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-slate-ink ring-1 ring-hair">{t("από το πακέτο {plan}", { plan: t(PLANS[m.plan as "pro" | "business"].name) })}</span> : null}
                    </h3>
                    <p className="mt-1.5 leading-relaxed text-slate-ink">{t(m.text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How you start: a real sequence, so it is numbered */}
        <section aria-labelledby="steps-title" className="syr-wash-blue py-24">
          <div className="mx-auto max-w-6xl px-6">
            <SectionHead id="steps-title" title={t("Στήνετε την επιχείρησή σας σε ένα απόγευμα")} />
            <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="rounded-2xl border border-hair bg-snow p-6">
                  <span className="tabular grid h-8 w-8 place-items-center rounded-full syr-grad text-sm font-bold text-snow">{i + 1}</span>
                  <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em]">{t(s.title)}</h3>
                  <p className="mt-2 leading-relaxed text-slate-ink">{t(s.text)}</p>
                </li>
              ))}
            </ol>
            <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-hair bg-hair sm:grid-cols-2 lg:grid-cols-4">
              {promises.map((p) => (
                <li key={p.title} className="bg-snow p-6">
                  <p.icon className="h-5 w-5 text-violet-brand" aria-hidden />
                  <h3 className="mt-3 font-semibold">{t(p.title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-ink">{t(p.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Who it's for */}
        <section aria-labelledby="for-title" className="border-t border-hair syr-wash-soft py-24">
          <div className="mx-auto max-w-6xl px-6">
            <SectionHead id="for-title" title={t("Στημένη για τον δικό σας κλάδο")} text={t("Κάθε κλάδος ξεκινά με τις σελίδες, τις υπηρεσίες και τα εργαλεία που χρειάζεται.")}>
              <Link href="/for" className="font-semibold text-violet-deep underline-offset-4 hover:underline">
                {t("Δείτε όλα τα επαγγέλματα")}
              </Link>
            </SectionHead>
            <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {audiences
                .filter((a) => TEMPLATES.some((x) => x.id === a.template))
                .map((a) => (
                  <li key={a.title}>
                    <Link
                      href={professionForTemplate(a.template) ? `/for/${professionForTemplate(a.template)!.slug}` : `/templates/${a.template}`}
                      className="mn-glass-hover flex h-full items-start gap-3 rounded-2xl border border-hair bg-snow p-4"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-snow text-violet-brand ring-1 ring-hair">
                        <a.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{t(a.title)}</span>
                        <span className="mt-0.5 block text-sm text-slate-ink">{t(a.text)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </section>

        {/* The website part: templates */}
        <section aria-labelledby="templates-title" className="syr-wash-violet py-24">
          <div className="mx-auto max-w-6xl px-6">
            <SectionHead id="templates-title" title={t("Η ιστοσελίδα σας ξεκινά από έτοιμο σχέδιο")} text={t("{n} σχέδια με πολλές σελίδες, αληθινά κείμενα και έτοιμα δείγματα, ώστε να δουλεύει από την πρώτη μέρα.", { n: TEMPLATES.length })}>
              <ButtonLink href="/templates" variant="secondary">
                {t("Όλα τα templates")}
              </ButtonLink>
            </SectionHead>
            <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.slice(0, 6).map((tp) => (
                <li key={tp.id}>
                  <Link href={`/templates/${tp.id}`} className="mn-glass mn-glass-hover group block overflow-hidden rounded-2xl">
                    <PagePreview src={`/templates/${tp.id}/view`} />
                    <div className="border-t border-hair p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-violet-deep">{t(tp.category)}</span>
                        {tp.plan && tp.plan !== "basic" ? (
                          <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] font-semibold text-slate-ink ring-1 ring-hair">{t("Πακέτο {plan}", { plan: t(PLANS[tp.plan].name) })}</span>
                        ) : null}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold">{t(tp.name)}</h3>
                      <p className="mt-1 text-sm text-slate-ink">{t(tp.description)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Comparison */}
        <section aria-labelledby="compare-title" className="border-t border-hair syr-wash-soft py-24">
          <div className="mx-auto max-w-6xl px-6">
            <SectionHead id="compare-title" title={t("Ένα μέρος αντί για τρία")} text={t("Συγκρίνετε με τους συνηθισμένους τρόπους να αποκτήσετε ιστοσελίδα, ραντεβού και e-shop.")} />
            <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {compareCols.map((col) => (
                <div
                  key={col.name}
                  className={col.highlight ? "rounded-2xl syr-night p-6 text-snow lg:order-first" : "rounded-2xl border border-hair bg-snow p-6"}
                >
                  <h3 className="font-display text-xl font-bold">{col.highlight ? "Syrvane" : t(col.name)}</h3>
                  <dl className="mt-5 space-y-4">
                    {compareRows.map((row, i) => (
                      <div key={row}>
                        <dt className={`text-xs font-semibold ${col.highlight ? "text-snow/65" : "text-slate-ink"}`}>{t(row)}</dt>
                        <dd className={`mt-0.5 text-[15px] leading-snug ${col.highlight ? "font-medium text-snow" : "text-navy"}`}>{t(col.cells[i], PRICE_VARS)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" aria-labelledby="pricing-title" className="syr-wash-rose scroll-mt-20 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <SectionHead id="pricing-title" title={t("Πακέτα ανάλογα με το τι χρειάζεται η επιχείρησή σας")} text={t("Όλα έχουν ιστοσελίδα, πελάτες, μηνύματα και αναφορές. Τα μεγαλύτερα προσθέτουν ραντεβού και e-shop.")} />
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
            <h3 className="mt-16 font-display text-xl font-bold">{t("Πώς λειτουργεί η συνδρομή")}</h3>
            <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {billingSteps.map((b) => (
                <li key={b.title} className="rounded-2xl border border-hair bg-snow p-5">
                  <b.icon className="h-5 w-5 text-violet-brand" aria-hidden />
                  <h4 className="mt-3 font-semibold">{t(b.title)}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-ink">{t(b.text)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Support: people behind the product */}
        <section aria-labelledby="support-title" className="border-t border-hair syr-wash-soft py-24">
          <div className="mx-auto grid grid-cols-1 max-w-6xl items-start gap-12 px-6 lg:grid-cols-2">
            <div>
              <h2 id="support-title" className="font-display text-3xl font-bold tracking-[-0.035em] md:text-[2.6rem] md:leading-[1.1]">
                {t("Πίσω από την πλατφόρμα υπάρχουν άνθρωποι.")}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-ink">
                {t("Μιλάμε τη γλώσσα σας και ξέρουμε τις μικρές επιχειρήσεις. Από την πρώτη μέρα μέχρι το πρώτο σας ραντεβού ή την πρώτη παραγγελία, είμαστε δίπλα σας.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/contact">{t("Μιλήστε μαζί μας")}</ButtonLink>
                <ButtonLink href="/help" variant="secondary">
                  {t("Οδηγοί βοήθειας")}
                </ButtonLink>
              </div>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {supportPoints.map((p) => (
                <li key={p.title} className="rounded-2xl border border-hair bg-snow p-5">
                  <p.icon className="h-5 w-5 text-violet-brand" aria-hidden />
                  <h3 className="mt-3 font-semibold">{t(p.title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-ink">{t(p.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-title" className="py-24">
          <div className="mx-auto max-w-3xl px-6">
            <h2 id="faq-title" className="font-display text-3xl font-bold tracking-[-0.035em] md:text-4xl">{t("Συχνές ερωτήσεις")}</h2>
            <div className="mt-10 divide-y divide-hair rounded-2xl border border-hair bg-snow">
              {faqs.map((f) => (
                <details key={f.q} className="group p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded font-semibold">
                    {t(f.q)}
                    <Plus className="h-5 w-5 shrink-0 text-violet-brand transition group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="mt-3 leading-relaxed text-slate-ink">{t(f.a, PRICE_VARS)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <PartnerBand />

        {/* Final CTA */}
        <section aria-labelledby="cta-title" className="px-6 pb-24">
          <div className="mx-auto max-w-6xl rounded-3xl syr-night px-6 py-16 text-center text-snow md:py-20">
            <h2 id="cta-title" className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-[-0.035em] md:text-5xl">{t("Αύριο το πρωί, η μέρα σας σε μία οθόνη.")}</h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-snow/75">{t("Στήστε την επιχείρησή σας στη Syrvane σήμερα, δωρεάν, και βγείτε online όταν είστε έτοιμοι.")}</p>
            <ButtonLink href="/signup" className="group mt-9 px-7 py-3.5 text-base">
              {t("Ξεκινήστε δωρεάν")}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </ButtonLink>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}

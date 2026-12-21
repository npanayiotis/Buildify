import { Download } from "lucide-react";
import { RingsMark } from "@/components/effects";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Το brand μας") };
}

/** WCAG contrast ratio between two hex colours. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const COLORS = [
  { name: "Night", hex: "#0f172a", use: "Βάση των φόντων", text: "#ffffff" },
  { name: "Plum", hex: "#3b0764", use: "Βάθος στο φόντο, στη μέση της διαβάθμισης", text: "#ffffff" },
  { name: "Violet", hex: "#7c3aed", use: "Κύριο χρώμα: κουμπιά, ενεργά στοιχεία", text: "#ffffff" },
  { name: "Blue", hex: "#2563eb", use: "Αρχή της διαβάθμισης, σύνδεσμοι", text: "#ffffff" },
  { name: "Rose", hex: "#db2777", use: "Τέλος της διαβάθμισης, μόνο σε μικρές δόσεις", text: "#ffffff" },
  { name: "Mint", hex: "#10b981", use: "Μόνο για επιτυχία: online, επιβεβαιώθηκε", text: "#0f172a" },
];

export default async function BrandPage() {
  const t = await getT();
  return (
    <div className="mn-bg min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-5xl space-y-20 px-6 py-16 outline-none">
        <header className="max-w-2xl">
          <h1 className="font-display text-5xl font-extrabold tracking-tight">{t("Το brand της Monderna")}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/80">
            {t("Η Monderna φτιάχνει ιστοσελίδες που δουλεύουν για μικρές επιχειρήσεις. Το brand μας είναι φωτεινό, καθαρό και φιλικό, με το βάθος ενός νυχτερινού ουρανού και μια διαβάθμιση από μπλε σε ροζ.")}
          </p>
        </header>

        <section aria-labelledby="logo-title">
          <h2 id="logo-title" className="font-display text-2xl font-bold">{t("Λογότυπο")}</h2>
          <p className="mt-2 max-w-2xl text-white/75">{t("Το σήμα είναι δύο δαχτυλίδια που γυρίζουν γύρω από ένα κέντρο: η επιχείρηση στη μέση και η σελίδα που δουλεύει γύρω της. Αφήστε γύρω του κενό ίσο με το ύψος του σήματος.")}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/15 bg-[#0f172a] p-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/monderna-logo.svg" alt={t("Λογότυπο Monderna για σκούρο φόντο")} className="h-12 w-auto" />
              <a href="/brand/monderna-logo.svg" download className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 hover:bg-white/15">
                <Download className="h-3.5 w-3.5" aria-hidden /> {t("Κατέβασμα SVG (σκούρο φόντο)")}
              </a>
            </div>
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-white p-10 text-neutral-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/monderna-logo-light.svg" alt={t("Λογότυπο Monderna για ανοιχτό φόντο")} className="h-12 w-auto" />
              <a href="/brand/monderna-logo-light.svg" download className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold ring-1 ring-neutral-300 hover:bg-neutral-200">
                <Download className="h-3.5 w-3.5" aria-hidden /> {t("Κατέβασμα SVG (ανοιχτό φόντο)")}
              </a>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-6 rounded-2xl border border-white/15 bg-white/[0.04] p-6">
            <RingsMark size={48} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/monderna-icon.svg" alt={t("Εικονίδιο εφαρμογής Monderna")} className="h-12 w-12" />
            <p className="max-w-md text-sm text-white/75">{t("Στην πλατφόρμα το σήμα γυρίζει αργά. Σε αρχεία, εκτυπώσεις και εικονίδια χρησιμοποιείται ακίνητο.")}</p>
            <a href="/brand/monderna-icon.svg" download className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 hover:bg-white/15">
              <Download className="h-3.5 w-3.5" aria-hidden /> {t("Κατέβασμα εικονιδίου")}
            </a>
          </div>
        </section>

        <section aria-labelledby="color-title">
          <h2 id="color-title" className="font-display text-2xl font-bold">{t("Χρώματα")}</h2>
          <p className="mt-2 max-w-2xl text-white/75">{t("Η αντίθεση κειμένου πάνω σε κάθε χρώμα πληροί το επίπεδο AA του WCAG (τουλάχιστον 4,5 προς 1).")}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COLORS.map((c) => (
              <li key={c.name} className="overflow-hidden rounded-2xl border border-white/15">
                <div className="flex h-28 items-end p-4 font-display text-lg font-bold" style={{ background: c.hex, color: c.text }}>
                  {c.name}
                </div>
                <div className="space-y-1 bg-white/[0.04] p-4 text-sm">
                  <p className="font-mono font-semibold">{c.hex}</p>
                  <p className="text-white/75">{t(c.use)}</p>
                  <p className="text-white/60">{t("Αντίθεση κειμένου: {r} προς 1", { r: contrast(c.hex, c.text).toFixed(1).replace(".", ",") })}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 h-16 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600" role="img" aria-label={t("Η διαβάθμιση της Monderna: μπλε, βιολετί, ροζ")} />
        </section>

        <section aria-labelledby="type-title">
          <h2 id="type-title" className="font-display text-2xl font-bold">{t("Γραμματοσειρές")}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <p className="text-sm text-white/60">{t("Τίτλοι")}: Manrope ExtraBold</p>
              <p className="mt-3 font-display text-4xl font-extrabold tracking-tight">Αα Ββ Γγ 123</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <p className="text-sm text-white/60">{t("Κείμενο")}: Inter</p>
              <p className="mt-3 text-lg leading-relaxed">{t("Διαλέξτε template, αλλάξτε ό,τι θέλετε και βγείτε online.")}</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="voice-title">
          <h2 id="voice-title" className="font-display text-2xl font-bold">{t("Πώς μιλάμε")}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              [t("Απλά"), t("Γράφουμε όπως μιλάει ο πελάτης μας. «Κρατήσεις», όχι «booking engine».")],
              [t("Συγκεκριμένα"), t("Λέμε τι ακριβώς θα γίνει: «Δημοσίευση», «Αποστολή αιτήματος», «Νέα κράτηση».")],
              [t("Χωρίς πίεση"), t("Χωρίς υπερβολές και ψεύτικη βιασύνη. Η σελίδα φτιάχνεται δωρεάν και πληρώνεται όταν βγει online.")],
            ].map(([h, p]) => (
              <li key={h} className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
                <h3 className="font-display text-lg font-bold">{h}</h3>
                <p className="mt-2 text-white/75">{p}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

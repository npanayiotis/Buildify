import { Download } from "lucide-react";
import { BrandMark } from "@/components/effects";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Το brand μας"),
    description: t("Το λογότυπο, τα χρώματα και οι γραμματοσειρές της Syrvane, για συνεργάτες και δημοσιογράφους."),
    alternates: { canonical: "/brand" },
  };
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
  { name: "Graphite", hex: "#17191e", use: "Φόντο της πλατφόρμας", text: "#eef0f4" },
  { name: "Surface", hex: "#23262d", use: "Επιφάνειες: κάρτες, πίνακες, πεδία", text: "#eef0f4" },
  { name: "Ink", hex: "#eef0f4", use: "Κείμενο", text: "#17191e" },
  { name: "Slate", hex: "#a3aab8", use: "Δευτερεύον κείμενο και ετικέτες", text: "#17191e" },
  { name: "Lilac", hex: "#9d8cff", use: "Ενεργή επιλογή, σύνδεσμοι, εστίαση", text: "#17191e" },
  { name: "Sea", hex: "#34c5b3", use: "Μόνο για «online» και επιβεβαιωμένα", text: "#17191e" },
];

export default async function BrandPage() {
  const t = await getT();
  return (
    <div className="mn-bg min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-5xl space-y-20 px-6 py-16 outline-none">
        <header className="max-w-2xl">
          <h1 className="font-display text-5xl font-bold tracking-[-0.04em]">{t("Το brand της Syrvane")}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/80">
            {t("Η Syrvane είναι η πλατφόρμα της μικρής επιχείρησης. Το ύφος μας είναι ήρεμο και σκούρο, σαν οθόνη που κοιτάτε όλη μέρα χωρίς να κουράζεστε: γραφίτης, ανοιχτό κείμενο και η διαβάθμιση από μπλε σε ροζ για τις στιγμές που μετράνε: το σήμα, τα κύρια κουμπιά, τους τίτλους.")}
          </p>
        </header>

        <section aria-labelledby="logo-title">
          <h2 id="logo-title" className="font-display text-2xl font-bold">{t("Λογότυπο")}</h2>
          <p className="mt-2 max-w-2xl text-white/75">{t("Το σήμα είναι τρία επίπεδα που σχηματίζουν ένα «S»: ιστοσελίδα, ραντεβού και e-shop σε μία πλατφόρμα. Αφήστε γύρω του κενό ίσο με το μισό ύψος του σήματος.")}</p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="syr-keep-colors flex flex-col items-center justify-center gap-4 rounded-2xl bg-[#17191e] p-10 ring-1 ring-[#ffffff1f]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/syrvane-logo.svg" alt={t("Λογότυπο Syrvane για σκούρο φόντο")} className="h-12 w-auto" />
              <a href="/brand/syrvane-logo.svg" download className="inline-flex items-center gap-1.5 rounded-full bg-[#ffffff1a] px-3 py-1.5 text-xs font-semibold text-[#ffffff] ring-1 ring-[#ffffff33] hover:bg-[#ffffff26]">
                <Download className="h-3.5 w-3.5" aria-hidden /> {t("Κατέβασμα SVG (σκούρο φόντο)")}
              </a>
            </div>
            <div className="syr-paper flex flex-col items-center justify-center gap-4 rounded-2xl bg-snow p-10 text-neutral-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/syrvane-logo-light.svg" alt={t("Λογότυπο Syrvane για ανοιχτό φόντο")} className="h-12 w-auto" />
              <a href="/brand/syrvane-logo-light.svg" download className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold ring-1 ring-neutral-300 hover:bg-neutral-200">
                <Download className="h-3.5 w-3.5" aria-hidden /> {t("Κατέβασμα SVG (ανοιχτό φόντο)")}
              </a>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-6 rounded-2xl border border-white/15 bg-white/[0.04] p-6">
            <BrandMark size={48} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/syrvane-icon.svg" alt={t("Εικονίδιο εφαρμογής Syrvane")} className="h-12 w-12" />
            <p className="max-w-md text-sm text-white/75">{t("Το σήμα μπαίνει πάντα με τα τρία χρώματα, σε σκούρο ή ανοιχτό φόντο. Το όνομα γράφεται με μικρά: syrvane.")}</p>
            <a href="/brand/syrvane-icon.svg" download className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 hover:bg-white/15">
              <Download className="h-3.5 w-3.5" aria-hidden /> {t("Κατέβασμα εικονιδίου")}
            </a>
          </div>
        </section>

        <section aria-labelledby="color-title">
          <h2 id="color-title" className="font-display text-2xl font-bold">{t("Χρώματα")}</h2>
          <p className="mt-2 max-w-2xl text-white/75">{t("Η αντίθεση κειμένου πάνω σε κάθε χρώμα πληροί το επίπεδο AA του WCAG (τουλάχιστον 4,5 προς 1).")}</p>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex h-24 items-end rounded-2xl syr-grad p-4 font-display text-lg font-bold text-snow" role="img" aria-label={t("Η διαβάθμιση της Syrvane: μπλε, βιολετί, ροζ")}>
              {t("Διαβάθμιση")} <span className="ml-2 font-mono text-xs font-medium opacity-80">#2563eb → #7c3aed → #db2777</span>
            </div>
            <div className="flex h-24 items-end rounded-2xl syr-night p-4 font-display text-lg font-bold text-snow" role="img" aria-label={t("Νυχτερινός ουρανός: σκούρο μωβ με μπλε και ροζ φως")}>
              {t("Νύχτα")} <span className="ml-2 font-mono text-xs font-medium opacity-80">#0f0b22 → #1a0b3a</span>
            </div>
          </div>
        </section>

        <section aria-labelledby="type-title">
          <h2 id="type-title" className="font-display text-2xl font-bold">{t("Γραμματοσειρές")}</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <p className="text-sm text-white/60">{t("Τίτλοι")}: Commissioner Bold</p>
              <p className="mt-3 font-display text-4xl font-bold tracking-[-0.04em]">Αα Ββ Γγ 123</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <p className="text-sm text-white/60">{t("Κείμενο")}: Commissioner Regular</p>
              <p className="mt-3 text-lg leading-relaxed">{t("Κάθε πρωί ανοίγετε τη Syrvane και ξέρετε τι έχει η μέρα σας.")}</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="voice-title">
          <h2 id="voice-title" className="font-display text-2xl font-bold">{t("Πώς μιλάμε")}</h2>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              [t("Απλά"), t("Γράφουμε όπως μιλάει ο πελάτης μας. «Κρατήσεις», όχι «booking engine».")],
              [t("Συγκεκριμένα"), t("Λέμε τι ακριβώς θα γίνει: «Δημοσίευση», «Αποστολή αιτήματος», «Νέα κράτηση».")],
              [t("Χωρίς πίεση"), t("Χωρίς υπερβολές και ψεύτικη βιασύνη. Ξεκινάτε δωρεάν και πληρώνετε όταν βγείτε online.")],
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

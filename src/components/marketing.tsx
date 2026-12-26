import Link from "next/link";
import { ArrowRight, Handshake, Menu, ShieldCheck } from "lucide-react";
import { isAdminEmail } from "@/lib/platform";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "./i18n";
import { ButtonLink, Logo } from "./ui";

export async function MarketingHeader() {
  const [user, t] = await Promise.all([getUser(), getT()]);
  const links = [
    { href: "/#platform", label: t("Πλατφόρμα") },
    { href: "/templates", label: t("Templates") },
    { href: "/pricing", label: t("Τιμές") },
    { href: "/help", label: t("Οδηγοί") },
    { href: "/partners", label: t("Συνεργάτες") },
    { href: "/contact", label: t("Επικοινωνία") },
  ];
  return (
    <>
      <a href="#content" className="sr-only z-50 rounded-lg bg-snow px-4 py-2 font-semibold text-navy ring-2 ring-violet-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("Μετάβαση στο περιεχόμενο")}
      </a>
      <header className="sticky top-0 z-30 border-b border-hair bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <nav aria-label={t("Κύριο μενού")} className="flex items-center gap-1 sm:gap-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-ink transition-colors hover:bg-navy/[0.05] hover:text-navy lg:block whitespace-nowrap">
                {l.label}
              </Link>
            ))}
            <LanguageSwitcher className="mx-1" />
            {user && isAdminEmail(user.email) ? (
              <Link href="/admin" className="hidden items-center gap-1.5 rounded-xl bg-navy px-3 py-2 text-sm font-semibold text-snow hover:opacity-90 sm:inline-flex">
                <ShieldCheck className="h-4 w-4" aria-hidden /> Admin
              </Link>
            ) : null}
            {user ? (
              <span className="hidden sm:block">
                <ButtonLink href="/dashboard">{t("Άνοιγμα πλατφόρμας")}</ButtonLink>
              </span>
            ) : (
              <>
                <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-ink hover:text-navy sm:block">
                  {t("Σύνδεση")}
                </Link>
                <span className="hidden sm:block">
                  <ButtonLink href="/signup">{t("Ξεκινήστε δωρεάν")}</ButtonLink>
                </span>
              </>
            )}
            {/* Phones and tablets (below 1024px): the page links behind one menu button (works without JavaScript). */}
            <details className="group relative lg:hidden">
              <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg bg-snow text-navy ring-1 ring-hair hover:bg-paper [&::-webkit-details-marker]:hidden">
                <Menu className="h-5 w-5" aria-hidden />
                <span className="sr-only">{t("Μενού")}</span>
              </summary>
              <div className="absolute right-0 top-12 w-64 rounded-2xl border border-hair bg-snow p-2 shadow-[0_20px_50px_-20px_rgb(15_23_48/0.35)]">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} className="block rounded-xl px-4 py-3 font-medium text-navy hover:bg-paper">
                    {l.label}
                  </Link>
                ))}
                <div className="my-2 border-t border-hair" />
                {user && isAdminEmail(user.email) ? (
                  <Link href="/admin" className="mb-1 flex items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-3 font-semibold text-snow">
                    <ShieldCheck className="h-4 w-4" aria-hidden /> {t("Πίνακας admin")}
                  </Link>
                ) : null}
                {user ? (
                  <Link href="/dashboard" className="block rounded-xl bg-violet-brand px-4 py-3 text-center font-semibold text-snow">
                    {t("Άνοιγμα πλατφόρμας")}
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="block rounded-xl px-4 py-3 font-medium text-navy hover:bg-paper">
                      {t("Σύνδεση")}
                    </Link>
                    <Link href="/signup" className="mt-1 block rounded-xl bg-violet-brand px-4 py-3 text-center font-semibold text-snow">
                      {t("Ξεκινήστε δωρεάν")}
                    </Link>
                  </>
                )}
              </div>
            </details>
          </nav>
        </div>
      </header>
    </>
  );
}

/** "Are you an accountant, designer or print shop?": the partner programme, on the home and pricing pages. */
export async function PartnerBand() {
  const t = await getT();
  return (
    <section aria-labelledby="partner-band" className="px-6 pb-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-hair bg-snow p-8 md:flex-row md:items-center md:p-10">
        <Handshake className="h-10 w-10 shrink-0 text-violet-brand" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 id="partner-band" className="font-display text-2xl font-bold tracking-[-0.03em] text-navy md:text-3xl">
            {t("Είστε λογιστής, γραφίστας, τυπογραφείο ή σύμβουλος;")}
          </h2>
          <p className="mt-2 max-w-2xl text-slate-ink">
            {t("Γίνετε συνεργάτης της Syrvane: προτείνετε την πλατφόρμα στους πελάτες σας και κερδίστε 20% από κάθε πληρωμή τους, κάθε μήνα, για όσο μένουν. Δωρεάν, χωρίς να πουλάτε ή να στήνετε τίποτα.")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ButtonLink href="/partners">
            {t("Γίνετε συνεργάτης")} <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export async function MarketingFooter() {
  const t = await getT();
  const cols = [
    {
      title: t("Προϊόν"),
      links: [
        { href: "/templates", label: t("Templates") },
        { href: "/for", label: t("Ανά επάγγελμα") },
        { href: "/pricing", label: t("Τιμές") },
        { href: "/signup", label: t("Δημιουργία λογαριασμού") },
      ],
    },
    {
      title: t("Βοήθεια"),
      links: [
        { href: "/help", label: t("Οδηγοί βοήθειας") },
        { href: "/help/first-site", label: t("Η πρώτη σας σελίδα") },
        { href: "/help/google", label: t("Να σας βρίσκουν στο Google") },
        { href: "/contact", label: t("Επικοινωνία") },
        { href: "/contact?topic=setup", label: t("Φτιάξτε τη σελίδα για μένα") },
      ],
    },
    {
      title: "Syrvane",
      links: [
        { href: "/about", label: t("Ποιοι είμαστε") },
        { href: "/login", label: t("Σύνδεση") },
        { href: "/partners", label: t("Γίνετε συνεργάτης") },
        { href: "/brand", label: t("Το brand μας") },
      ],
    },
    {
      title: t("Νομικά"),
      links: [
        { href: "/legal/terms", label: t("Όροι χρήσης") },
        { href: "/legal/privacy", label: t("Πολιτική απορρήτου") },
        { href: "/legal/cookies", label: t("Πολιτική cookies") },
        { href: "/legal/cookies#cookie-settings", label: t("Ρυθμίσεις cookies") },
        { href: "/legal/dpa", label: t("Σύμβαση επεξεργασίας δεδομένων") },
        { href: "/legal/acceptable-use", label: t("Αναφορά περιεχομένου") },
      ],
    },
  ];
  return (
    <footer className="syr-night syr-on-night relative mt-8">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-ink">
            {t("Η πλατφόρμα για τη μικρή επιχείρηση: ιστοσελίδα, ραντεβού, πωλήσεις και πελάτες σε ένα μέρος.")}
          </p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold text-navy">{c.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="rounded text-slate-ink hover:text-navy hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-hair">
        <p className="mx-auto max-w-6xl px-6 py-5 text-sm text-slate-ink">© {new Date().getFullYear()} Syrvane. {t("Φτιαγμένο με αγάπη στην Κύπρο")}</p>
      </div>
    </footer>
  );
}

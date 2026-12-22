import Link from "next/link";
import { Menu, ShieldCheck } from "lucide-react";
import { isAdminEmail } from "@/lib/platform";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "./i18n";
import { ButtonLink, Logo } from "./ui";

export async function MarketingHeader() {
  const [user, t] = await Promise.all([getUser(), getT()]);
  const links = [
    { href: "/templates", label: "Templates" },
    { href: "/#pricing", label: t("Τιμές") },
    { href: "/help", label: t("Οδηγοί") },
    { href: "/contact", label: t("Επικοινωνία") },
  ];
  return (
    <>
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-neutral-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("Μετάβαση στο περιεχόμενο")}
      </a>
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#120d28]/70 pl-4 pr-2 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl sm:pl-5">
          <Logo />
          <nav aria-label={t("Κύριο μενού")} className="flex items-center gap-1 sm:gap-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="hidden rounded-full px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white md:block">
                {l.label}
              </Link>
            ))}
            <LanguageSwitcher className="mx-1" />
            {user && isAdminEmail(user.email) ? (
              <Link href="/admin" className="hidden items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-2 text-sm font-bold text-neutral-900 hover:bg-amber-200 sm:inline-flex">
                <ShieldCheck className="h-4 w-4" aria-hidden /> Admin
              </Link>
            ) : null}
            {user ? (
              <span className="hidden sm:block">
                <ButtonLink href="/dashboard">{t("Οι σελίδες μου")}</ButtonLink>
              </span>
            ) : (
              <>
                <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:text-white sm:block">
                  {t("Σύνδεση")}
                </Link>
                <span className="hidden sm:block">
                  <ButtonLink href="/signup">{t("Ξεκινήστε δωρεάν")}</ButtonLink>
                </span>
              </>
            )}
            {/* Phones and tablets: everything behind one menu button (works without JavaScript). */}
            <details className="group relative md:hidden">
              <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg text-white/85 ring-1 ring-white/15 hover:bg-white/10 [&::-webkit-details-marker]:hidden">
                <Menu className="h-5 w-5" aria-hidden />
                <span className="sr-only">{t("Μενού")}</span>
              </summary>
              <div className="absolute right-0 top-12 w-64 rounded-2xl border border-white/15 bg-[#1a1236] p-2 shadow-2xl">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} className="block rounded-xl px-4 py-3 font-medium text-white/85 hover:bg-white/10">
                    {l.label}
                  </Link>
                ))}
                <div className="my-2 border-t border-white/10" />
                {user && isAdminEmail(user.email) ? (
                  <Link href="/admin" className="mb-1 flex items-center justify-center gap-1.5 rounded-xl bg-amber-300 px-4 py-3 font-bold text-neutral-900">
                    <ShieldCheck className="h-4 w-4" aria-hidden /> {t("Πίνακας admin")}
                  </Link>
                ) : null}
                {user ? (
                  <Link href="/dashboard" className="block rounded-xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 px-4 py-3 text-center font-semibold">
                    {t("Οι σελίδες μου")}
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="block rounded-xl px-4 py-3 font-medium text-white/85 hover:bg-white/10">
                      {t("Σύνδεση")}
                    </Link>
                    <Link href="/signup" className="mt-1 block rounded-xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 px-4 py-3 text-center font-semibold">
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

export async function MarketingFooter() {
  const t = await getT();
  const cols = [
    {
      title: t("Προϊόν"),
      links: [
        { href: "/templates", label: "Templates" },
        { href: "/for", label: t("Ανά επάγγελμα") },
        { href: "/#pricing", label: t("Τιμές") },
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
        { href: "/legal/dpa", label: t("Σύμβαση επεξεργασίας δεδομένων") },
        { href: "/legal/acceptable-use", label: t("Αναφορά περιεχομένου") },
      ],
    },
  ];
  return (
    <footer className="relative mt-8 border-t border-white/10 bg-[#0b0818]/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
            {t("Ιστοσελίδες με κρατήσεις και e-shop για μικρές επιχειρήσεις, επαγγελματίες και όποιον θέλει τη δική του σελίδα.")}
          </p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold text-white">{c.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="rounded text-white/70 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-6 py-5 text-sm text-white/60">© {new Date().getFullYear()} Syrvane. {t("Φτιαγμένο με αγάπη στην Κύπρο")}</p>
      </div>
    </footer>
  );
}

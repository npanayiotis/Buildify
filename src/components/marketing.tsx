import Link from "next/link";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "./i18n";
import { ButtonLink, Logo } from "./ui";

export async function MarketingHeader() {
  const [user, t] = await Promise.all([getUser(), getT()]);
  return (
    <>
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-neutral-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("Μετάβαση στο περιεχόμενο")}
      </a>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#120d28]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav aria-label={t("Κύριο μενού")} className="flex items-center gap-1 sm:gap-2">
            <Link href="/templates" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:text-white sm:block">
              Templates
            </Link>
            <Link href="/#pricing" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:text-white sm:block">
              {t("Τιμές")}
            </Link>
            <LanguageSwitcher className="mx-1" />
            {user ? (
              <ButtonLink href="/dashboard">{t("Οι σελίδες μου")}</ButtonLink>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:text-white">
                  {t("Σύνδεση")}
                </Link>
                <span className="hidden sm:block">
                  <ButtonLink href="/signup">{t("Ξεκινήστε δωρεάν")}</ButtonLink>
                </span>
              </>
            )}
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
        { href: "/#pricing", label: t("Τιμές") },
        { href: "/signup", label: t("Δημιουργία λογαριασμού") },
      ],
    },
    {
      title: t("Βοήθεια"),
      links: [
        { href: "/dashboard/support", label: t("Υποστήριξη") },
        { href: "/login", label: t("Σύνδεση") },
        { href: "/forgot-password", label: t("Ξεχάσατε τον κωδικό;") },
      ],
    },
    {
      title: "Monderna",
      links: [{ href: "/brand", label: t("Το brand μας") }],
    },
  ];
  return (
    <footer className="relative border-t border-white/10 bg-black/10">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{t("Ιστοσελίδες, κρατήσεις και e-shop για επιχειρήσεις στην Κύπρο.")}</p>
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
        <p className="mx-auto max-w-6xl px-6 py-5 text-sm text-white/60">© {new Date().getFullYear()} Monderna. {t("Φτιαγμένο με αγάπη στην Κύπρο")}</p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "./i18n";
import { ButtonLink, Logo } from "./ui";

export async function MarketingHeader() {
  const [user, t] = await Promise.all([getUser(), getT()]);
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0f0b24]/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/templates" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:text-white sm:block">
            Templates
          </Link>
          <Link href="/#pricing" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:text-white sm:block">
            {t("Τιμές")}
          </Link>
          <LanguageSwitcher className="mx-1" />
          {user ? (
            <ButtonLink href="/dashboard">{t("Οι σελίδες μου")}</ButtonLink>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:text-white">
                {t("Σύνδεση")}
              </Link>
              <ButtonLink href="/signup" className="hidden sm:inline-flex">{t("Ξεκινήστε δωρεάν")}</ButtonLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export async function MarketingFooter() {
  const t = await getT();
  return (
    <footer className="relative border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-sm text-white/50">
        <Logo />
        <span>© {new Date().getFullYear()} Monderna · {t("Φτιαγμένο με αγάπη στην Κύπρο")}</span>
      </div>
    </footer>
  );
}

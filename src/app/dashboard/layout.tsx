import Link from "next/link";
import { headers } from "next/headers";
import { LogOut, ShieldCheck } from "lucide-react";
import { NotificationBell } from "@/components/notifications";
import { logout } from "@/app/(auth)/actions";
import { GlowOrbs } from "@/components/effects";
import { Logo } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "@/components/i18n";
import { isAdminEmail } from "@/lib/platform";

export const metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const wanted = (await headers()).get("x-syr-path");
  const user = await requireUser(wanted && wanted.startsWith("/dashboard") ? wanted : "/dashboard");
  const t = await getT();
  const item = "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5";
  const links = [
    { href: "/dashboard", label: t("Οι σελίδες μου"), className: item },
    { href: "/templates", label: "Templates", className: item },
    { href: "/help", label: t("Οδηγοί"), className: item },
    { href: "/dashboard/support", label: t("Υποστήριξη"), className: item },
    { href: "/dashboard/partner", label: t("Συνεργάτες"), className: item },
    { href: "/dashboard/account", label: t("Λογαριασμός"), className: item },
  ];
  return (
    <div className="mn-bg relative isolate min-h-screen overflow-x-clip">
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-neutral-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("Μετάβαση στο περιεχόμενο")}
      </a>
      <GlowOrbs className="opacity-60" />
      <header className="border-b border-white/10 bg-white/[0.06]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Logo />
            <nav aria-label={t("Κύριο μενού")} className="hidden gap-1 lg:flex">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={l.className}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <NotificationBell />
            {isAdminEmail(user.email) ? (
              <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-2.5 py-2 text-sm font-bold sm:px-3.5 text-neutral-900 shadow-lg shadow-amber-500/20 hover:bg-amber-200">
                <ShieldCheck className="h-4 w-4" aria-hidden /> <span className="sr-only sm:not-sr-only">{t("Πίνακας admin")}</span>
              </Link>
            ) : null}
            <LanguageSwitcher />
            <span className="hidden max-w-[220px] truncate text-sm text-white/60 xl:block">{user.email}</span>
            <form action={logout}>
              <button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/5" title={t("Αποσύνδεση")}>
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t("Έξοδος")}</span>
              </button>
            </form>
          </div>
        </div>
        {/* On phones the menu sits on its own row so nothing is hidden. */}
        <nav aria-label={t("Κύριο μενού")} className="flex gap-1 overflow-x-auto border-t border-white/10 px-4 py-2 lg:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`${l.className} shrink-0 whitespace-nowrap`}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-10 outline-none">{children}</main>
    </div>
  );
}

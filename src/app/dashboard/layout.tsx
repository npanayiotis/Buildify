import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/(auth)/actions";
import { GlowOrbs } from "@/components/effects";
import { Logo } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "@/components/i18n";
import { isAdminEmail } from "@/lib/platform";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  const t = await getT();
  return (
    <div className="mn-bg relative isolate min-h-screen">
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-neutral-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("Μετάβαση στο περιεχόμενο")}
      </a>
      <GlowOrbs className="opacity-60" />
      <header className="border-b border-white/10 bg-white/[0.06]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Logo />
            <nav aria-label={t("Κύριο μενού")} className="hidden gap-1 sm:flex">
              <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5">
                {t("Οι σελίδες μου")}
              </Link>
              <Link href="/templates" className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5">
                Templates
              </Link>
              <Link href="/dashboard/support" className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5">
                {t("Υποστήριξη")}
              </Link>
              {isAdminEmail(user.email) ? (
                <Link href="/admin" className="rounded-lg px-3 py-2 text-sm font-semibold text-amber-200 hover:bg-white/5">
                  Admin
                </Link>
              ) : null}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <span className="hidden text-sm text-white/60 md:block">{user.email}</span>
            <form action={logout}>
              <button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/5" title={t("Αποσύνδεση")}>
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t("Έξοδος")}</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-10 outline-none">{children}</main>
    </div>
  );
}

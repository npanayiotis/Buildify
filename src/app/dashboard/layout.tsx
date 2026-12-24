import Link from "next/link";
import { headers } from "next/headers";
import { LogOut, ShieldCheck } from "lucide-react";
import { NotificationBell } from "@/components/notifications";
import { logout } from "@/app/(auth)/actions";
import { Logo } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "@/components/i18n";
import { isAdminUser } from "@/lib/platform";
import { VerifyBanner } from "@/components/verify-banner";
import { siteActivity } from "@/lib/activity";
import { workspaceSites } from "@/lib/today";
import { MobileMenu, WorkspaceNav } from "./nav";

export const metadata = { robots: { index: false, follow: false } };

/**
 * The workspace: a sidebar with the business's tools on the left, the work on the right.
 * On phones the same menu sits behind a button in the top bar.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const wanted = (await headers()).get("x-syr-path");
  const user = await requireUser(wanted && wanted.startsWith("/dashboard") ? wanted : "/dashboard");
  const t = await getT();
  const list = await workspaceSites(user.id);
  const activity = await siteActivity(list.map((s) => s.id));
  const attention = Object.values(activity).reduce((a, x) => a + x.messages + x.bookings + x.orders, 0);
  const admin = isAdminUser(user);

  const footer = (
    <div className="space-y-3 border-t border-hair pt-4">
      {admin ? (
        <Link href="/admin" className="flex items-center gap-2 rounded-lg bg-navy px-3 py-2 text-sm font-semibold text-snow hover:opacity-90">
          <ShieldCheck className="h-4 w-4" aria-hidden /> {t("Πίνακας admin")}
        </Link>
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <LanguageSwitcher />
        <form action={logout}>
          <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-ink hover:bg-navy/[0.05] hover:text-navy" title={t("Αποσύνδεση")}>
            <LogOut className="h-4 w-4" aria-hidden /> {t("Έξοδος")}
          </button>
        </form>
      </div>
      <p className="truncate px-1 text-xs text-slate-ink" title={user.email}>
        {user.email}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen">
      <a href="#content" className="sr-only z-50 rounded-lg bg-snow px-4 py-2 font-semibold text-navy ring-2 ring-violet-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("Μετάβαση στο περιεχόμενο")}
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-hair syr-rail px-4 py-5 lg:flex">
        <div className="flex items-center justify-between px-1">
          <Logo />
          <NotificationBell align="start" />
        </div>
        <div className="mt-8 flex-1 overflow-y-auto">
          <WorkspaceNav attention={attention} />
        </div>
        {footer}
      </aside>

      {/* Phone and tablet top bar */}
      <header className="sticky top-0 z-30 border-b border-hair bg-paper/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <Logo />
          <div className="flex items-center gap-1">
            <NotificationBell />
            <MobileMenu label={t("Μενού")} dot={attention > 0}>
              <WorkspaceNav attention={attention} />
              <div className="mt-4">{footer}</div>
            </MobileMenu>
          </div>
        </div>
      </header>

      <main id="content" tabIndex={-1} className="outline-none lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {!user.emailVerifiedAt ? <VerifyBanner email={user.email} /> : null}
          {children}
        </div>
      </main>
    </div>
  );
}

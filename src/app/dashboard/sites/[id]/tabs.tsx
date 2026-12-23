"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Inbox, LayoutDashboard, Lock, Newspaper, Settings, ShoppingBag, Users } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; icon: typeof Newspaper; locked?: boolean; count?: number };

/** Navigation between the parts of one site in the dashboard. */
export function SiteTabs({
  siteId,
  locks,
  counts,
  canManage = true,
}: {
  siteId: string;
  locks: { booking: boolean; shop: boolean };
  counts: { messages: number; bookings: number; orders: number };
  canManage?: boolean;
}) {
  const t = useT();
  const path = usePathname();
  const base = `/dashboard/sites/${siteId}`;
  const tabs: Tab[] = [
    { href: base, label: t("Επισκόπηση"), icon: LayoutDashboard },
    { href: `${base}/messages`, label: t("Μηνύματα"), icon: Inbox, count: counts.messages },
    { href: `${base}/bookings`, label: t("Κρατήσεις"), icon: CalendarDays, locked: locks.booking, count: counts.bookings },
    { href: `${base}/shop`, label: t("E-shop"), icon: ShoppingBag, locked: locks.shop, count: counts.orders },
    ...(canManage
      ? [
          { href: `${base}/customers`, label: t("Πελάτες"), icon: Users },
          { href: `${base}/blog`, label: t("Blog"), icon: Newspaper },
          { href: `${base}/settings`, label: t("Ρυθμίσεις"), icon: Settings },
        ]
      : []),
  ];
  return (
    <nav aria-label={t("Ενότητες της επιχείρησης")} className="-mx-1 flex gap-1 overflow-x-auto border-b border-hair pb-px">
      {tabs.map((tab) => {
        const active = tab.href === base ? path === base : path.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition",
              active ? "border-violet-brand text-navy" : "border-transparent text-slate-ink hover:text-navy",
            )}
          >
            <tab.icon className="h-4 w-4" aria-hidden />
            {tab.label}
            {tab.count ? (
              <span className="tabular grid min-w-5 place-items-center rounded-full bg-violet-brand px-1.5 text-[11px] font-bold leading-5 text-snow" aria-label={t("{n} νέα", { n: tab.count })}>
                {tab.count}
              </span>
            ) : null}
            {tab.locked ? <Lock className="h-3.5 w-3.5 text-slate-ink/70" aria-label={t("Δεν περιλαμβάνεται στο πακέτο")} /> : null}
          </Link>
        );
      })}
    </nav>
  );
}

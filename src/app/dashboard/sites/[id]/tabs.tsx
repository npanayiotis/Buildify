"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, Lock, Newspaper, ShoppingBag } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; icon: typeof Newspaper; locked?: boolean };

/** Navigation between the parts of one site in the dashboard. */
export function SiteTabs({ siteId, locks }: { siteId: string; locks: { booking: boolean; shop: boolean } }) {
  const t = useT();
  const path = usePathname();
  const base = `/dashboard/sites/${siteId}`;
  const tabs: Tab[] = [
    { href: base, label: t("Επισκόπηση"), icon: LayoutDashboard },
    { href: `${base}/blog`, label: t("Blog"), icon: Newspaper },
    { href: `${base}/bookings`, label: t("Κρατήσεις"), icon: CalendarDays, locked: locks.booking },
    { href: `${base}/shop`, label: t("E-shop"), icon: ShoppingBag, locked: locks.shop },
  ];
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto border-b border-white/10 pb-px">
      {tabs.map((tab) => {
        const active = tab.href === base ? path === base : path.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition",
              active ? "border-purple-400 text-white" : "border-transparent text-white/55 hover:text-white",
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
            {tab.locked ? <Lock className="h-3.5 w-3.5 text-white/35" /> : null}
          </Link>
        );
      })}
    </nav>
  );
}

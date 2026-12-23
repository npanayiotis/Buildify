"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Building2, Handshake, LayoutDashboard, LifeBuoy, Menu, Plus, UserRound, type LucideIcon } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean; count?: number };

/** The workspace's main menu. Same links in the desktop sidebar and the phone menu. */
export function WorkspaceNav({ attention = 0 }: { attention?: number }) {
  const t = useT();
  const path = usePathname() ?? "";
  const main: Item[] = [
    { href: "/dashboard", label: t("Σήμερα"), icon: LayoutDashboard, exact: true, count: attention },
    { href: "/dashboard/sites", label: t("Οι επιχειρήσεις μου"), icon: Building2 },
  ];
  const more: Item[] = [
    { href: "/dashboard/partner", label: t("Συνεργάτες"), icon: Handshake },
    { href: "/help", label: t("Οδηγοί"), icon: BookOpen },
    { href: "/dashboard/support", label: t("Υποστήριξη"), icon: LifeBuoy },
    { href: "/dashboard/account", label: t("Λογαριασμός"), icon: UserRound },
  ];
  const isActive = (i: Item) =>
    i.exact ? path === i.href : path === i.href || path.startsWith(`${i.href}/`) || (i.href === "/dashboard/sites" && path.startsWith("/dashboard/new"));
  const row = (i: Item) => {
    const active = isActive(i);
    return (
      <li key={i.href}>
        <Link
          href={i.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            active ? "bg-snow text-navy shadow-[0_1px_2px_rgb(15_23_48/0.08)] ring-1 ring-hair" : "text-slate-ink hover:bg-navy/[0.05] hover:text-navy",
          )}
        >
          <i.icon className={cn("h-4 w-4 shrink-0", active ? "text-violet-brand" : "")} aria-hidden />
          <span className="flex-1 truncate">{i.label}</span>
          {i.count ? (
            <span className="tabular grid min-w-5 place-items-center rounded-full bg-violet-brand px-1.5 text-[11px] font-bold leading-5 text-snow" aria-label={t("{n} χρειάζονται προσοχή", { n: i.count })}>
              {i.count}
            </span>
          ) : null}
        </Link>
      </li>
    );
  };
  return (
    <nav aria-label={t("Κύριο μενού")} className="space-y-6">
      <ul className="space-y-1">{main.map(row)}</ul>
      <Link
        href="/dashboard/new"
        className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#b9c0d0] px-3 py-2 text-sm font-semibold text-navy hover:border-violet-brand hover:text-violet-deep"
      >
        <Plus className="h-4 w-4" aria-hidden /> {t("Νέα επιχείρηση")}
      </Link>
      <ul className="space-y-1 border-t border-hair pt-4">{more.map(row)}</ul>
    </nav>
  );
}

/** The phone menu: a native <details> (works without JavaScript) that closes itself after navigating. */
export function MobileMenu({ label, dot, children }: { label: string; dot: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [path]);
  return (
    <details ref={ref} className="group relative">
      <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg bg-snow text-navy ring-1 ring-hair [&::-webkit-details-marker]:hidden">
        <Menu className="h-5 w-5" aria-hidden />
        <span className="sr-only">{label}</span>
        {dot ? <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-violet-brand ring-2 ring-paper" aria-hidden /> : null}
      </summary>
      <div className="absolute right-0 top-12 max-h-[80vh] w-72 overflow-y-auto rounded-2xl border border-hair bg-paper p-3 shadow-[0_20px_50px_-20px_rgb(15_23_48/0.35)]">{children}</div>
    </details>
  );
}

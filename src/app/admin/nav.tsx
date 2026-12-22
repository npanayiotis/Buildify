"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BellRing, CreditCard, Megaphone, Globe, Handshake, LayoutTemplate, LifeBuoy, Users, HandCoins } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Επισκόπηση", icon: BarChart3 },
  { href: "/admin/pending", label: "Εκκρεμότητες", icon: BellRing },
  { href: "/admin/payments", label: "Πληρωμές", icon: CreditCard },
  { href: "/admin/sources", label: "Πηγές πελατών", icon: Megaphone },
  { href: "/admin/partners", label: "Συνεργάτες", icon: HandCoins },
  { href: "/admin/users", label: "Χρήστες", icon: Users },
  { href: "/admin/sites", label: "Sites", icon: Globe },
  { href: "/admin/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/admin/leads", label: "Αιτήματα πελατών", icon: Handshake },
  { href: "/admin/support", label: "Υποστήριξη", icon: LifeBuoy },
];

export function AdminNav({ pending = 0 }: { pending?: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="-mb-px flex gap-1 overflow-x-auto">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition",
              active ? "border-amber-300 text-white" : "border-transparent text-white/55 hover:text-white",
            )}
          >
            <t.icon className="h-4 w-4" aria-hidden /> {t.label}
            {t.href === "/admin/pending" && pending ? (
              <span className="rounded-full bg-amber-300 px-1.5 py-0.5 text-[11px] font-bold leading-none text-neutral-900">
                {pending}
                <span className="sr-only"> εκκρεμότητες</span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

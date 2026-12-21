"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Globe, Handshake, LayoutTemplate, LifeBuoy, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Επισκόπηση", icon: BarChart3 },
  { href: "/admin/users", label: "Χρήστες", icon: Users },
  { href: "/admin/sites", label: "Sites", icon: Globe },
  { href: "/admin/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/admin/leads", label: "Αιτήματα πελατών", icon: Handshake },
  { href: "/admin/support", label: "Υποστήριξη", icon: LifeBuoy },
];

export function AdminNav() {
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
          </Link>
        );
      })}
    </nav>
  );
}

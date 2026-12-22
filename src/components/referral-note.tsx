"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useT } from "@/components/i18n";
import { ATTRIBUTION_COOKIE, parseAttribution } from "@/lib/attribution";

/** Pages of the platform itself (not customers' sites, the dashboard or the admin). */
const PRIVATE = ["/dashboard", "/admin", "/s/", "/share", "/editor", "/api", "/account-closed"];
const DISMISSED = "syr-ref-note-closed";

/**
 * "Recommended by …": on pages opened from a partner's link (or later visits within the 90 days),
 * a small note names the person who recommended Syrvane. People trust a recommendation from someone they know.
 */
export function ReferralNote() {
  const t = useT();
  const path = usePathname() ?? "/";
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    if (PRIVATE.some((p) => path.startsWith(p))) return;
    let code: string | null = null;
    try {
      if (sessionStorage.getItem(DISMISSED)) return;
      code = new URL(window.location.href).searchParams.get("ref");
      if (!code) {
        const raw = document.cookie.split("; ").find((c) => c.startsWith(`${ATTRIBUTION_COOKIE}=`));
        code = parseAttribution(raw?.slice(ATTRIBUTION_COOKIE.length + 1)).ref ?? null;
      }
    } catch {
      return;
    }
    if (!code) return;
    let alive = true;
    fetch(`/api/partner-intro?code=${encodeURIComponent(code)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { name?: string | null } | null) => alive && setName(d?.name ?? null))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [path]);

  if (!name || PRIVATE.some((p) => path.startsWith(p))) return null;
  return (
    <aside
      aria-label={t("Σύσταση")}
      className="fixed bottom-4 left-4 right-24 z-40 max-w-sm rounded-2xl border border-white/15 bg-[#1a1438]/95 p-4 pr-10 shadow-2xl shadow-black/40 backdrop-blur sm:right-auto"
    >
      <p className="text-sm text-white/70">{t("Σας το συστήνει")}</p>
      <p className="font-display text-base font-bold text-white">{name}</p>
      <p className="mt-1 text-sm text-white/70">{t("Φτιάξτε την ιστοσελίδα σας και δοκιμάστε τη δωρεάν για 7 μέρες.")}</p>
      <button
        type="button"
        onClick={() => {
          try {
            sessionStorage.setItem(DISMISSED, "1");
          } catch {
            /* ignore */
          }
          setName(null);
        }}
        className="absolute right-2 top-2 rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
        aria-label={t("Κλείσιμο")}
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </aside>
  );
}

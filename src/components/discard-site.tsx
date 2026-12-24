"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { discardSite } from "@/app/dashboard/actions";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

/**
 * «Απόρριψη»: for a business that was only tried out. First click asks, second click throws it away and opens
 * the template picker. `tone` matches where it sits: the light editor bar or the dark dashboard.
 */
export function DiscardSite({ siteId, tone = "dark", compact = false }: { siteId: string; tone?: "light" | "dark"; compact?: boolean }) {
  const t = useT();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const light = tone === "light";

  const confirm = () =>
    start(async () => {
      const res = await discardSite(siteId);
      if (res?.error) setError(res.error);
    });

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        title={t("Απόρριψη: δεν θέλω αυτό το template")}
        aria-label={t("Απόρριψη: δεν θέλω αυτό το template")}
        className={cn(
          "flex items-center gap-1.5 rounded-lg p-2 text-sm font-semibold ring-1 transition",
          light ? "text-zinc-600 ring-zinc-200 hover:bg-red-50 hover:text-red-700" : "text-white/70 ring-white/15 hover:bg-red-500/10 hover:text-red-300",
          !compact && "sm:px-3",
        )}
      >
        <Trash2 className="h-4 w-4" aria-hidden />
        {compact ? null : <span className="hidden sm:inline">{t("Απόρριψη")}</span>}
      </button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-label={t("Απόρριψη αυτής της σελίδας;")}
      className={cn("flex flex-wrap items-center gap-2 rounded-lg px-3 py-1.5 text-sm ring-1", light ? "bg-red-50 text-red-800 ring-red-200" : "bg-red-500/10 text-red-200 ring-red-400/30")}
    >
      <span className="font-medium">{error ?? t("Να σβηστεί αυτή η σελίδα και ό,τι γράψατε;")}</span>
      {error ? null : (
        <button
          type="button"
          onClick={confirm}
          disabled={pending}
          autoFocus
          className="flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
          {t("Ναι, απόρριψη")}
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          setAsking(false);
          setError(null);
        }}
        disabled={pending}
        className={cn("rounded-md px-2.5 py-1 font-semibold", light ? "text-zinc-700 hover:bg-white" : "text-white/80 hover:bg-white/10")}
      >
        {t("Άκυρο")}
      </button>
    </div>
  );
}

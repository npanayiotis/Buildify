"use client";

import { createContext, useContext, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { makeT, type Locale } from "@/lib/i18n";
import { setLocale } from "@/lib/i18n/actions";
import { cn } from "@/lib/utils";

const Ctx = createContext<Locale>("el");

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}

export function useLocale() {
  return useContext(Ctx);
}

export function useT() {
  const locale = useContext(Ctx);
  return useMemo(() => makeT(locale), [locale]);
}

/** EL / EN switch. */
export function LanguageSwitcher({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div
      className={cn(
        "flex items-center rounded-full p-0.5 text-xs font-bold",
        tone === "dark" ? "bg-white/10 ring-1 ring-white/15" : "bg-zinc-100 ring-1 ring-zinc-200",
        pending && "opacity-60",
        className,
      )}
      role="group"
      aria-label="Language"
    >
      {(["el", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() =>
            start(async () => {
              await setLocale(l);
              router.refresh();
            })
          }
          aria-pressed={locale === l}
          className={cn(
            "rounded-full px-2.5 py-1 transition",
            locale === l
              ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              : tone === "dark"
                ? "text-white/60 hover:text-white"
                : "text-zinc-500 hover:text-zinc-900",
          )}
        >
          {l === "el" ? "ΕΛ" : "EN"}
        </button>
      ))}
    </div>
  );
}

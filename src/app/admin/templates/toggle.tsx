"use client";

import { useOptimistic, useTransition } from "react";
import { setTemplateEnabled } from "../actions";

export function TemplateToggle({ id, name, on }: { id: string; name: string; on: boolean }) {
  const [value, setValue] = useOptimistic(on);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={`${name}: ${value ? "πωλείται" : "κρυφό"}`}
      disabled={pending}
      onClick={() =>
        start(async () => {
          setValue(!value);
          await setTemplateEnabled(id, !value);
        })
      }
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${value ? "bg-emerald-500" : "bg-white/20"}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${value ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

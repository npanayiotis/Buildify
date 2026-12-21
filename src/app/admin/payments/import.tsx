"use client";

import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { importStripePayments } from "../actions";

export function ImportPayments() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => setMsg(await importStripePayments()))}
        className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15 disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 ${pending ? "animate-spin" : ""}`} aria-hidden /> {pending ? "Φόρτωση..." : "Φόρτωση από Stripe"}
      </button>
      <p role="status" className={`text-sm ${msg?.error ? "text-red-300" : "text-emerald-300"}`}>
        {msg?.ok ?? msg?.error ?? ""}
      </p>
    </div>
  );
}

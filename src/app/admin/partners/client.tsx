"use client";

import { useActionState } from "react";
import { recordPartnerPayout } from "../actions";

/** "I sent the transfer": marks everything payable for this partner as paid, with the bank reference. */
export function PayoutButton({ partnerId, amount }: { partnerId: string; amount: string }) {
  const [state, action, pending] = useActionState(recordPartnerPayout.bind(null, partnerId), undefined);
  if (state?.ok) return <p className="text-sm text-emerald-300">{state.ok}</p>;
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input name="reference" placeholder="Αναφορά μεταφοράς" aria-label="Αναφορά μεταφοράς" className="w-44 rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs ring-1 ring-white/15" />
      <button disabled={pending} className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30 disabled:opacity-60">
        {pending ? "..." : `Πλήρωσα ${amount}`}
      </button>
      {state?.error ? <span className="text-xs text-red-300">{state.error}</span> : null}
    </form>
  );
}

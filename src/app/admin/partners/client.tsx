"use client";

import { useActionState } from "react";
import { payAllPartnersStripe, payPartnerStripe, recordPartnerPayout } from "../actions";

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

/** One partner, paid straight to their Stripe account. */
export function StripePayButton({ partnerId, amount }: { partnerId: string; amount: string }) {
  const [state, action, pending] = useActionState(payPartnerStripe.bind(null, partnerId), undefined);
  if (state?.ok) return <p className="text-sm text-emerald-300">{state.ok}</p>;
  return (
    <form action={action} className="space-y-1">
      <button
        disabled={pending}
        onClick={(e) => {
          if (!confirm(`Να σταλούν ${amount} μέσω Stripe;`)) e.preventDefault();
        }}
        className="rounded-lg bg-purple-500/25 px-3 py-1.5 text-xs font-semibold text-violet-deep ring-1 ring-purple-400/40 hover:bg-purple-500/35 disabled:opacity-60"
      >
        {pending ? "Αποστολή..." : `Πλήρωσε ${amount} μέσω Stripe`}
      </button>
      {state?.error ? <p className="text-xs text-red-300">{state.error}</p> : null}
    </form>
  );
}

/** Everyone with a ready Stripe account and at least the minimum, in one press. */
export function PayAllButton({ count, amount }: { count: number; amount: string }) {
  const [state, action, pending] = useActionState(payAllPartnersStripe, undefined);
  return (
    <form action={action} className="space-y-2">
      <button
        disabled={pending || count === 0}
        onClick={(e) => {
          if (!confirm(`Να σταλούν ${amount} σε ${count} συνεργάτες μέσω Stripe;`)) e.preventDefault();
        }}
        className="rounded-xl bg-purple-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-purple-500/20 hover:bg-purple-400 disabled:opacity-50"
      >
        {pending ? "Αποστολή..." : `Πλήρωσε όλους μέσω Stripe (${count}, ${amount})`}
      </button>
      {state?.ok ? <p className="text-sm text-emerald-300">{state.ok}</p> : null}
      {state?.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
    </form>
  );
}

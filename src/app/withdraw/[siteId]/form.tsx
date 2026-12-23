"use client";

import { useActionState } from "react";
import { submitWithdrawal, type WithdrawState } from "./actions";
import { WITHDRAW_TEXT, type WithdrawLang } from "./strings";

const field = "mt-1 w-full rounded-xl border border-zinc-300 bg-[#fff] px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15";

export function WithdrawForm({ siteId, lang, shopUrl, color }: { siteId: string; lang: WithdrawLang; shopUrl: string; color: string }) {
  const T = WITHDRAW_TEXT[lang];
  const [state, action, pending] = useActionState<WithdrawState, FormData>(submitWithdrawal.bind(null, siteId, lang), undefined);

  if (state?.done) {
    const d = state.done;
    return (
      <div role="status">
        <h2 className="text-xl font-bold">{T.doneTitle}</h2>
        <p className="mt-2 text-zinc-600">{T.doneBody.replace("{email}", d.email)}</p>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-xl bg-zinc-100 p-4 text-sm">
          <dt className="text-zinc-500">{T.name}</dt>
          <dd className="font-medium">{d.name}</dd>
          <dt className="text-zinc-500">Email</dt>
          <dd className="font-medium">{d.email}</dd>
          <dt className="text-zinc-500">{T.order}</dt>
          <dd className="font-medium">#{d.order}</dd>
          {d.note ? (
            <>
              <dt className="text-zinc-500">{T.note}</dt>
              <dd className="font-medium">{d.note}</dd>
            </>
          ) : null}
          <dt className="text-zinc-500">{T.when}</dt>
          <dd className="font-medium">{d.when}</dd>
        </dl>
        <p className="mt-4 text-sm text-zinc-600">{T.after}</p>
        <a href={shopUrl} className="mt-6 inline-block font-semibold underline">
          {T.back}
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="w-name" className="text-sm font-medium">
          {T.name}
        </label>
        <input id="w-name" name="name" required autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="w-email" className="text-sm font-medium">
          {T.email}
        </label>
        <input id="w-email" name="email" type="email" required autoComplete="email" className={field} />
      </div>
      <div>
        <label htmlFor="w-order" className="text-sm font-medium">
          {T.order}
        </label>
        <input id="w-order" name="order" required inputMode="numeric" aria-describedby="w-order-hint" className={field} />
        <p id="w-order-hint" className="mt-1 text-xs text-zinc-500">
          {T.orderHint}
        </p>
      </div>
      <div>
        <label htmlFor="w-note" className="text-sm font-medium">
          {T.note} <span className="font-normal text-zinc-500">({T.optional})</span>
        </label>
        <textarea id="w-note" name="note" rows={3} className={field} />
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state?.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {state.error}
        </p>
      ) : null}
      <button disabled={pending} className="w-full rounded-xl px-4 py-3 font-semibold text-[#fff] disabled:opacity-60" style={{ background: color }}>
        {pending ? T.sending : T.confirm}
      </button>
    </form>
  );
}

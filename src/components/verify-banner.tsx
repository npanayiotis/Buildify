"use client";

import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { resendVerification } from "@/app/dashboard/verify-actions";
import { useT } from "@/components/i18n";

/** Shown until the owner confirms their email address. */
export function VerifyBanner({ email }: { email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(resendVerification, undefined);
  return (
    <div role="status" className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm">
      <MailCheck className="h-5 w-5 shrink-0 text-amber-300" aria-hidden />
      <p className="min-w-0 flex-1">
        {t("Επιβεβαιώστε το email σας: σας στείλαμε σύνδεσμο στο {email}. Αν ο σύνδεσμος έληξε, ζητήστε νέο.", { email })}
        {state?.ok ? <span className="ml-1 font-medium text-sea">{state.ok}</span> : null}
        {state?.error ? <span className="ml-1 font-medium text-red-300">{state.error}</span> : null}
      </p>
      <form action={action}>
        <button disabled={pending} className="rounded-lg border border-hair px-3 py-1.5 font-semibold hover:bg-white/5 disabled:opacity-60">
          {t("Στείλτε ξανά")}
        </button>
      </form>
    </div>
  );
}

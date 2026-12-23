"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { useT } from "@/components/i18n";
import { withdrawFromSubscription, type ActionState } from "../../actions";

/**
 * The withdrawal function for a new subscription (EU law): «Υπαναχώρηση από τη σύμβαση εδώ», then a separate
 * confirmation step, available for the whole 14 days after the first payment.
 */
export function WithdrawSubscription({ siteId, until, contract }: { siteId: string; until: string; contract: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ActionState>(undefined);
  const [pending, start] = useTransition();

  if (state?.ok)
    return (
      <p role="status" className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 ring-1 ring-emerald-400/25">
        {state.ok}
      </p>
    );

  return (
    <div className="mt-4 rounded-xl bg-white/[0.03] px-4 py-3 text-sm ring-1 ring-white/10">
      <p className="text-white/70">{t("Μέχρι τις {date} μπορείτε να υπαναχωρήσετε από τη συνδρομή χωρίς λόγο και να πάρετε πίσω όλο το ποσό.", { date: until })}</p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="mt-2 font-semibold text-white underline underline-offset-2 hover:text-white/80">
          {t("Υπαναχώρηση από τη σύμβαση εδώ")}
        </button>
      ) : (
        <div className="mt-3 space-y-3">
          <p>
            {t("Σύμβαση")}: <strong>{contract}</strong>
          </p>
          <p className="text-white/60">{t("Η συνδρομή σταματά αμέσως, η σελίδα βγαίνει offline και το ποσό επιστρέφεται στην κάρτα σας. Το περιεχόμενο δεν σβήνεται.")}</p>
          {state?.error ? (
            <p role="alert" className="text-red-300">
              {state.error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="danger" disabled={pending} onClick={() => start(async () => setState(await withdrawFromSubscription(siteId)))}>
              {pending ? t("Περιμένετε…") : t("Επιβεβαίωση υπαναχώρησης")}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              {t("Άκυρο")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

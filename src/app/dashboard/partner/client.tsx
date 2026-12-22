"use client";

import { useActionState, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { useT } from "@/components/i18n";
import { joinPartnerProgram, savePayoutDetails, type PartnerState } from "./actions";

function Result({ state }: { state: PartnerState }) {
  if (state?.ok) return <p className="text-sm text-emerald-300">{state.ok}</p>;
  if (state?.error) return <p className="text-sm text-red-300">{state.error}</p>;
  return null;
}

export function JoinForm() {
  const t = useT();
  const [state, action, pending] = useActionState<PartnerState, FormData>(joinPartnerProgram, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className="flex items-start gap-3 text-sm text-white/80">
        <input type="checkbox" name="terms" required className="mt-1 h-4 w-4 accent-purple-500" />
        <span>
          {t("Αποδέχομαι τους")}{" "}
          <a href="/partners#terms" target="_blank" className="font-semibold text-purple-200 underline underline-offset-2">
            {t("όρους του προγράμματος συνεργατών")}
          </a>
          .
        </span>
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? t("Μισό λεπτό...") : t("Γίνομαι συνεργάτης")}
      </Button>
      <Result state={state} />
    </form>
  );
}

export function CopyLink({ value, label }: { value: string; label: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Input readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
      <Button
        type="button"
        variant="secondary"
        className="shrink-0"
        onClick={async () => {
          await navigator.clipboard?.writeText(value).catch(() => {});
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
      >
        {done ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {done ? t("Αντιγράφηκε") : t("Αντιγραφή")}
      </Button>
    </div>
  );
}

export function PayoutForm({ name, iban }: { name: string; iban: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<PartnerState, FormData>(savePayoutDetails, undefined);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="payoutName">{t("Δικαιούχος λογαριασμού")}</Label>
          <Input id="payoutName" name="payoutName" defaultValue={name} required maxLength={120} autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="payoutIban">IBAN</Label>
          <Input id="payoutIban" name="payoutIban" defaultValue={iban} required maxLength={42} placeholder="CY00 0000 0000 0000 0000 0000 0000" autoCapitalize="characters" spellCheck={false} />
        </div>
      </div>
      <Button type="submit" variant="secondary" disabled={pending}>
        {t("Αποθήκευση")}
      </Button>
      <Result state={state} />
    </form>
  );
}

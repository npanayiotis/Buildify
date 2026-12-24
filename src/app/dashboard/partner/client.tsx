"use client";

import { useActionState, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { useT } from "@/components/i18n";
import { joinPartnerProgram, saveDisplayName, savePayoutDetails, type PartnerState } from "./actions";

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
          <a href="/partners#terms" target="_blank" className="font-semibold text-violet-deep underline underline-offset-2">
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

export function DisplayNameForm({ value, fallback }: { value: string; fallback: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<PartnerState, FormData>(saveDisplayName, undefined);
  return (
    <form action={action} className="space-y-2">
      <Label htmlFor="displayName">{t("Το όνομα που βλέπουν οι πελάτες σας")}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input id="displayName" name="displayName" defaultValue={value} maxLength={60} placeholder={fallback} />
        <Button type="submit" variant="secondary" disabled={pending} className="shrink-0">
          {t("Αποθήκευση")}
        </Button>
      </div>
      <Result state={state} />
    </form>
  );
}

/** A ready text with the partner's link already in it: copy, or send straight from WhatsApp or email. */
export function ShareText({ title, text, subject, channel }: { title: string; text: string; subject?: string; channel: "email" | "post" | "whatsapp" }) {
  const t = useT();
  const [done, setDone] = useState(false);
  const send =
    channel === "whatsapp"
      ? { href: `https://wa.me/?text=${encodeURIComponent(text)}`, label: t("Άνοιγμα στο WhatsApp") }
      : channel === "email"
        ? { href: `mailto:?subject=${encodeURIComponent(subject ?? "")}&body=${encodeURIComponent(text)}`, label: t("Άνοιγμα στο email") }
        : null;
  return (
    <div className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
      <h3 className="font-semibold">{title}</h3>
      {subject ? (
        <p className="mt-2 text-sm text-white/60">
          {t("Θέμα")}: <span className="text-white/85">{subject}</span>
        </p>
      ) : null}
      <p className="mt-2 whitespace-pre-line text-sm text-white/85">{text}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard?.writeText(subject ? `${subject}\n\n${text}` : text).catch(() => {});
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          }}
        >
          {done ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {done ? t("Αντιγράφηκε") : t("Αντιγραφή")}
        </Button>
        {send ? (
          <a href={send.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold text-violet-deep ring-1 ring-white/15 hover:bg-white/5">
            {send.label}
          </a>
        ) : null}
      </div>
    </div>
  );
}

"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, CreditCard, Lock, RefreshCw, Rocket } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button, Input, Label } from "@/components/ui";
import type { PlanId } from "@/lib/plans";
import { changePlan, connectDomain, publish, renameSite, saveIntegrations, startCheckout, type ActionState } from "../../actions";

function Result({ state }: { state: ActionState }) {
  if (state?.ok && !state.ok.startsWith("http")) return <p className="text-sm text-emerald-300">{state.ok}</p>;
  if (state?.error) return <p className="text-sm text-red-300">{state.error}</p>;
  return null;
}

export function PublishButton({ siteId, label }: { siteId: string; label: string }) {
  const t = useT();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>();
  const router = useRouter();
  return (
    <div>
      <Button
        disabled={pending}
        onClick={() =>
          start(async () => {
            setResult(await publish(siteId));
            router.refresh();
          })
        }
        className="py-3"
      >
        <Rocket className="h-4 w-4" /> {pending ? t("Δημοσίευση... (έως 1 λεπτό)") : label}
      </Button>
      {result?.ok ? (
        <p className="mt-3 text-sm text-emerald-300">
          {t("Η σελίδα είναι online:")}{" "}
          <a href={result.ok} target="_blank" rel="noreferrer" className="font-semibold underline">
            {result.ok}
          </a>
        </p>
      ) : null}
      {result?.error ? <p className="mt-3 text-sm text-red-300">{result.error}</p> : null}
    </div>
  );
}

export function ChangePlanButton({ siteId, plan, interval, label }: { siteId: string; plan: PlanId; interval?: "month" | "year"; label: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>();
  const router = useRouter();
  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        className="w-full"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await changePlan(siteId, plan, interval);
            setResult(res);
            if (res?.ok) router.push(`/dashboard/sites/${siteId}/settings?plan=${plan}#plan`);
            else router.refresh();
          })
        }
      >
        {pending ? "..." : label}
      </Button>
      <Result state={result} />
    </div>
  );
}

export function DomainForm({ siteId, current }: { siteId: string; current: string | null }) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(connectDomain.bind(null, siteId), undefined);
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input name="domain" defaultValue={current ?? ""} placeholder="www.epixeirisi.com" required aria-label={t("Το domain σας")} autoCapitalize="none" spellCheck={false} />
        <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
          {pending ? t("Σύνδεση...") : current ? t("Αλλαγή") : t("Σύνδεση domain")}
        </Button>
      </div>
      <Result state={state} />
    </form>
  );
}

/** Copies one DNS value, so nobody has to retype it at their domain provider. */
export function CopyValue({ value }: { value: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard?.writeText(value).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-sans font-medium text-purple-300 hover:bg-white/10"
      aria-label={`${t("Αντιγραφή")} ${value}`}
    >
      {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {done ? t("Αντιγράφηκε") : t("Αντιγραφή")}
    </button>
  );
}

/** Asks the server again whether the DNS records are in place. */
export function RecheckDomain() {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(() => router.refresh())}
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/15 disabled:opacity-60"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} aria-hidden />
      {pending ? t("Έλεγχος...") : t("Έλεγχος ξανά")}
    </button>
  );
}

export function RenameForm({ siteId, name }: { siteId: string; name: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(renameSite.bind(null, siteId), undefined);
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input name="name" defaultValue={name} required minLength={2} maxLength={80} aria-label={t("Όνομα site")} />
        <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
          {t("Αποθήκευση")}
        </Button>
      </div>
      <Result state={state} />
    </form>
  );
}

export function IntegrationsForm(props: {
  siteId: string;
  gaId: string;
  metaPixelId: string;
  notifyEmail: string;
  googleVerification: string;
  accountEmail: string;
  analytics: boolean;
  emailNotifications: boolean;
}) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(saveIntegrations.bind(null, props.siteId), undefined);
  const locked = (plan: string) => (
    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/60">
      <Lock className="h-3 w-3" /> {plan}
    </span>
  );
  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <Label htmlFor="gaId">
            Google Analytics (Measurement ID){!props.analytics ? locked(t("Επιχείρηση")) : null}
          </Label>
          <Input id="gaId" name="gaId" defaultValue={props.gaId} placeholder="G-XXXXXXXXXX" disabled={!props.analytics} />
          <p className="mt-1 text-xs text-white/45">{t("Δείτε πόσοι επισκέπτονται τη σελίδα σας, από πού και τι διαβάζουν.")}</p>
        </div>
        <div>
          <Label htmlFor="metaPixelId">
            Meta Pixel ID{!props.analytics ? locked(t("Επιχείρηση")) : null}
          </Label>
          <Input id="metaPixelId" name="metaPixelId" defaultValue={props.metaPixelId} placeholder="123456789012345" disabled={!props.analytics} />
          <p className="mt-1 text-xs text-white/45">{t("Για διαφημίσεις σε Facebook και Instagram.")}</p>
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="googleVerification">Google Search Console</Label>
          <Input id="googleVerification" name="googleVerification" defaultValue={props.googleVerification} placeholder={t("Κωδικός επιβεβαίωσης (ετικέτα HTML)")} />
          <p className="mt-1 text-xs text-white/45">
            {t("Για να εμφανίζεται η σελίδα σας στο Google πιο γρήγορα και να βλέπετε τι ψάχνουν οι πελάτες σας.")}{" "}
            <a href="/help/google" target="_blank" className="font-semibold text-purple-300 hover:underline">
              {t("Οδηγός")}
            </a>
          </p>
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="notifyEmail">
            {t("Email της επιχείρησης")}
            {!props.emailNotifications ? locked(t("E-shop")) : null}
          </Label>
          <Input
            id="notifyEmail"
            name="notifyEmail"
            type="email"
            defaultValue={props.notifyEmail}
            placeholder={props.accountEmail}
            disabled={!props.emailNotifications}
          />
          <p className="mt-1 text-xs text-white/45">
            {t("Εδώ έρχονται οι ειδοποιήσεις για μηνύματα, κρατήσεις και παραγγελίες. Όταν οι πελάτες σας απαντούν στα email τους, η απάντηση έρχεται σε αυτό το email. Κενό = το email του λογαριασμού σας.")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit" variant="secondary" disabled={pending}>
          {t("Αποθήκευση")}
        </Button>
        <Result state={state} />
      </div>
    </form>
  );
}

export type PlanCard = { id: PlanId; name: string; tagline: string; monthly: string; yearlyPerMonth: string; yearly: string; features: string[] };

/**
 * Plan picker in the site's dashboard: monthly or yearly, then either Stripe checkout (first time)
 * or a direct switch of the existing subscription (prorated by Stripe).
 */
export function PlanChooser(props: {
  siteId: string;
  plans: PlanCard[];
  current: PlanId | null;
  currentInterval: "month" | "year";
  needsCheckout: boolean;
  suggested?: PlanId | null;
}) {
  const t = useT();
  const [interval, setInterval] = useState<"month" | "year">(props.currentInterval);
  return (
    <div>
      <div role="group" aria-label={t("Περίοδος χρέωσης")} className="mb-5 inline-flex rounded-xl bg-white/[0.06] p-1 ring-1 ring-white/10">
        {(["month", "year"] as const).map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={interval === i}
            onClick={() => setInterval(i)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${interval === i ? "bg-white text-neutral-900" : "text-white/75 hover:text-white"}`}
          >
            {i === "month" ? t("Μηνιαία") : t("Ετήσια")}
            {i === "year" ? <span className={`ml-2 text-xs ${interval === i ? "text-emerald-700" : "text-emerald-300"}`}>{t("2 μήνες δώρο")}</span> : null}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {props.plans.map((p) => {
          const current = p.id === props.current && interval === props.currentInterval;
          const suggested = !props.current && p.id === props.suggested;
          return (
            <div
              key={p.id}
              className={
                current || suggested
                  ? "flex flex-col rounded-2xl bg-gradient-to-br from-blue-600/30 via-purple-600/30 to-pink-600/20 p-5 ring-2 ring-purple-400/70"
                  : "flex flex-col rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-lg font-bold">{p.name}</div>
                {current ? (
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">{t("Τρέχον")}</span>
                ) : suggested ? (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">{t("Για το template σας")}</span>
                ) : null}
              </div>
              <p className="text-sm text-white/60">{p.tagline}</p>
              <div className="mt-3">
                <span className="font-display text-3xl font-extrabold">{interval === "year" ? p.yearlyPerMonth : p.monthly}</span>
                <span className="text-sm text-white/55"> {t("/ μήνα")}</span>
                {interval === "year" ? <p className="text-xs text-white/50">{t("{amount} τον χρόνο", { amount: p.yearly })}</p> : null}
              </div>
              <ul className="mt-4 flex-1 space-y-1.5 text-sm text-white/75">
                {p.features.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
              <div className="mt-5">
                {current ? null : props.needsCheckout ? (
                  <form action={startCheckout.bind(null, props.siteId, p.id, interval)}>
                    <Button className="w-full">
                      <CreditCard className="h-4 w-4" /> {t("Επιλογή & πληρωμή")}
                    </Button>
                  </form>
                ) : (
                  <ChangePlanButton siteId={props.siteId} plan={p.id} interval={interval} label={t("Αλλαγή σε {plan}", { plan: p.name })} />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-white/50">
        {t("Τιμές με ΦΠΑ. Η πληρωμή γίνεται με ασφάλεια μέσω Stripe και η κάρτα χρεώνεται αυτόματα κάθε μήνα (ή χρόνο). Το τιμολόγιο έρχεται στο email σας. Αλλαγή ή ακύρωση όποτε θέλετε.")}{" "}
        {t("Με την πληρωμή αποδέχεστε τους")}{" "}
        <a href="/legal/terms" target="_blank" className="underline underline-offset-2 hover:text-white">
          {t("Όρους χρήσης")}
        </a>
        . {t("Μέσα σε 14 ημέρες από την πρώτη πληρωμή μπορείτε να ακυρώσετε με πλήρη επιστροφή χρημάτων.")}
      </p>
    </div>
  );
}

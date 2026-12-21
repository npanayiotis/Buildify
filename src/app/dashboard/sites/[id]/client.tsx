"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Rocket } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button, Input, Label } from "@/components/ui";
import type { PlanId } from "@/lib/plans";
import { changePlan, connectDomain, publish, renameSite, saveIntegrations, type ActionState } from "../../actions";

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

export function ChangePlanButton({ siteId, plan, label }: { siteId: string; plan: PlanId; label: string }) {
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
            const res = await changePlan(siteId, plan);
            setResult(res);
            if (res?.ok) router.push(`/dashboard/sites/${siteId}?plan=${plan}#plan`);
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
        <Input name="domain" defaultValue={current ?? ""} placeholder="www.epixeirisi.com" required />
        <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
          {pending ? t("Σύνδεση...") : current ? t("Αλλαγή") : t("Σύνδεση domain")}
        </Button>
      </div>
      <Result state={state} />
    </form>
  );
}

export function RenameForm({ siteId, name }: { siteId: string; name: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(renameSite.bind(null, siteId), undefined);
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input name="name" defaultValue={name} required minLength={2} maxLength={80} />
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
            Google Analytics (Measurement ID){!props.analytics ? locked("Pro") : null}
          </Label>
          <Input id="gaId" name="gaId" defaultValue={props.gaId} placeholder="G-XXXXXXXXXX" disabled={!props.analytics} />
          <p className="mt-1 text-xs text-white/45">{t("Δείτε πόσοι επισκέπτονται τη σελίδα σας, από πού και τι διαβάζουν.")}</p>
        </div>
        <div>
          <Label htmlFor="metaPixelId">
            Meta Pixel ID{!props.analytics ? locked("Pro") : null}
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
            {!props.emailNotifications ? locked("Business") : null}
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

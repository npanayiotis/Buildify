"use client";

import Link from "next/link";
import { useActionState } from "react";
import { GlowOrbs } from "@/components/effects";
import { LanguageSwitcher, useT } from "@/components/i18n";
import { Button, Card, Input, Label, Logo } from "@/components/ui";
import { requestReset, resetPassword, type ResetState } from "./reset-actions";

function Shell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mn-bg relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4">
      <GlowOrbs />
      <div className="relative w-full max-w-sm animate-fade-up">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <LanguageSwitcher />
        </div>
        <Card className="p-7">
          <h1 className="font-display text-2xl font-bold tracking-[-0.04em]">{title}</h1>
          <p className="mt-1 text-sm text-white/60">{subtitle}</p>
          {children}
        </Card>
      </div>
    </div>
  );
}

export function ForgotForm() {
  const t = useT();
  const [state, action, pending] = useActionState<ResetState, FormData>(requestReset, undefined);
  return (
    <Shell title={t("Ξεχάσατε τον κωδικό;")} subtitle={t("Γράψτε το email σας και θα σας στείλουμε σύνδεσμο για νέο κωδικό.")}>
      <form action={action} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        {state?.error ? <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p> : null}
        {state?.ok ? <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{state.ok}</p> : null}
        {state?.devLink ? (
          <p className="break-all rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Dev: <a href={state.devLink} className="underline">{state.devLink}</a>
          </p>
        ) : null}
        <Button type="submit" disabled={pending} className="w-full py-3">
          {pending ? t("Παρακαλώ περιμένετε...") : t("Αποστολή συνδέσμου")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-violet-brand hover:underline">
          {t("Πίσω στη σύνδεση")}
        </Link>
      </p>
    </Shell>
  );
}

export function ResetForm({ token }: { token: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<ResetState, FormData>(resetPassword, undefined);
  return (
    <Shell title={t("Νέος κωδικός")} subtitle={t("Διαλέξτε έναν νέο κωδικό για τον λογαριασμό σας.")}>
      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />
        <div>
          <Label htmlFor="password">{t("Νέος κωδικός")}</Label>
          <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <div>
          <Label htmlFor="confirm">{t("Επιβεβαίωση κωδικού")}</Label>
          <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        {state?.error ? <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p> : null}
        <Button type="submit" disabled={pending} className="w-full py-3">
          {pending ? t("Παρακαλώ περιμένετε...") : t("Αποθήκευση κωδικού")}
        </Button>
      </form>
    </Shell>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { GlowOrbs, Particles } from "@/components/effects";
import { Button, Card, Input, Label, Logo } from "@/components/ui";
import { login, signup, type AuthState } from "./actions";
import { LanguageSwitcher, useT } from "@/components/i18n";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : signup, undefined);
  const t = useT();
  const isSignup = mode === "signup";
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="mn-bg relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4">
      <GlowOrbs />
      <Particles count={18} />
      <div className="relative w-full max-w-sm animate-fade-up">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <LanguageSwitcher />
        </div>
        <Card className="p-7">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{isSignup ? t("Δημιουργία λογαριασμού") : t("Σύνδεση")}</h1>
          <p className="mt-1 text-sm text-white/60">
            {isSignup ? t("Φτιάξτε τη σελίδα σας δωρεάν.") : t("Καλώς ήρθατε ξανά.")}
          </p>
          <form action={action} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next ?? ""} />
            {isSignup ? (
              <div>
                <Label htmlFor="name">{t("Ονοματεπώνυμο")}</Label>
                <Input id="name" name="name" required autoComplete="name" />
              </div>
            ) : null}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t("Κωδικός")}</Label>
                {!isSignup ? (
                  <Link href="/forgot-password" className="mb-1.5 text-xs font-medium text-purple-300 hover:underline">
                    {t("Ξεχάσατε τον κωδικό;")}
                  </Link>
                ) : null}
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={isSignup ? 8 : undefined}
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
            </div>
            {isSignup ? (
              <label className="flex items-start gap-2.5 text-sm leading-relaxed text-white/75">
                <input type="checkbox" name="terms" required className="mt-1 h-4 w-4 shrink-0 accent-purple-500" />
                <span>
                  {t("Αποδέχομαι τους")}{" "}
                  <Link href="/legal/terms" target="_blank" className="font-semibold text-purple-300 underline underline-offset-2">
                    {t("Όρους χρήσης")}
                  </Link>{" "}
                  {t("και έχω διαβάσει την")}{" "}
                  <Link href="/legal/privacy" target="_blank" className="font-semibold text-purple-300 underline underline-offset-2">
                    {t("Πολιτική απορρήτου")}
                  </Link>
                  .
                </span>
              </label>
            ) : null}
            {state?.error ? <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p> : null}
            <Button type="submit" disabled={pending} className="w-full py-3">
              {pending ? t("Παρακαλώ περιμένετε...") : isSignup ? t("Δημιουργία λογαριασμού") : t("Σύνδεση")}
            </Button>
          </form>
        </Card>
        <p className="mt-6 text-center text-sm text-white/70">
          {isSignup ? t("Έχετε ήδη λογαριασμό;") : t("Δεν έχετε λογαριασμό;")}{" "}
          <Link href={`${isSignup ? "/login" : "/signup"}${nextQuery}`} className="font-semibold text-purple-300 hover:underline">
            {isSignup ? t("Σύνδεση") : t("Δημιουργήστε έναν")}
          </Link>
        </p>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { visitSourceValue } from "@/components/attribution";
import { GlowOrbs, Particles } from "@/components/effects";
import { Button, Card, Input, Label, Logo } from "@/components/ui";
import { login, signup, type AuthState } from "./actions";
import { LanguageSwitcher, useT } from "@/components/i18n";

const GOOGLE_ERRORS: Record<string, string> = {
  google: "Η σύνδεση με Google δεν ολοκληρώθηκε. Δοκιμάστε ξανά.",
  google_cancelled: "Η σύνδεση με Google ακυρώθηκε.",
  google_terms: "Δεν υπάρχει ακόμα λογαριασμός με αυτό το Google. Αποδεχτείτε τους όρους και πατήστε ξανά «Συνέχεια με Google».",
  closed: "Αυτός ο λογαριασμός έχει κλείσει. Για επαναφορά, γράψτε μας από τη σελίδα Επικοινωνία.",
};

/** Google's "G" mark, in its own colours as Google asks for its sign-in button. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function AuthForm({ mode, next, google, error }: { mode: "login" | "signup"; next?: string; google?: boolean; error?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : signup, undefined);
  const t = useT();
  const isSignup = mode === "signup";
  const [terms, setTerms] = useState(false);
  // Where this visit came from, kept only in memory: lets a sign-up count for the partner without any cookie.
  const srcRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (srcRef.current) srcRef.current.value = visitSourceValue();
  }, []);
  const googleError = error && GOOGLE_ERRORS[error] ? t(GOOGLE_ERRORS[error]) : null;
  const googleHref = `/api/auth/google?mode=${mode}${next ? `&next=${encodeURIComponent(next)}` : ""}${isSignup && terms ? "&terms=1" : ""}`;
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
          <h1 className="font-display text-2xl font-bold tracking-[-0.04em]">{isSignup ? t("Δημιουργία λογαριασμού") : t("Σύνδεση")}</h1>
          <p className="mt-1 text-sm text-white/60">
            {isSignup ? t("Φτιάξτε τη σελίδα σας δωρεάν.") : t("Καλώς ήρθατε ξανά.")}
          </p>
          {googleError ? <p className="mt-5 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">{googleError}</p> : null}
          {google ? (
            <div className="mt-6">
              {isSignup && !terms ? (
                <span aria-disabled="true" className="flex w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-xl bg-snow px-4 py-3 text-sm font-semibold text-navy opacity-50 ring-1 ring-inset ring-hair">
                  <GoogleMark /> {t("Συνέχεια με Google")}
                </span>
              ) : (
                <a href={googleHref} className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-snow px-4 py-3 text-sm font-semibold text-navy ring-1 ring-inset ring-hair transition hover:ring-navy/30">
                  <GoogleMark /> {t("Συνέχεια με Google")}
                </a>
              )}
              {isSignup && !terms ? <p className="mt-2 text-xs text-white/60">{t("Τσεκάρετε πρώτα τους όρους πιο κάτω.")}</p> : null}
              <div className="mt-5 flex items-center gap-3 text-xs text-white/60" aria-hidden>
                <span className="h-px flex-1 bg-white/10" /> {t("ή με email")} <span className="h-px flex-1 bg-white/10" />
              </div>
            </div>
          ) : null}
          <form action={action} className={google ? "mt-5 space-y-4" : "mt-6 space-y-4"}>
            <input type="hidden" name="next" value={next ?? ""} />
            {isSignup ? <input ref={srcRef} type="hidden" name="src" /> : null}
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
                  <Link href="/forgot-password" className="mb-1.5 text-xs font-medium text-violet-brand hover:underline">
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
                <input type="checkbox" name="terms" required checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-purple-500" />
                <span>
                  {t("Αποδέχομαι τους")}{" "}
                  <Link href="/legal/terms" target="_blank" className="font-semibold text-violet-brand underline underline-offset-2">
                    {t("Όρους χρήσης")}
                  </Link>{" "}
                  {t("και έχω διαβάσει την")}{" "}
                  <Link href="/legal/privacy" target="_blank" className="font-semibold text-violet-brand underline underline-offset-2">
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
          <Link href={`${isSignup ? "/login" : "/signup"}${nextQuery}`} className="font-semibold text-violet-brand hover:underline">
            {isSignup ? t("Σύνδεση") : t("Δημιουργήστε έναν")}
          </Link>
        </p>
      </div>
    </div>
  );
}

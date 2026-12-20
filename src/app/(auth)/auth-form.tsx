"use client";

import Link from "next/link";
import { useActionState } from "react";
import { GlowOrbs, Particles } from "@/components/effects";
import { Button, Card, Input, Label, Logo } from "@/components/ui";
import { login, signup, type AuthState } from "./actions";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : signup, undefined);
  const isSignup = mode === "signup";
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="mn-bg relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4">
      <GlowOrbs />
      <Particles count={18} />
      <div className="relative w-full max-w-sm animate-fade-up">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Card className="p-7">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{isSignup ? "Δημιουργία λογαριασμού" : "Σύνδεση"}</h1>
          <p className="mt-1 text-sm text-white/60">
            {isSignup ? "Φτιάξτε τη σελίδα σας δωρεάν." : "Καλώς ήρθατε ξανά."}
          </p>
          <form action={action} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next ?? ""} />
            {isSignup ? (
              <div>
                <Label htmlFor="name">Ονοματεπώνυμο</Label>
                <Input id="name" name="name" required autoComplete="name" />
              </div>
            ) : null}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div>
              <Label htmlFor="password">Κωδικός</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={isSignup ? 8 : undefined}
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
            </div>
            {state?.error ? <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p> : null}
            <Button type="submit" disabled={pending} className="w-full py-3">
              {pending ? "Παρακαλώ περιμένετε..." : isSignup ? "Δημιουργία λογαριασμού" : "Σύνδεση"}
            </Button>
          </form>
        </Card>
        <p className="mt-6 text-center text-sm text-white/70">
          {isSignup ? "Έχετε ήδη λογαριασμό; " : "Δεν έχετε λογαριασμό; "}
          <Link href={`${isSignup ? "/login" : "/signup"}${nextQuery}`} className="font-semibold text-purple-300 hover:underline">
            {isSignup ? "Σύνδεση" : "Δημιουργήστε έναν"}
          </Link>
        </p>
      </div>
    </div>
  );
}

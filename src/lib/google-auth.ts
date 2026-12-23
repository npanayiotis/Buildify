import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

/*
 * "Sign in with Google" (OAuth 2.0 authorization code flow with PKCE).
 * The start route saves a random state and code verifier in a short-lived, httpOnly cookie and sends the person
 * to Google. Google sends them back to the callback with a code; the callback checks the state, swaps the code
 * for a token (with the verifier) and reads the person's verified email from Google.
 */

export const GOOGLE_COOKIE = "syr_google";
export const GOOGLE_COOKIE_MAX_AGE = 10 * 60; // seconds

export type GoogleIntent = { state: string; verifier: string; next: string; mode: "login" | "signup"; terms: boolean };

export const redirectUri = () => `${env.appUrl}/api/auth/google/callback`;

export function newIntent(next: string, mode: "login" | "signup", terms: boolean): GoogleIntent {
  return { state: randomBytes(24).toString("base64url"), verifier: randomBytes(48).toString("base64url"), next, mode, terms };
}

export function authorizeUrl(intent: GoogleIntent) {
  const challenge = createHash("sha256").update(intent.verifier).digest("base64url");
  const q = new URLSearchParams({
    client_id: env.googleClientId ?? "",
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state: intent.state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export function readIntent(raw: string | undefined): GoogleIntent | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as GoogleIntent;
    return typeof v.state === "string" && typeof v.verifier === "string" ? v : null;
  } catch {
    return null;
  }
}

export const encodeIntent = (i: GoogleIntent) => Buffer.from(JSON.stringify(i)).toString("base64url");

/** Swaps the code for a token and returns the person's verified Google email and name, or null. */
export async function googleProfile(code: string, verifier: string): Promise<{ email: string; name: string | null } | null> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId ?? "",
      client_secret: env.googleClientSecret ?? "",
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!tokenRes.ok) return null;
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) return null;
  const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token.access_token}` } });
  if (!infoRes.ok) return null;
  const info = (await infoRes.json()) as { email?: string; email_verified?: boolean; name?: string };
  // Only an address Google has verified can sign in to (or create) an account with that email.
  if (!info.email || info.email_verified !== true) return null;
  return { email: info.email.trim().toLowerCase(), name: info.name?.trim().slice(0, 80) || null };
}

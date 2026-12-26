import { getLocale, getT } from "@/lib/i18n/server";
import { sendWelcomeEmail } from "@/lib/email-verify";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { after, NextResponse, type NextRequest } from "next/server";
import { ATTRIBUTION_COOKIE, channelOf, parseAttribution } from "@/lib/attribution";
import { createSession, hashPassword } from "@/lib/auth";
import { db, sessions, users } from "@/lib/db";
import { env, googleEnabled } from "@/lib/env";
import { GOOGLE_COOKIE, googleProfile, readIntent } from "@/lib/google-auth";
import { LEGAL_VERSION } from "@/lib/legal/docs";
import { notifyPartnerSignup } from "@/lib/partners";
import { clientIp, rateLimited } from "@/lib/public-api";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Google sends the person back here. Signs them in, or creates their account if they accepted the terms. */
export async function GET(req: NextRequest) {
  const back = (path: string, error?: string) => {
    const res = NextResponse.redirect(`${env.appUrl}${path}${error ? `${path.includes("?") ? "&" : "?"}error=${error}` : ""}`);
    res.cookies.set(GOOGLE_COOKIE, "", { path: "/api/auth/google", maxAge: 0 });
    return res;
  };
  if (!googleEnabled()) return back("/login");

  const p = req.nextUrl.searchParams;
  const intent = readIntent(req.cookies.get(GOOGLE_COOKIE)?.value);
  const state = p.get("state") ?? "";
  const code = p.get("code");
  if (!intent || !state || !same(state, intent.state)) return back("/login", "google");
  const from = intent.mode === "signup" ? "/signup" : "/login";
  if (p.get("error") || !code) return back(from, "google_cancelled");

  const profile = await googleProfile(code, intent.verifier).catch(() => null);
  if (!profile) return back(from, "google");

  const existing = await db.query.users.findFirst({ where: eq(users.email, profile.email), columns: { id: true, archivedAt: true, emailVerifiedAt: true } });
  if (existing?.archivedAt) return back("/login", "closed");
  if (existing && !existing.emailVerifiedAt) {
    // Someone may have signed up with this address and a password without owning it. Google has just proved
    // who owns it: confirm the address, replace the unknown password and sign everyone else out of the account.
    await db.transaction(async (tx) => {
      await tx.update(users).set({ emailVerifiedAt: new Date(), passwordHash: await hashPassword(randomBytes(32).toString("base64url")) }).where(eq(users.id, existing.id));
      await tx.delete(sessions).where(eq(sessions.userId, existing.id));
    });
  }

  let userId = existing?.id;
  if (!userId) {
    // A new account needs the terms accepted on the sign-up page first.
    if (!intent.terms) return back(`/signup?next=${encodeURIComponent(intent.next)}`, "google_terms");
    const ip = clientIp(req);
    if (ip !== "local" && rateLimited(`signup:${ip}`, 20, 60 * 60_000)) return back("/signup", "google");
    const src = parseAttribution(req.cookies.get(ATTRIBUTION_COOKIE)?.value);
    const [user] = await db
      .insert(users)
      .values({
        name: profile.name,
        email: profile.email,
        // No password yet: the person can set one any time with "Forgot your password?".
        passwordHash: await hashPassword(randomBytes(32).toString("base64url")),
        emailVerifiedAt: new Date(), // Google verified it
        termsAcceptedAt: new Date(),
        termsVersion: LEGAL_VERSION,
        locale: await getLocale(),
        signupChannel: channelOf(src),
        utmSource: src.utmSource,
        utmMedium: src.utmMedium,
        utmCampaign: src.utmCampaign,
        refCode: src.ref,
        referrer: src.referrer,
        landingPath: src.landing,
      })
      .returning({ id: users.id });
    userId = user.id;
    const newId = user.id;
    after(() => notifyPartnerSignup(src.ref, newId).catch((e) => console.error("partner signup email failed", e)));
    const welcomeT = await getT();
    after(() => sendWelcomeEmail({ email: profile.email, name: profile.name }, welcomeT).catch((e) => console.error("welcome email failed", e)));
  }

  await createSession(userId);
  return back(intent.next);
}

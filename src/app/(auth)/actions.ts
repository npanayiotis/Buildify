"use server";

import { cookies, headers } from "next/headers";
import { rateLimited, rateLimitedShared } from "@/lib/public-api";
import { sendVerifyEmail } from "@/lib/email-verify";
import { ATTRIBUTION_COOKIE, channelOf, parseAttribution } from "@/lib/attribution";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { db, users } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { loginBlocked, recordFailedLogin } from "@/lib/login-guard";
import { LEGAL_VERSION } from "@/lib/legal/docs";
import { CLOSED_MESSAGE } from "@/lib/account";
import { after } from "next/server";
import { notifyPartnerSignup } from "@/lib/partners";

export type AuthState = { error?: string } | undefined;

const safeNext = (next: FormDataEntryValue | null) => {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
};

const signupSchema = z.object({
  name: z.string().trim().min(2, "Γράψτε το όνομά σας").max(80),
  email: z.string().trim().toLowerCase().email("Μη έγκυρο email"),
  password: z.string().min(8, "Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες").max(200),
});

export async function signup(_: AuthState, form: FormData): Promise<AuthState> {
  const t = await getT();
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: t(parsed.error.issues[0]?.message ?? "Μη έγκυρα δεδομένα.") };
  const { name, email, password } = parsed.data;
  if (form.get("terms") !== "on") return { error: t("Για να συνεχίσετε, αποδεχτείτε τους Όρους χρήσης και την Πολιτική απορρήτου.") };

  const existing = await db.query.users.findFirst({ where: eq(users.email, email), columns: { id: true, archivedAt: true } });
  if (existing?.archivedAt) return { error: t(CLOSED_MESSAGE) };
  if (existing) return { error: t("Υπάρχει ήδη λογαριασμός με αυτό το email.") };
  // At most 20 new accounts an hour from one address, so nobody can fill the platform with fake accounts.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip && (rateLimited(`signup:${ip}`, 20, 60 * 60_000) || (await rateLimitedShared(`signup:${ip}`, 20, 60 * 60_000)))) return { error: t("Πάρα πολλές εγγραφές από αυτό το δίκτυο. Δοκιμάστε ξανά σε λίγο.") };

  // The 90-day cookie (kept only with the visitor's consent) first, else the source of this visit sent by the form.
  const fromCookie = parseAttribution((await cookies()).get(ATTRIBUTION_COOKIE)?.value);
  const src = Object.values(fromCookie).some(Boolean) ? fromCookie : parseAttribution(String(form.get("src") ?? "").slice(0, 2000));
  const [user] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash: await hashPassword(password),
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
    .returning();
  after(() => notifyPartnerSignup(src.ref, user.id).catch((e) => console.error("partner signup email failed", e)));
  // Confirms the address is theirs (needed before Google sign-in can join this account, and for admin access).
  after(() => sendVerifyEmail(user, t).catch((e) => console.error("verify email failed", e)));
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const t = await getT();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (await loginBlocked(email)) {
    return { error: t("Πολλές λάθος προσπάθειες. Δοκιμάστε ξανά σε 15 λεπτά ή ορίστε νέο κωδικό.") };
  }
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    await recordFailedLogin(email);
    return { error: t("Λάθος email ή κωδικός.") };
  }
  if (user.archivedAt) return { error: t(CLOSED_MESSAGE) };
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

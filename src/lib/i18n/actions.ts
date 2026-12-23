"use server";

import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE, type Locale } from "./index";

export async function setLocale(locale: Locale) {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  // Remember it on the account too, so emails from the platform arrive in this language.
  // (Loaded here, not at the top: this file is also imported by client code and scripts.)
  const [{ getUser }, { db, users }, { eq }] = await Promise.all([import("@/lib/auth"), import("@/lib/db"), import("drizzle-orm")]);
  const user = await getUser();
  if (user) await db.update(users).set({ locale }).where(eq(users.id, user.id));
}

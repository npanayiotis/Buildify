"use server";

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { closeAccount, CONFIRM_WORD } from "@/lib/account";
import { requireUser, verifyPassword } from "@/lib/auth";
import { db, passwordResets, users } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { isAdminEmail } from "@/lib/platform";

export type CloseState = { error?: string } | undefined;

export async function closeMyAccount(_: CloseState, form: FormData): Promise<CloseState> {
  const t = await getT();
  const locale = (await getLocale()) === "en" ? "en" : "el";
  const user = await requireUser("/dashboard/account");
  if (isAdminEmail(user.email)) return { error: t("Ο λογαριασμός διαχειριστή της πλατφόρμας δεν κλείνει από εδώ.") };

  const word = String(form.get("confirm") ?? "").trim().toUpperCase();
  if (word !== CONFIRM_WORD[locale]) return { error: t("Γράψτε τη λέξη {word} για επιβεβαίωση.", { word: CONFIRM_WORD[locale] }) };
  const row = await db.query.users.findFirst({ where: eq(users.id, user.id), columns: { passwordHash: true } });
  if (!row || !(await verifyPassword(String(form.get("password") ?? ""), row.passwordHash))) {
    return { error: t("Λάθος κωδικός.") };
  }

  await closeAccount(user.id, locale);
  await db.delete(passwordResets).where(eq(passwordResets.userId, user.id));
  (await cookies()).delete("bf_session");
  redirect("/account-closed");
}

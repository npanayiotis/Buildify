import "server-only";
import { eq } from "drizzle-orm";
import { db, users } from "@/lib/db";
import { isLocale, makeT, type Locale, type T } from "./index";

/** The language a platform user chose (saved on their account), for emails sent to them outside a request. */
export async function userLocale(userId: string | null | undefined): Promise<Locale> {
  if (!userId) return "el";
  const row = await db.query.users.findFirst({ where: eq(users.id, userId), columns: { locale: true } });
  return isLocale(row?.locale) ? row.locale : "el";
}

/** A translator in that user's language. */
export async function userT(userId: string | null | undefined): Promise<{ t: T; locale: Locale }> {
  const locale = await userLocale(userId);
  return { t: makeT(locale), locale };
}

import "server-only";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db, platformSettings } from "@/lib/db";
import { env } from "@/lib/env";
import { getUser, requireUser } from "@/lib/auth";
import { TEMPLATES, type Template } from "@/templates";

export const isAdminEmail = (email: string | null | undefined) => Boolean(email && env.adminEmails.includes(email.toLowerCase()));

/** An admin is a listed address that the person has also confirmed is theirs (otherwise anyone could sign up with it). */
export const isAdminUser = (user: { email: string; emailVerifiedAt?: Date | null } | null | undefined) => Boolean(user && user.emailVerifiedAt && isAdminEmail(user.email));

/** The signed-in Syrvane admin, or a 404 for everyone else (the panel's existence stays hidden). */
export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (!isAdminUser(user)) notFound();
  return user;
}

export const isAdmin = cache(async () => isAdminUser(await getUser()));

async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = await db.query.platformSettings.findFirst({ where: eq(platformSettings.key, key) });
    return (row?.value as T) ?? fallback;
  } catch {
    return fallback; // e.g. no database yet: everything stays on
  }
}

export async function setSetting(key: string, value: unknown) {
  await db
    .insert(platformSettings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: platformSettings.key, set: { value, updatedAt: new Date() } });
}

/** Template id -> for sale. Templates not listed are for sale. */
export const templateAvailability = cache(() => getSetting<Record<string, boolean>>("templates.enabled", {}));

export async function isTemplateSellable(id: string) {
  return (await templateAvailability())[id] !== false;
}

/** Templates customers can see and start from. Admins also see the hidden ones. */
export async function sellableTemplates(): Promise<Template[]> {
  const enabled = await templateAvailability();
  if (await isAdmin()) return TEMPLATES;
  return TEMPLATES.filter((t) => enabled[t.id] !== false);
}

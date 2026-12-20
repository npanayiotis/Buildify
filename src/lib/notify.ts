import "server-only";
import { eq } from "drizzle-orm";
import { db, users, type Site } from "@/lib/db";

/** Where to send notifications about a site: the address set in the dashboard, or the owner's email. */
export async function ownerEmail(site: Site) {
  if (site.settings?.notifyEmail) return site.settings.notifyEmail;
  const owner = await db.query.users.findFirst({ where: eq(users.id, site.userId), columns: { email: true } });
  return owner?.email ?? null;
}

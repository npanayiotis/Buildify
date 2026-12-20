import "server-only";
import { and, eq } from "drizzle-orm";
import { getUser } from "@/lib/auth";
import { db, sites, type Site } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

export const json = (body: unknown, status = 200) => Response.json(body, { status });

/** Loads a site only if it belongs to the signed-in user. */
export async function ownedSiteOrError(siteId: string): Promise<{ site: Site } | { error: Response }> {
  const t = await getT();
  const user = await getUser();
  if (!user) return { error: json({ error: t("Συνδεθείτε ξανά.") }, 401) };
  const site = await db.query.sites.findFirst({ where: and(eq(sites.id, siteId), eq(sites.userId, user.id)) });
  if (!site) return { error: json({ error: t("Η σελίδα δεν βρέθηκε.") }, 404) };
  return { site };
}

import "server-only";
import { and, eq, isNotNull } from "drizzle-orm";
import { db, notifications, siteMembers, sites } from "@/lib/db";

export type NotificationKind = "booking" | "order" | "message";

/**
 * Tells everyone who runs a site (the owner and team members who accepted their invite)
 * that something new happened. Never throws: a failed notification must not break a booking or an order.
 */
export async function notifySite(siteId: string, kind: NotificationKind, data: Record<string, string | number>, href: string) {
  try {
    const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId), columns: { userId: true, name: true } });
    if (!site) return;
    const team = await db
      .select({ userId: siteMembers.userId })
      .from(siteMembers)
      .where(and(eq(siteMembers.siteId, siteId), isNotNull(siteMembers.userId), isNotNull(siteMembers.acceptedAt)));
    const recipients = [...new Set([site.userId, ...team.map((m) => m.userId!).filter(Boolean)])];
    await db.insert(notifications).values(recipients.map((userId) => ({ userId, siteId, kind, data: { site: site.name, ...data }, href })));
  } catch (e) {
    console.error("notification failed", e);
  }
}

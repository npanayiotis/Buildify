import "server-only";
import { and, desc, eq, gte, inArray, isNotNull, lte, or, sql } from "drizzle-orm";
import { db, leads, payments, sites, supportTickets, users } from "@/lib/db";

const DAY = 86_400_000;

/** Everything that needs an admin's attention, newest first per group. */
export async function pendingItems() {
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const soon = new Date(now + 14 * DAY);
  const monthAgo = new Date(now - 30 * DAY);
  const owner = { email: users.email, name: users.name };
  const [overdue, ending, failedPublish, tickets, newLeads, failedPayments] = await Promise.all([
    // Card declined or unpaid: the site will be switched off if nothing changes.
    db
      .select({ site: sites, ...owner })
      .from(sites)
      .innerJoin(users, eq(users.id, sites.userId))
      .where(eq(sites.subscriptionStatus, "past_due"))
      .orderBy(desc(sites.updatedAt)),
    // The owner cancelled: the site goes offline at the end of the period.
    db
      .select({ site: sites, ...owner })
      .from(sites)
      .innerJoin(users, eq(users.id, sites.userId))
      .where(and(eq(sites.cancelAtPeriodEnd, true), inArray(sites.subscriptionStatus, ["active", "trialing"]), or(lte(sites.currentPeriodEnd, soon), sql`${sites.currentPeriodEnd} is null`)))
      .orderBy(sites.currentPeriodEnd),
    db
      .select({ site: sites, ...owner })
      .from(sites)
      .innerJoin(users, eq(users.id, sites.userId))
      .where(or(eq(sites.status, "failed"), and(isNotNull(sites.lastDeployError), eq(sites.status, "deploying"))))
      .orderBy(desc(sites.updatedAt)),
    db
      .select({ id: supportTickets.id, subject: supportTickets.subject, createdAt: supportTickets.createdAt, ...owner })
      .from(supportTickets)
      .innerJoin(users, eq(users.id, supportTickets.userId))
      .where(eq(supportTickets.status, "open"))
      .orderBy(desc(supportTickets.createdAt)),
    db.select().from(leads).where(eq(leads.status, "new")).orderBy(desc(leads.createdAt)),
    db.select().from(payments).where(and(eq(payments.status, "failed"), gte(payments.createdAt, monthAgo))).orderBy(desc(payments.createdAt)),
  ]);
  const total = overdue.length + ending.length + failedPublish.length + tickets.length + newLeads.length + failedPayments.length;
  return { overdue, ending, failedPublish, tickets, newLeads, failedPayments, total };
}

/** Just the number, for the badge in the admin menu. Never breaks the panel. */
export async function pendingCount() {
  try {
    return (await pendingItems()).total;
  } catch {
    return 0;
  }
}

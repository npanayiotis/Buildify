import "server-only";
import { and, desc, eq, gte, inArray, isNotNull, ne, or, sql } from "drizzle-orm";
import { addDays, nowIn } from "@/lib/booking";
import { bookings, db, formSubmissions, orders, siteMembers, sites, siteVisits, type Site } from "@/lib/db";

export type WorkspaceSite = Site & { role: "owner" | "manager" | "staff" };

/** Every business the person can work in: their own, plus teams they accepted an invitation to. Most recently changed first. */
export async function workspaceSites(userId: string): Promise<WorkspaceSite[]> {
  const memberships = await db
    .select({ siteId: siteMembers.siteId, role: siteMembers.role })
    .from(siteMembers)
    .where(and(eq(siteMembers.userId, userId), isNotNull(siteMembers.acceptedAt)));
  const roleOf = Object.fromEntries(memberships.map((m) => [m.siteId, m.role]));
  const list = await db
    .select()
    .from(sites)
    .where(memberships.length ? or(eq(sites.userId, userId), inArray(sites.id, memberships.map((m) => m.siteId))) : eq(sites.userId, userId))
    .orderBy(desc(sites.updatedAt));
  return list.map((s) => ({ ...s, role: s.userId === userId ? "owner" : ((roleOf[s.id] as "manager" | "staff") ?? "staff") }));
}

export type TodayData = {
  date: string;
  /** When this was read (ms), for "5 minutes ago" labels. */
  at: number;
  kpis: { bookingsToday: number; pending: number; newOrders: number; unread: number; visits7: number; visitsPrev7: number };
  schedule: { id: string; siteId: string; siteName: string; start: number; duration: number; name: string; service: string; people: number; status: string }[];
  messages: { id: string; siteId: string; siteName: string; name: string | null; message: string; createdAt: Date }[];
  orders: { id: string; siteId: string; siteName: string; number: number; total: number; customer: string; status: string; createdAt: Date }[];
  visitsByDay: { day: string; views: number }[];
};

/** The "Today" screen: what the day holds across all the person's businesses. Read-only. */
export async function workspaceToday(list: WorkspaceSite[]): Promise<TodayData> {
  const tz = list.find((s) => s.booking?.timezone)?.booking?.timezone ?? "Europe/Nicosia";
  const today = nowIn(tz).date;
  const at = Date.now();
  const empty: TodayData = { date: today, at, kpis: { bookingsToday: 0, pending: 0, newOrders: 0, unread: 0, visits7: 0, visitsPrev7: 0 }, schedule: [], messages: [], orders: [], visitsByDay: [] };
  if (!list.length) return empty;
  const ids = list.map((s) => s.id);
  const nameOf = Object.fromEntries(list.map((s) => [s.id, s.name]));
  const utcToday = new Date().toISOString().slice(0, 10);
  const from14 = addDays(utcToday, -13);

  const [schedule, pending, unread, latestMessages, newOrders, latestOrders, visits] = await Promise.all([
    db
      .select()
      .from(bookings)
      .where(and(inArray(bookings.siteId, ids), eq(bookings.date, today), ne(bookings.status, "cancelled")))
      .orderBy(bookings.start),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(bookings)
      .where(and(inArray(bookings.siteId, ids), eq(bookings.status, "pending"), gte(bookings.date, today))),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(formSubmissions)
      .where(and(inArray(formSubmissions.siteId, ids), eq(formSubmissions.read, false))),
    db
      .select()
      .from(formSubmissions)
      .where(and(inArray(formSubmissions.siteId, ids), eq(formSubmissions.read, false)))
      .orderBy(desc(formSubmissions.createdAt))
      .limit(5),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(inArray(orders.siteId, ids), inArray(orders.status, ["new", "paid"]))),
    db
      .select()
      .from(orders)
      .where(and(inArray(orders.siteId, ids), inArray(orders.status, ["new", "paid"])))
      .orderBy(desc(orders.createdAt))
      .limit(5),
    db
      .select({ day: siteVisits.day, views: sql<number>`sum(${siteVisits.views})::int` })
      .from(siteVisits)
      .where(and(inArray(siteVisits.siteId, ids), gte(siteVisits.day, from14)))
      .groupBy(siteVisits.day),
  ]);

  const byDay = new Map(visits.map((v) => [v.day, v.views]));
  const visitsByDay = Array.from({ length: 14 }, (_, i) => {
    const day = addDays(from14, i);
    return { day, views: byDay.get(day) ?? 0 };
  });
  const sum = (a: { views: number }[]) => a.reduce((x, v) => x + v.views, 0);

  return {
    date: today,
    at,
    kpis: {
      bookingsToday: schedule.length,
      pending: pending[0]?.n ?? 0,
      newOrders: newOrders[0]?.n ?? 0,
      unread: unread[0]?.n ?? 0,
      visits7: sum(visitsByDay.slice(7)),
      visitsPrev7: sum(visitsByDay.slice(0, 7)),
    },
    schedule: schedule.map((b) => ({ id: b.id, siteId: b.siteId, siteName: nameOf[b.siteId], start: b.start, duration: b.duration, name: b.name, service: b.serviceName, people: b.people, status: b.status })),
    messages: latestMessages.map((m) => ({ id: m.id, siteId: m.siteId, siteName: nameOf[m.siteId], name: m.name, message: m.message, createdAt: m.createdAt })),
    orders: latestOrders.map((o) => ({ id: o.id, siteId: o.siteId, siteName: nameOf[o.siteId], number: o.number, total: o.total, customer: o.customer.name, status: o.status, createdAt: o.createdAt })),
    visitsByDay: visitsByDay.slice(7),
  };
}

import { intlLocale } from "@/lib/i18n";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { getUser } from "@/lib/auth";
import { db, notifications, type Notification } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

/** The signed-in user's latest notifications, written in their language. */
export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const money = new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: "EUR" });
  const [rows, [{ unread }]] = await Promise.all([
    db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(30),
    db
      .select({ unread: sql<number>`count(*)::int` })
      .from(notifications)
      .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt))),
  ]);
  const text = (n: Notification) => {
    const d = n.data;
    const who = String(d.name || t("Επισκέπτης"));
    if (n.kind === "order") return { title: t("Νέα παραγγελία #{n}", { n: d.number }), body: `${who} · ${money.format(Number(d.amount) / 100)}${d.payment === "cod" ? ` · ${t("αντικαταβολή")}` : ""}` };
    if (n.kind === "booking") return { title: d.status === "pending" ? t("Νέο αίτημα κράτησης") : t("Νέα κράτηση"), body: `${who} · ${d.detail}` };
    return { title: d.type === "booking" ? t("Νέο αίτημα κράτησης") : t("Νέο μήνυμα"), body: d.detail ? `${who}: ${d.detail}` : who };
  };
  return Response.json(
    {
      unread,
      items: rows.map((n) => ({ id: n.id, kind: n.kind, site: String(n.data.site ?? ""), ...text(n), href: n.href, read: Boolean(n.readAt), createdAt: n.createdAt.toISOString() })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** Marks one notification ({ id }) or all of them ({}) as read. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { id?: string };
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt), body.id ? eq(notifications.id, body.id) : undefined));
  return Response.json({ ok: true });
}

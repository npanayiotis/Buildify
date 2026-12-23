"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, sites, supportTickets, users, type TicketMessage } from "@/lib/db";
import { isLocale, makeT } from "@/lib/i18n";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env, teamInbox } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/platform";

export type TicketState = { error?: string; ok?: boolean } | undefined;

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const supportInbox = teamInbox;

async function notifyAdmins(ticketId: string, subject: string, from: string, text: string) {
  for (const to of supportInbox()) {
    await sendEmail({
      to,
      replyTo: from,
      subject: `[Υποστήριξη] ${subject}`,
      html: emailLayout(subject, `<p><strong>${escapeHtml(from)}</strong></p><p style="white-space:pre-wrap">${escapeHtml(text)}</p>${emailButton(`${env.appUrl}/admin/support/${ticketId}`, "Απάντηση")}`),
    }).catch(() => null);
  }
}

/** A customer opens a support request. */
export async function createTicket(_prev: TicketState, form: FormData): Promise<TicketState> {
  const t = await getT();
  const user = await requireUser();
  const subject = clean(form.get("subject"), 140);
  const text = clean(form.get("message"), 5000);
  const siteId = clean(form.get("siteId"), 60) || null;
  if (subject.length < 3) return { error: t("Γράψτε ένα θέμα.") };
  if (text.length < 5) return { error: t("Περιγράψτε τι χρειάζεστε.") };
  if (siteId && !(await db.query.sites.findFirst({ where: and(eq(sites.id, siteId), eq(sites.userId, user.id)) }))) return { error: t("Η σελίδα δεν βρέθηκε.") };
  const [row] = await db
    .insert(supportTickets)
    .values({ userId: user.id, siteId, subject, messages: [{ from: "user", text, at: new Date().toISOString() }] })
    .returning({ id: supportTickets.id });
  after(() => notifyAdmins(row.id, subject, user.email, text));
  revalidatePath("/dashboard/support");
  return { ok: true };
}

/** The customer answers in their own ticket. */
export async function replyTicket(ticketId: string, _prev: TicketState, form: FormData): Promise<TicketState> {
  const t = await getT();
  const user = await requireUser();
  const text = clean(form.get("message"), 5000);
  if (text.length < 2) return { error: t("Γράψτε το μήνυμά σας.") };
  const ticket = await db.query.supportTickets.findFirst({ where: and(eq(supportTickets.id, ticketId), eq(supportTickets.userId, user.id)) });
  if (!ticket) return { error: t("Το αίτημα δεν βρέθηκε.") };
  const messages: TicketMessage[] = [...ticket.messages, { from: "user", text, at: new Date().toISOString() }];
  await db.update(supportTickets).set({ messages, status: "open", updatedAt: new Date() }).where(eq(supportTickets.id, ticket.id));
  after(() => notifyAdmins(ticket.id, ticket.subject, user.email, text));
  revalidatePath("/dashboard/support");
  return { ok: true };
}

/** A Syrvane admin answers; the customer gets an email. */
export async function adminReplyTicket(ticketId: string, _prev: TicketState, form: FormData): Promise<TicketState> {
  await requireAdmin();
  const text = clean(form.get("message"), 5000);
  const close = form.get("close") === "on";
  if (text.length < 2 && !close) return { error: "Γράψτε μια απάντηση." };
  const ticket = await db.query.supportTickets.findFirst({ where: eq(supportTickets.id, ticketId) });
  if (!ticket) return { error: "Το αίτημα δεν βρέθηκε." };
  const messages: TicketMessage[] = text.length >= 2 ? [...ticket.messages, { from: "admin", text, at: new Date().toISOString() }] : ticket.messages;
  await db
    .update(supportTickets)
    .set({ messages, status: close ? "closed" : "answered", updatedAt: new Date() })
    .where(eq(supportTickets.id, ticket.id));
  if (text.length >= 2) {
    after(async () => {
      const owner = await db.query.users.findFirst({ where: eq(users.id, ticket.userId), columns: { email: true, locale: true } });
      // In the customer's language (the team's reply itself is as they wrote it).
      const ot = makeT(owner && isLocale(owner.locale) ? owner.locale : "el");
      if (owner)
        await sendEmail({
          to: owner.email,
          replyTo: env.supportEmail,
          subject: ot("Απάντηση: {subject}", { subject: ticket.subject }),
          html: emailLayout(
            ot("Η ομάδα της Syrvane σας απάντησε"),
            `<p style="white-space:pre-wrap">${escapeHtml(text)}</p>${emailButton(`${env.appUrl}/dashboard/support`, ot("Άνοιγμα συζήτησης"))}`,
          ),
        }).catch(() => null);
    });
  }
  revalidatePath(`/admin/support/${ticket.id}`);
  revalidatePath("/admin/support");
  return { ok: true };
}

export async function setTicketStatus(ticketId: string, status: "open" | "answered" | "closed") {
  await requireAdmin();
  await db.update(supportTickets).set({ status, updatedAt: new Date() }).where(eq(supportTickets.id, ticketId));
  revalidatePath("/admin/support");
  revalidatePath(`/admin/support/${ticketId}`);
}

"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { after } from "next/server";
import { db, formSubmissions, orders, sites } from "@/lib/db";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { notifySite } from "@/lib/notifications";
import { ownerEmail } from "@/lib/notify";
import { planFor } from "@/lib/plans";
import { rateLimited, rateLimitedShared } from "@/lib/public-api";
import { WITHDRAW_TEXT, type WithdrawLang } from "./strings";

export type WithdrawState =
  | { error?: string; done?: { name: string; email: string; order: string; note: string; when: string } }
  | undefined;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The withdrawal function of a shop (EU Consumer Rights Directive, Art. 11a): the buyer states their withdrawal,
 * gets an acknowledgement on a durable medium (email) with the statement and its date and time, and the owner is told.
 * A statement is always accepted and passed on, even if the order number doesn't match, so no withdrawal is lost.
 */
export async function submitWithdrawal(siteId: string, lang: WithdrawLang, _prev: WithdrawState, form: FormData): Promise<WithdrawState> {
  const T = WITHDRAW_TEXT[lang];
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(`withdraw:${siteId}:${ip}`, 5, 3600_000)) return { error: T.rate };

  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  const orderText = String(form.get("order") ?? "").replace(/[^0-9]/g, "").slice(0, 9);
  const note = String(form.get("note") ?? "").trim().slice(0, 1000);
  if (String(form.get("company") ?? "")) return { error: T.missing }; // honeypot
  if (name.length < 2 || !EMAIL.test(email) || !orderText) return { error: T.missing };

  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site || !planFor(site.plan).shop || site.status === "draft") return { error: T.notShop };
  if (await rateLimitedShared(`withdraw:${site.id}:${ip}`, 10, 3600_000)) return { error: T.rate };

  const now = new Date();
  const when = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "el-GR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Nicosia" }).format(now);
  const order = await db.query.orders.findFirst({ where: and(eq(orders.siteId, site.id), eq(orders.number, Number(orderText))) });
  const matches = order && order.customer.email.trim().toLowerCase() === email.toLowerCase();
  if (order && matches && !order.withdrawal) {
    await db.update(orders).set({ withdrawal: { at: now.toISOString(), name, email, note: note || undefined } }).where(eq(orders.id, order.id));
  }

  const label = lang === "en" ? "Withdrawal" : "Υπαναχώρηση";
  await db.insert(formSubmissions).values({
    siteId: site.id,
    name,
    email,
    message: `${lang === "en" ? "Withdrawal from order" : "Υπαναχώρηση από την παραγγελία"} #${orderText}${note ? `\n${note}` : ""}`,
    kind: "message",
    data: { [lang === "en" ? "Type" : "Τύπος"]: label, [lang === "en" ? "Order" : "Παραγγελία"]: `#${orderText}${order && !matches ? (lang === "en" ? " (email differs from the order)" : " (το email διαφέρει από της παραγγελίας)") : !order ? (lang === "en" ? " (not found)" : " (δεν βρέθηκε)") : ""}` },
  });

  after(async () => {
    const rows = `<table style="border-collapse:collapse;font-size:14px">${[
      [T.name, name],
      ["Email", email],
      [T.order, `#${orderText}`],
      ...(note ? [[T.note, note]] : []),
      [T.when, when],
    ]
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#71717a">${escapeHtml(k)}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`)
      .join("")}</table>`;
    const owner = await ownerEmail(site);
    // The acknowledgement to the buyer: the statement as submitted, with date and time (Art. 11a(3)).
    await sendEmail({
      to: email,
      fromName: site.name,
      replyTo: owner,
      subject: lang === "en" ? `Withdrawal received: order #${orderText}` : `Λάβαμε την υπαναχώρησή σας: παραγγελία #${orderText}`,
      html: emailLayout(T.doneTitle, `<p>${escapeHtml(T.statement)}:</p>${rows}<p>${escapeHtml(T.after)}</p>`, site.name),
    }).catch((e) => console.error("withdrawal ack failed", e));
    if (owner)
      await sendEmail({
        to: owner,
        replyTo: email,
        subject: `Υπαναχώρηση πελάτη: παραγγελία #${orderText} · ${name}`,
        html: emailLayout(
          "Ένας πελάτης υπαναχώρησε από αγορά",
          `${rows}<p>Επικοινωνήστε με τον πελάτη για την επιστροφή των προϊόντων. Τα χρήματα πρέπει να επιστραφούν μέσα σε 14 ημέρες, αφού πάρετε πίσω τα προϊόντα ή απόδειξη ότι στάλθηκαν. Την επιστροφή χρημάτων την κάνετε από το E-shop, ανοίγοντας την παραγγελία.</p>`,
          site.name,
        ),
      }).catch((e) => console.error("withdrawal owner email failed", e));
    await notifySite(site.id, "message", { name, detail: `${label} #${orderText}`, type: "message" }, `/dashboard/sites/${site.id}/shop`);
  });

  return { done: { name, email, order: orderText, note, when } };
}

"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth";
import { db, leads } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env, teamInbox } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/platform";
import { rateLimited, rateLimitedShared } from "@/lib/public-api";
import { getTemplate } from "@/templates";

export type LeadState = { error?: string; ok?: boolean } | undefined;

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const KINDS = ["setup", "contact", "multisite", "report"] as const;
const inbox = teamInbox;
/** Names and business names never contain web addresses; spam bots put links there. */
const LINK = /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ru|io|xyz|info|top|site|online|biz|cy|gr|eu)\b/i;

/**
 * Someone asks a Syrvane representative to build their site (or asks a sales question).
 * Saved for the team in /admin/leads, emailed to the team, and confirmed to the person.
 */
export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  const t = await getT();
  if (clean(form.get("website"), 100)) return { ok: true }; // honeypot: bots fill every field
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(`lead:${ip}`, 5, 60 * 60_000) || (await rateLimitedShared(`lead:${ip}`, 10, 60 * 60_000))) return { error: t("Πολλές προσπάθειες, δοκιμάστε σε λίγο.") };
  const kindRaw = clean(form.get("kind"), 20);
  const kind = (KINDS as readonly string[]).includes(kindRaw) ? kindRaw : "contact";
  const name = clean(form.get("name"), 100);
  const email = clean(form.get("email"), 200);
  const phone = clean(form.get("phone"), 40);
  const business = clean(form.get("business"), 120);
  const templateId = clean(form.get("template"), 40);
  const plan = clean(form.get("plan"), 20);
  const message = clean(form.get("message"), 4000);
  // Spam: links in the name, or sent less than 3 seconds after the form appeared. It looks sent, but nothing is saved or emailed.
  const started = Number(clean(form.get("started"), 20));
  if (LINK.test(name) || LINK.test(business) || !started || Date.now() - started < 3000) return { ok: true };
  if (name.length < 2) return { error: t("Γράψτε το όνομά σας.") };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t("Γράψτε ένα σωστό email.") };
  if (kind === "setup" && phone.replace(/\D/g, "").length < 8) return { error: t("Γράψτε ένα τηλέφωνο για να σας καλέσουμε.") };
  if (kind !== "setup" && message.length < 5) return { error: t("Περιγράψτε τι χρειάζεστε.") };
  const user = await getUser();
  const [row] = await db
    .insert(leads)
    .values({
      kind,
      name,
      email,
      phone: phone || null,
      business: business || null,
      templateId: getTemplate(templateId) ? templateId : null,
      plan: ["basic", "pro", "business"].includes(plan) ? plan : null,
      message: message || null,
      userId: user?.id ?? null,
    })
    .returning();

  const label = ({ setup: "Σελίδα από εκπρόσωπο", contact: "Επικοινωνία", multisite: "Πολλές σελίδες", report: "Αναφορά περιεχομένου (DSA)" } as Record<string, string>)[kind] ?? "Επικοινωνία";
  after(async () => {
    const lines = [
      ["Όνομα", name],
      ["Email", email],
      ["Τηλέφωνο", phone],
      ["Επιχείρηση", business],
      ["Template", templateId],
      ["Πακέτο", plan],
    ]
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#71717a">${k}</td><td>${escapeHtml(v)}</td></tr>`)
      .join("");
    for (const to of inbox()) {
      await sendEmail({
        to,
        replyTo: email,
        subject: `[${label}] ${name}${business ? ` · ${business}` : ""}`,
        html: emailLayout(label, `<table>${lines}</table>${message ? `<p style="white-space:pre-wrap">${escapeHtml(message)}</p>` : ""}${emailButton(`${env.appUrl}/admin/leads#${row.id}`, "Άνοιγμα")}`),
      }).catch(() => null);
    }
    await sendEmail({
      to: email,
      subject: t("Λάβαμε το αίτημά σας · Syrvane"),
      html: emailLayout(
        t("Ευχαριστούμε, {name}!", { name: escapeHtml(name.split(" ")[0]) }),
        `<p>${escapeHtml(
          kind === "setup"
            ? t("Ένας εκπρόσωπός μας θα σας καλέσει μέσα σε μία εργάσιμη μέρα για να μιλήσουμε για τη σελίδα σας. Αν θέλετε, ετοιμάστε το λογότυπο, μερικές φωτογραφίες και τα κείμενα που έχετε.")
            : t("Λάβαμε το μήνυμά σας και θα σας απαντήσουμε μέσα σε μία εργάσιμη μέρα."),
        )}</p>${emailButton(`${env.appUrl}/help`, t("Οδηγοί βοήθειας"))}`,
      ),
    }).catch(() => null);
  });
  return { ok: true };
}

export async function setLeadStatus(id: string, status: "new" | "contacted" | "won" | "lost", note?: string) {
  await requireAdmin();
  await db
    .update(leads)
    .set({ status, ...(note !== undefined ? { note: note.slice(0, 2000) } : {}) })
    .where(eq(leads.id, id));
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

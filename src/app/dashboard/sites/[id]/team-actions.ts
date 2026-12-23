"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, siteMembers } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { getOwnedSite } from "@/lib/sites";

export type TeamState = { error?: string; ok?: boolean; link?: string } | undefined;

/** The owner invites someone by email. They get a link; accepting it adds the site to their dashboard. */
export async function inviteMember(siteId: string, _prev: TeamState, form: FormData): Promise<TeamState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const role = form.get("role") === "manager" ? "manager" : "staff";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: t("Γράψτε ένα σωστό email.") };
  if (email === user.email.toLowerCase()) return { error: t("Είστε ήδη ο ιδιοκτήτης.") };
  const count = await db.$count(siteMembers, eq(siteMembers.siteId, site.id));
  if (count >= 20) return { error: t("Έως 20 μέλη ανά σελίδα.") };
  const token = randomBytes(24).toString("base64url");
  await db
    .insert(siteMembers)
    .values({ siteId: site.id, email, role, inviteToken: token })
    .onConflictDoUpdate({ target: [siteMembers.siteId, siteMembers.email], set: { role, inviteToken: token } });
  const link = `${env.appUrl}/invite/${token}`;
  after(() =>
    sendEmail({
      to: email,
      replyTo: user.email,
      // In the inviter's language: the person invited has no account (or language) with us yet.
      subject: t("Πρόσκληση: {site} · Syrvane", { site: site.name }),
      html: emailLayout(
        t("Ο/Η {name} σας προσκαλεί στη σελίδα «{site}»", { name: escapeHtml(user.name || user.email), site: escapeHtml(site.name) }),
        `<p>${t("Ρόλος: {role}", { role: `<strong>${role === "manager" ? t("Διαχειριστής") : t("Προσωπικό")}</strong>` })}</p>${emailButton(link, t("Αποδοχή πρόσκλησης"))}`,
      ),
    }).then(() => undefined),
  );
  revalidatePath(`/dashboard/sites/${site.id}`);
  // Without email (e.g. before Resend is set up) the owner can copy the link.
  return { ok: true, link };
}

export async function removeMember(siteId: string, memberId: string) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  await db.delete(siteMembers).where(and(eq(siteMembers.id, memberId), eq(siteMembers.siteId, site.id)));
  revalidatePath(`/dashboard/sites/${site.id}`);
}

export async function changeMemberRole(siteId: string, memberId: string, role: "manager" | "staff") {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId, "owner");
  await db.update(siteMembers).set({ role }).where(and(eq(siteMembers.id, memberId), eq(siteMembers.siteId, site.id)));
  revalidatePath(`/dashboard/sites/${site.id}`);
}

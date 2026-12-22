"use server";

import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { createSession, hashPassword } from "@/lib/auth";
import { db, passwordResets, sessions, users } from "@/lib/db";
import { emailButton, emailEnabled, emailLayout, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";

export type ResetState = { error?: string; ok?: string; devLink?: string } | undefined;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function requestReset(_: ResetState, form: FormData): Promise<ResetState> {
  const t = await getT();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t("Μη έγκυρο email.") };
  const generic = t("Αν υπάρχει λογαριασμός με αυτό το email, σας στείλαμε σύνδεσμο για νέο κωδικό. Ελέγξτε και τα ανεπιθύμητα.");

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || user.archivedAt) return { ok: generic };

  // At most 3 links per hour per account.
  const recent = await db
    .select({ id: passwordResets.id })
    .from(passwordResets)
    .where(and(eq(passwordResets.userId, user.id), gt(passwordResets.createdAt, new Date(Date.now() - 3600_000))));
  if (recent.length >= 3) return { ok: generic };

  const token = randomBytes(32).toString("base64url");
  await db.insert(passwordResets).values({ id: hash(token), userId: user.id, expiresAt: new Date(Date.now() + 3600_000) });
  const link = `${env.appUrl}/reset-password?token=${token}`;

  if (emailEnabled()) {
    await sendEmail({
      to: user.email,
      subject: t("Νέος κωδικός για τη Syrvane"),
      html: emailLayout(
        t("Ορίστε νέο κωδικό"),
        `<p>${t("Λάβαμε αίτημα για αλλαγή του κωδικού σας. Ο σύνδεσμος ισχύει για 1 ώρα.")}</p>${emailButton(link, t("Ορισμός νέου κωδικού"))}<p style="color:#71717a;font-size:13px">${t("Αν δεν το ζητήσατε εσείς, αγνοήστε αυτό το email.")}</p>`,
      ),
    });
    return { ok: generic };
  }
  // Email not configured: show the link only in development, so the flow can be tested.
  if (process.env.NODE_ENV !== "production") return { ok: generic, devLink: link };
  console.error("Password reset requested but RESEND_API_KEY is not set");
  return { error: t("Η αποστολή email δεν είναι ρυθμισμένη. Επικοινωνήστε με την υποστήριξη.") };
}

export async function resetPassword(_: ResetState, form: FormData): Promise<ResetState> {
  const t = await getT();
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.length < 8) return { error: t("Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες") };
  if (password !== confirm) return { error: t("Οι κωδικοί δεν ταιριάζουν.") };

  const row = await db.query.passwordResets.findFirst({
    where: and(eq(passwordResets.id, hash(token)), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, new Date())),
  });
  if (!row) return { error: t("Ο σύνδεσμος έληξε ή χρησιμοποιήθηκε ήδη. Ζητήστε νέο.") };

  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, row.userId));
    await tx.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, row.id));
    await tx.delete(sessions).where(eq(sessions.userId, row.userId)); // log out everywhere
  });
  await createSession(row.userId);
  redirect("/dashboard");
}

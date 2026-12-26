import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { emailButton, emailChecks, emailEnabled, emailHeading, emailLayout, emailSmall, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";

/**
 * Email confirmation: a signed link (no table needed) that proves the person owns the address they signed up with.
 * It's tied to the account, the address and an expiry, so it can't be reused for another account or address.
 */
const DAYS = 7;
const secret = () => process.env.CRON_SECRET || process.env.STRIPE_WEBHOOK_SECRET || "syrvane-dev-only";
const sign = (userId: string, email: string, exp: number) =>
  createHmac("sha256", secret()).update(`verify:${userId}:${email.toLowerCase()}:${exp}`).digest("base64url").slice(0, 40);

export function verifyLink(user: { id: string; email: string }) {
  const exp = Math.floor(Date.now() / 1000) + DAYS * 86400;
  return `${env.appUrl}/verify-email?u=${encodeURIComponent(user.id)}&e=${exp}&t=${sign(user.id, user.email, exp)}`;
}

export function checkVerifyToken(userId: string, email: string, exp: number, token: string) {
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  const a = Buffer.from(sign(userId, email, exp));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

type T = (text: string, vars?: Record<string, string | number>) => string;

/** The welcome email with the confirmation link, built without sending (for previews and tests). */
export function verifyEmail(user: { id: string; email: string }, t: T) {
  return {
    subject: t("Επιβεβαιώστε το email σας για τη Syrvane"),
    html: emailLayout(
      t("Καλώς ήρθατε στη Syrvane"),
      `<p>${t("Πατήστε το κουμπί για να επιβεβαιώσετε ότι αυτό το email είναι δικό σας. Ο σύνδεσμος ισχύει για 7 ημέρες.")}</p>` +
        emailButton(verifyLink(user), t("Επιβεβαίωση email")) +
        emailHeading(t("Τι ακολουθεί")) +
        emailChecks([
          t("Διαλέξτε template για την επιχείρησή σας."),
          t("Αλλάξτε κείμενα και φωτογραφίες: όλα αποθηκεύονται μόνα τους."),
          t("Βγάλτε τη σελίδα online δωρεάν για 7 μέρες, χωρίς κάρτα."),
        ]) +
        emailSmall(t("Αν δεν φτιάξατε εσείς λογαριασμό, αγνοήστε αυτό το email.")),
      "Syrvane",
      { preheader: t("Ένα κλικ για να επιβεβαιώσετε το email σας και να ξεκινήσετε.") },
    ),
  };
}

export async function sendVerifyEmail(user: { id: string; email: string; name?: string | null }, t: T) {
  if (!emailEnabled()) return false;
  await sendEmail({ to: user.email, ...verifyEmail(user, t) });
  return true;
}

"use server";

import { requireUser } from "@/lib/auth";
import { sendVerifyEmail } from "@/lib/email-verify";
import { getT } from "@/lib/i18n/server";
import { rateLimitedShared } from "@/lib/public-api";

export type VerifyState = { ok?: string; error?: string } | undefined;

/** Sends the confirmation link again (at most 3 an hour). */
export async function resendVerification(_prev: VerifyState): Promise<VerifyState> {
  const t = await getT();
  const user = await requireUser();
  if (user.emailVerifiedAt) return { ok: t("Το email σας είναι ήδη επιβεβαιωμένο.") };
  if (await rateLimitedShared(`verify:${user.id}`, 3, 3600_000)) return { error: t("Στείλαμε ήδη αρκετά email. Δοκιμάστε ξανά σε μία ώρα.") };
  const sent = await sendVerifyEmail(user, t).catch((e) => {
    console.error("verify email failed", e);
    return null;
  });
  if (sent === null) return { error: t("Η αποστολή του email απέτυχε. Δοκιμάστε ξανά σε λίγο.") };
  return sent ? { ok: t("Σας στείλαμε νέο σύνδεσμο στο {email}.", { email: user.email }) } : { error: t("Η αποστολή email δεν είναι ρυθμισμένη. Επικοινωνήστε με την υποστήριξη.") };
}

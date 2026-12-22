"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, partners } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { DEFAULT_RATE, newPartnerCode, partnerOf, validIban } from "@/lib/partners";

export type PartnerState = { error?: string; ok?: string } | undefined;

/** Joins the partner programme: accepts its terms and gets a referral code. */
export async function joinPartnerProgram(_prev: PartnerState, form: FormData): Promise<PartnerState> {
  const t = await getT();
  const user = await requireUser();
  if (form.get("terms") !== "on") return { error: t("Αποδεχτείτε τους όρους του προγράμματος για να συνεχίσετε.") };
  if (await partnerOf(user.id)) return { ok: t("Είστε ήδη συνεργάτης.") };
  await db.insert(partners).values({ userId: user.id, code: await newPartnerCode(user.name || user.email.split("@")[0]), rate: DEFAULT_RATE }).onConflictDoNothing();
  revalidatePath("/dashboard/partner");
  return { ok: t("Καλώς ήρθατε στο πρόγραμμα συνεργατών!") };
}

/** Where the partner wants to be paid. */
export async function savePayoutDetails(_prev: PartnerState, form: FormData): Promise<PartnerState> {
  const t = await getT();
  const user = await requireUser();
  const partner = await partnerOf(user.id);
  if (!partner) return { error: t("Γίνετε πρώτα συνεργάτης.") };
  const name = String(form.get("payoutName") ?? "").trim().slice(0, 120);
  const iban = validIban(String(form.get("payoutIban") ?? ""));
  if (name.length < 3) return { error: t("Γράψτε το ονοματεπώνυμο του δικαιούχου του λογαριασμού.") };
  if (!iban) return { error: t("Το IBAN δεν είναι σωστό. Ελέγξτε το ξανά.") };
  await db.update(partners).set({ payoutName: name, payoutIban: iban }).where(eq(partners.id, partner.id));
  revalidatePath("/dashboard/partner");
  return { ok: t("Αποθηκεύτηκε.") };
}

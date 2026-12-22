"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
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

/** Starts (or resumes) the partner's Stripe sign-up, so payouts can go to them automatically. */
export async function connectPartnerStripe(form: FormData) {
  const user = await requireUser("/dashboard/partner");
  const partner = await partnerOf(user.id);
  if (!partner || !env.stripeSecretKey) redirect("/dashboard/partner");
  const { PARTNER_COUNTRIES, createPartnerStripeAccount, partnerOnboardingLink } = await import("@/lib/partner-payouts");
  const wanted = String(form.get("country") ?? "CY");
  const country = (wanted in PARTNER_COUNTRIES ? wanted : "CY") as keyof typeof PARTNER_COUNTRIES;
  const accountId = partner.stripeAccountId ?? (await createPartnerStripeAccount(partner, user.email, country));
  redirect(await partnerOnboardingLink(accountId));
}

/** Opens the partner's own Stripe dashboard (their payouts and bank account). */
export async function openPartnerStripe() {
  const user = await requireUser("/dashboard/partner");
  const partner = await partnerOf(user.id);
  if (!partner?.stripeAccountId) redirect("/dashboard/partner");
  const { partnerStripeLoginLink } = await import("@/lib/partner-payouts");
  const url = await partnerStripeLoginLink(partner);
  redirect(url ?? "/dashboard/partner");
}

/** The name customers see on pages opened from the partner's link ("Recommended by …"). Empty = first name and initial. */
export async function saveDisplayName(_prev: PartnerState, form: FormData): Promise<PartnerState> {
  const t = await getT();
  const user = await requireUser();
  const partner = await partnerOf(user.id);
  if (!partner) return { error: t("Γίνετε πρώτα συνεργάτης.") };
  const name = String(form.get("displayName") ?? "").replace(/[<>]/g, "").trim().slice(0, 60);
  await db.update(partners).set({ displayName: name || null }).where(eq(partners.id, partner.id));
  revalidatePath("/dashboard/partner");
  return { ok: t("Αποθηκεύτηκε.") };
}

import { intlLocale } from "@/lib/i18n";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { UserRound } from "lucide-react";
import { Card } from "@/components/ui";
import { ACCOUNT_KEEP_DAYS, CONFIRM_WORD } from "@/lib/account";
import { requireUser } from "@/lib/auth";
import { db, sites } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { isAdminEmail } from "@/lib/platform";
import { partnerOf } from "@/lib/partners";
import { CloseAccountForm } from "./client";

export async function generateMetadata() {
  return { title: (await getT())("Ο λογαριασμός μου") };
}

/** The owner's account: who they are, and closing the account (everything stops, the account goes to the archive). */
export default async function AccountPage() {
  const user = await requireUser("/dashboard/account");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const owned = await db.query.sites.findMany({
    where: eq(sites.userId, user.id),
    columns: { id: true, name: true, status: true, stripeSubscriptionId: true, subscriptionStatus: true },
  });
  const partner = await partnerOf(user.id);
  const paying = owned.filter((s) => s.stripeSubscriptionId && s.subscriptionStatus !== "canceled").length;
  const live = owned.filter((s) => s.status === "live").length;
  const date = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="flex items-center gap-2 font-display text-3xl font-bold tracking-[-0.04em]">
        <UserRound className="h-7 w-7 text-violet-brand" aria-hidden /> {t("Ο λογαριασμός μου")}
      </h1>

      <Card className="p-6">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-[10rem_1fr]">
          <dt className="text-white/60">{t("Όνομα")}</dt>
          <dd>{user.name ?? "—"}</dd>
          <dt className="text-white/60">Email</dt>
          <dd className="break-all">{user.email}</dd>
          <dt className="text-white/60">{t("Μέλος από")}</dt>
          <dd>{date.format(user.createdAt)}</dd>
          <dt className="text-white/60">{t("Σελίδες")}</dt>
          <dd>{t("{n} σελίδες, {live} online, {paying} με συνδρομή", { n: owned.length, live, paying })}</dd>
        </dl>
        <p className="mt-4 text-sm text-white/60">
          {t("Για αλλαγή κωδικού, χρησιμοποιήστε το")}{" "}
          <Link href="/forgot-password" className="font-semibold text-violet-deep underline underline-offset-2">
            {t("«Ξεχάσατε τον κωδικό;»")}
          </Link>
          .
        </p>
      </Card>

      <Card className="border-red-400/20 p-6">
        <h2 className="text-lg font-bold">{t("Κλείσιμο λογαριασμού")}</h2>
        <p className="mt-2 text-sm text-white/70">{t("Όταν κλείσετε τον λογαριασμό, όλα σταματούν αμέσως:")}</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/70">
          <li>{t("Οι συνδρομές ακυρώνονται και δεν θα υπάρξει άλλη χρέωση. Αν είστε ακόμα μέσα στις 14 μέρες της εγγύησης, γράψτε πρώτα στην υποστήριξη για επιστροφή χρημάτων.")}</li>
          <li>{t("Όλες οι σελίδες σας βγαίνουν offline, και το e-shop σταματά να δέχεται παραγγελίες.")}</li>
          <li>{t("Τα μέλη της ομάδας σας χάνουν την πρόσβαση, και αποσυνδέεστε από όλες τις συσκευές.")}</li>
          {partner ? <li>{t("Ο σύνδεσμος συνεργάτη σταματά να κερδίζει. Ό,τι σας οφείλεται ήδη θα σας πληρωθεί κανονικά.")}</li> : null}
          <li>{t("Ο λογαριασμός μπαίνει στο αρχείο για {days} μέρες. Ως τότε μπορείτε να τον επαναφέρετε γράφοντας στην υποστήριξη. Μετά, οι σελίδες και τα προσωπικά σας δεδομένα διαγράφονται οριστικά.", { days: ACCOUNT_KEEP_DAYS })}</li>
        </ul>
        {owned.length ? (
          <p className="mt-4 text-sm text-white/70">
            {t("Πριν κλείσετε, κατεβάστε ό,τι θέλετε να κρατήσετε (πελάτες, παραγγελίες, κρατήσεις, μηνύματα) από τις Ρυθμίσεις κάθε σελίδας:")}{" "}
            {owned.map((s, i) => (
              <span key={s.id}>
                {i ? ", " : ""}
                <Link href={`/dashboard/sites/${s.id}/settings`} className="font-semibold text-violet-deep underline underline-offset-2">
                  {s.name}
                </Link>
              </span>
            ))}
            .
          </p>
        ) : null}
        <div className="mt-5">
          {isAdminEmail(user.email) ? (
            <p className="text-sm text-amber-200">{t("Ο λογαριασμός διαχειριστή της πλατφόρμας δεν κλείνει από εδώ.")}</p>
          ) : (
            <CloseAccountForm word={CONFIRM_WORD[locale]} />
          )}
        </div>
      </Card>
    </div>
  );
}

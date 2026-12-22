import Link from "next/link";
import { Logo } from "@/components/ui";
import { ACCOUNT_KEEP_DAYS } from "@/lib/account";
import { getT } from "@/lib/i18n/server";

export const metadata = { robots: { index: false, follow: false } };

export default async function AccountClosedPage() {
  const t = await getT();
  return (
    <main className="mn-bg flex min-h-screen items-center justify-center px-6 py-16">
      <div className="max-w-lg space-y-5 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Ο λογαριασμός σας έκλεισε")}</h1>
        <p className="text-white/70">
          {t("Οι συνδρομές ακυρώθηκαν και οι σελίδες σας είναι offline. Όλα φυλάσσονται στο αρχείο για {days} μέρες: αν αλλάξετε γνώμη, γράψτε μας και τα επαναφέρουμε.", { days: ACCOUNT_KEEP_DAYS })}
        </p>
        <p className="text-white/70">{t("Σας στείλαμε και email με την ημερομηνία οριστικής διαγραφής.")}</p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/contact" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15">
            {t("Επικοινωνία")}
          </Link>
          <Link href="/" className="rounded-full px-4 py-2 text-sm font-semibold text-white/70 hover:bg-white/5">
            {t("Αρχική")}
          </Link>
        </div>
      </div>
    </main>
  );
}

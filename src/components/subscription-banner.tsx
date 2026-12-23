import { intlLocale } from "@/lib/i18n";
import { AlertTriangle } from "lucide-react";
import { getLocale, getT } from "@/lib/i18n/server";
import type { SubscriptionNotice } from "@/lib/subscription-notices";

/** Warning shown at the top of a site's dashboard when its subscription is failing, ending or over. */
export async function SubscriptionBanner({ notice, siteId, isOwner }: { notice: SubscriptionNotice | null; siteId: string; isOwner: boolean }) {
  if (!notice) return null;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const date = notice.kind === "ending" ? new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long" }).format(notice.date) : "";
  const text = {
    past_due: t("Η τελευταία πληρωμή της συνδρομής απέτυχε. Αν δεν ενημερωθεί η κάρτα, η σελίδα θα τεθεί εκτός λειτουργίας και οι πελάτες δεν θα μπορούν να κάνουν κρατήσεις ή παραγγελίες."),
    ending: t("Η συνδρομή έχει ακυρωθεί. Η σελίδα θα μείνει online μέχρι {date} και μετά θα τεθεί εκτός λειτουργίας. Κατεβάστε τα δεδομένα σας ή συνεχίστε τη συνδρομή.", { date }),
    suspended: t("Η σελίδα είναι εκτός λειτουργίας γιατί η συνδρομή σταμάτησε. Τα δεδομένα σας είναι ασφαλή: ενεργοποιήστε ξανά τη συνδρομή και η σελίδα θα επιστρέψει όπως ήταν."),
  }[notice.kind];
  const tone = notice.kind === "ending" ? "bg-amber-500/10 text-amber-100 ring-amber-400/30" : "bg-red-500/10 text-red-100 ring-red-400/30";
  return (
    <div role="alert" className={`flex flex-wrap items-start gap-3 rounded-xl p-4 text-sm ring-1 ${tone}`}>
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">{text}</p>
      {isOwner ? (
        <a href={`/dashboard/sites/${siteId}/settings#plan`} className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25">
          {notice.kind === "past_due" ? t("Ενημέρωση κάρτας") : notice.kind === "ending" ? t("Συνέχεια συνδρομής") : t("Ενεργοποίηση ξανά")}
        </a>
      ) : null}
    </div>
  );
}

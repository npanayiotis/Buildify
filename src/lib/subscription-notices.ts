import "server-only";
import { eq } from "drizzle-orm";
import { db, users, type Site } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { intlLocale, isLocale, makeT } from "@/lib/i18n";

export type SubscriptionNotice =
  | { kind: "past_due" }
  | { kind: "ending"; date: Date }
  | { kind: "suspended" };

/** What the owner should be warned about on their dashboard, if anything. */
export function subscriptionNotice(site: Pick<Site, "status" | "subscriptionStatus" | "cancelAtPeriodEnd" | "currentPeriodEnd">): SubscriptionNotice | null {
  if (site.status === "suspended") return { kind: "suspended" };
  if (site.subscriptionStatus === "past_due") return { kind: "past_due" };
  if (site.cancelAtPeriodEnd && site.currentPeriodEnd && (site.subscriptionStatus === "active" || site.subscriptionStatus === "trialing"))
    return { kind: "ending", date: site.currentPeriodEnd };
  return null;
}

/**
 * Emails the site owner, in the language of their account, when their subscription is about to stop
 * or has stopped. Syrvane sends these as the landlord: the site's content is not touched, only switched off.
 */
export async function sendSubscriptionEmail(site: Site, kind: SubscriptionNotice["kind"]) {
  const owner = await db.query.users.findFirst({ where: eq(users.id, site.userId), columns: { email: true, locale: true } });
  if (!owner) return false;
  const locale = isLocale(owner.locale) ? owner.locale : "el";
  const t = makeT(locale);
  const fmt = (d: Date) => new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long", timeZone: "Europe/Nicosia" }).format(d);
  const link = `${env.appUrl}/dashboard/sites/${site.id}`;
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const end = site.currentPeriodEnd ? fmt(site.currentPeriodEnd) : "";
  const p = (x: string) => `<p>${x}</p>`;
  const content = {
    past_due: {
      subject: t("Η πληρωμή της συνδρομής απέτυχε · {site}", { site: site.name }),
      title: t("Η πληρωμή σας δεν πέρασε"),
      body:
        p(t("Δεν μπορέσαμε να χρεώσουμε την κάρτα σας για τη σελίδα {name}. Η σελίδα παραμένει online προς το παρόν, θα ξαναδοκιμάσουμε τις επόμενες μέρες.", { name })) +
        p(t("{strong}Αν η πληρωμή δεν γίνει, η σελίδα θα τεθεί εκτός λειτουργίας{/strong} και οι πελάτες σας δεν θα μπορούν να κάνουν κρατήσεις ή παραγγελίες. Τα δεδομένα σας δεν χάνονται.", { strong: "<strong>", "/strong": "</strong>" })),
      cta: t("Ενημέρωση κάρτας"),
    },
    ending: {
      subject: t("Η συνδρομή σας λήγει στις {date} · {site}", { date: end, site: site.name }),
      title: t("Η συνδρομή σας θα λήξει"),
      body:
        p(t("Ακυρώσατε τη συνδρομή για τη σελίδα {name}. Η σελίδα θα μείνει online μέχρι {date} και μετά θα τεθεί εκτός λειτουργίας.", { name, date: `<strong>${end || t("το τέλος της περιόδου")}</strong>` })) +
        p(t("Πριν από τότε μπορείτε να κατεβάσετε τα δεδομένα σας (πελάτες, παραγγελίες, κρατήσεις) από τον πίνακα ελέγχου, ή να συνεχίσετε τη συνδρομή με ένα κλικ.")),
      cta: t("Διαχείριση συνδρομής"),
    },
    suspended: {
      subject: t("Η σελίδα σας τέθηκε εκτός λειτουργίας · {site}", { site: site.name }),
      title: t("Η σελίδα σας είναι εκτός λειτουργίας"),
      body:
        p(t("Η συνδρομή για τη σελίδα {name} σταμάτησε, οπότε η σελίδα δεν εμφανίζεται πλέον στους επισκέπτες και δεν δέχεται κρατήσεις ή παραγγελίες.", { name })) +
        p(t("Το περιεχόμενο και τα δεδομένα σας είναι ασφαλή. Ενεργοποιήστε ξανά τη συνδρομή και η σελίδα θα επιστρέψει όπως ήταν.")),
      cta: t("Ενεργοποίηση ξανά"),
    },
  }[kind];
  return sendEmail({ to: owner.email, subject: content.subject, html: emailLayout(content.title, `${content.body}${emailButton(link, content.cta)}`) });
}

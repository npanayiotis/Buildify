import "server-only";
import { eq } from "drizzle-orm";
import { db, users, type Site } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";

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

const fmt = (d: Date) => new Intl.DateTimeFormat("el-GR", { dateStyle: "long", timeZone: "Europe/Nicosia" }).format(d);

/**
 * Emails the site owner (in Greek, the platform's language) when their subscription is about to stop
 * or has stopped. Monderna sends these as the landlord: the site's content is not touched, only switched off.
 */
export async function sendSubscriptionEmail(site: Site, kind: SubscriptionNotice["kind"]) {
  const owner = await db.query.users.findFirst({ where: eq(users.id, site.userId), columns: { email: true } });
  if (!owner) return false;
  const link = `${env.appUrl}/dashboard/sites/${site.id}`;
  const name = escapeHtml(site.name);
  const content = {
    past_due: {
      subject: `Η πληρωμή της συνδρομής απέτυχε · ${site.name}`,
      title: "Η πληρωμή σας δεν πέρασε",
      body: `<p>Δεν μπορέσαμε να χρεώσουμε την κάρτα σας για τη σελίδα <strong>${name}</strong>. Η σελίδα παραμένει online προς το παρόν, θα ξαναδοκιμάσουμε τις επόμενες μέρες.</p>
<p><strong>Αν η πληρωμή δεν γίνει, η σελίδα θα τεθεί εκτός λειτουργίας</strong> και οι πελάτες σας δεν θα μπορούν να κάνουν κρατήσεις ή παραγγελίες. Τα δεδομένα σας δεν χάνονται.</p>`,
      cta: "Ενημέρωση κάρτας",
    },
    ending: {
      subject: `Η συνδρομή σας λήγει στις ${site.currentPeriodEnd ? fmt(site.currentPeriodEnd) : ""} · ${site.name}`,
      title: "Η συνδρομή σας θα λήξει",
      body: `<p>Ακυρώσατε τη συνδρομή για τη σελίδα <strong>${name}</strong>. Η σελίδα θα μείνει online μέχρι <strong>${site.currentPeriodEnd ? fmt(site.currentPeriodEnd) : "το τέλος της περιόδου"}</strong> και μετά θα τεθεί εκτός λειτουργίας.</p>
<p>Πριν από τότε μπορείτε να κατεβάσετε τα δεδομένα σας (πελάτες, παραγγελίες, κρατήσεις) από τον πίνακα ελέγχου, ή να συνεχίσετε τη συνδρομή με ένα κλικ.</p>`,
      cta: "Διαχείριση συνδρομής",
    },
    suspended: {
      subject: `Η σελίδα σας τέθηκε εκτός λειτουργίας · ${site.name}`,
      title: "Η σελίδα σας είναι εκτός λειτουργίας",
      body: `<p>Η συνδρομή για τη σελίδα <strong>${name}</strong> σταμάτησε, οπότε η σελίδα δεν εμφανίζεται πλέον στους επισκέπτες και δεν δέχεται κρατήσεις ή παραγγελίες.</p>
<p>Το περιεχόμενο και τα δεδομένα σας είναι ασφαλή. Ενεργοποιήστε ξανά τη συνδρομή και η σελίδα θα επιστρέψει όπως ήταν.</p>`,
      cta: "Ενεργοποίηση ξανά",
    },
  }[kind];
  return sendEmail({ to: owner.email, subject: content.subject, html: emailLayout(content.title, `${content.body}${emailButton(link, content.cta)}`) });
}

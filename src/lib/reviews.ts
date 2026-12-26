import "server-only";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { addDays, nowIn } from "@/lib/booking";
import { bookings, db, type Site } from "@/lib/db";
import { emailButton, emailLayout, emailSmall, escapeHtml, sendEmail } from "@/lib/email";
import { ownerEmail } from "@/lib/notify";
import { normalizeTheme } from "@/lib/theme";

/**
 * Google reviews, asked once and only when the owner turned it on in the site's settings (with the review link).
 * The email goes out in the business's name and language. Everyone gets the same invitation: no "only if you were
 * happy" (Google does not allow picking who is asked), and a reply goes straight to the business.
 */
export const reviewsOn = (site: Site) => Boolean(site.settings?.reviewAsk && site.settings?.reviewUrl);

/** The invitation block (text + button), also used inside the "order completed" email. */
export function reviewInvite(site: Site, en: boolean) {
  const url = site.settings?.reviewUrl ?? "";
  return (
    `<p>${en ? "Your opinion matters. A short Google review helps others find us, and helps us get better. It only takes a minute." : "Η γνώμη σας μετράει. Μια σύντομη κριτική στο Google βοηθά κι άλλους να μας βρουν, κι εμάς να γινόμαστε καλύτεροι. Παίρνει μόνο ένα λεπτό."}</p>` +
    emailButton(url, en ? "Write a review" : "Γράψτε μια κριτική")
  );
}

/** The day after an appointment: "How was your visit?". Built without sending, for previews and tests. */
export function bookingReviewEmail(site: Site, name: string) {
  const theme = normalizeTheme(site.publishedTheme ?? site.theme);
  const en = theme.language === "en";
  const first = name.trim().split(/\s+/)[0];
  const title = en ? "Thank you for visiting us!" : "Ευχαριστούμε που μας επισκεφθήκατε!";
  const body =
    (first ? `<p>${en ? "Hello" : "Γεια σας"} ${escapeHtml(first)},</p>` : "") +
    reviewInvite(site, en) +
    emailSmall(en ? "For anything else, just reply to this email." : "Για οτιδήποτε άλλο, απαντήστε σε αυτό το email.");
  return {
    subject: `${en ? "How was your visit?" : "Πώς ήταν η επίσκεψή σας;"} · ${theme.siteName}`,
    html: emailLayout(title, body, theme.siteName, { lang: en ? "en" : "el", preheader: en ? "A minute of your time helps us a lot." : "Ένα λεπτό από τον χρόνο σας μάς βοηθά πολύ." }),
    fromName: theme.siteName,
  };
}

/** Runs with the daily booking job: yesterday's confirmed appointments of sites that ask for reviews. */
export async function askBookingReviews(site: Site, timezone: string) {
  if (!reviewsOn(site)) return 0;
  const yesterday = addDays(nowIn(timezone).date, -1);
  const due = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.siteId, site.id), eq(bookings.date, yesterday), eq(bookings.status, "confirmed"), isNotNull(bookings.email), isNull(bookings.reviewAskedAt)));
  if (!due.length) return 0;
  const owner = await ownerEmail(site);
  const done: string[] = [];
  for (const b of due) {
    const mail = bookingReviewEmail(site, b.name);
    const ok = await sendEmail({ to: b.email!, fromName: mail.fromName, replyTo: owner ?? undefined, subject: mail.subject, html: mail.html }).catch(() => false);
    if (ok) done.push(b.id);
  }
  if (done.length) await db.update(bookings).set({ reviewAskedAt: new Date() }).where(inArray(bookings.id, done));
  return done.length;
}

import "server-only";
import { and, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { addDays, nowIn } from "@/lib/booking";
import { bookings, db, orders, type Site } from "@/lib/db";
import { emailButton, emailLayout, emailSmall, escapeHtml, sendEmail } from "@/lib/email";
import { ownerEmail } from "@/lib/notify";
import { normalizeTheme } from "@/lib/theme";

/**
 * Google reviews, asked once and only when the owner turned it on in the site's settings (with the review link).
 * The email goes out in the business's name and language. Everyone gets the same invitation: no "only if you were
 * happy" (Google does not allow picking who is asked), and a reply goes straight to the business.
 * Each customer is asked once per business, ever (not once per visit or order), and the email says so: with the notice
 * on the booking and checkout forms, that keeps it within the existing-customer rule for emails (ePrivacy Art. 13(2)).
 */
export const reviewsOn = (site: Site) => Boolean(site.settings?.reviewAsk && site.settings?.reviewUrl);

/** The invitation block (text + button), also used inside the "order completed" email. */
export function reviewInvite(site: Site, en: boolean) {
  const url = site.settings?.reviewUrl ?? "";
  return (
    `<p>${en ? "Your opinion matters. A short Google review helps others find us, and helps us get better. It only takes a minute." : "Η γνώμη σας μετράει. Μια σύντομη κριτική στο Google βοηθά κι άλλους να μας βρουν, κι εμάς να γινόμαστε καλύτεροι. Παίρνει μόνο ένα λεπτό."}</p>` +
    emailButton(url, en ? "Write a review" : "Γράψτε μια κριτική") +
    emailSmall(en ? "We ask only this once and won't send you another email like it." : "Σας το ζητάμε μόνο αυτή τη φορά και δεν θα σας ξαναστείλουμε τέτοιο email.")
  );
}

/** Whether this customer (by email) was already asked for a review by this business, after a visit or an order. */
export async function alreadyAsked(siteId: string, email: string) {
  const e = email.trim().toLowerCase();
  const [b] = await db.select({ id: bookings.id }).from(bookings).where(and(eq(bookings.siteId, siteId), isNotNull(bookings.reviewAskedAt), sql`lower(${bookings.email}) = ${e}`)).limit(1);
  if (b) return true;
  const [o] = await db.select({ id: orders.id }).from(orders).where(and(eq(orders.siteId, siteId), isNotNull(orders.reviewAskedAt), sql`lower(${orders.customer}->>'email') = ${e}`)).limit(1);
  return Boolean(o);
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
  const skipped: string[] = [];
  const seen = new Set<string>();
  for (const b of due) {
    const key = b.email!.trim().toLowerCase();
    // Once per customer: not again for a second visit, nor twice for two appointments on the same day.
    if (seen.has(key) || (await alreadyAsked(site.id, key))) {
      skipped.push(b.id);
      continue;
    }
    seen.add(key);
    const mail = bookingReviewEmail(site, b.name);
    const ok = await sendEmail({ to: b.email!, fromName: mail.fromName, replyTo: owner ?? undefined, subject: mail.subject, html: mail.html }).catch(() => false);
    if (ok) done.push(b.id);
  }
  // Marked as handled, so they are not looked at again; only `done` were actually emailed.
  if (skipped.length) await db.update(bookings).set({ reviewAskedAt: new Date() }).where(inArray(bookings.id, skipped));
  if (done.length) await db.update(bookings).set({ reviewAskedAt: new Date() }).where(inArray(bookings.id, done));
  return done.length;
}

import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, between, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { bookings, db, formSubmissions, orders, sites, siteVisits, users, type Site } from "@/lib/db";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { planFor } from "@/lib/plans";
import { intlLocale, type T } from "@/lib/i18n";
import { userT } from "@/lib/i18n/owner";

const HOUR = 3_600_000;

/** Signed one-click link to stop tips and monthly reports, so nobody can unsubscribe someone else. */
export function optOutToken(userId: string) {
  return createHmac("sha256", process.env.CRON_SECRET ?? "syrvane").update(`optout:${userId}`).digest("base64url").slice(0, 32);
}
export function validOptOut(userId: string, token: string) {
  const a = Buffer.from(optOutToken(userId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
const optOutLink = (userId: string, t: T) =>
  `<p style="font-size:12px;color:#71717a">${t("Δεν θέλετε αυτά τα email;")} <a href="${env.appUrl}/api/email-optout?u=${encodeURIComponent(userId)}&t=${optOutToken(userId)}" style="color:#71717a">${t("Διακοπή")}</a></p>`;

const p = (text: string) => `<p>${text}</p>`;

/** Reminder 1 day and 3 days after creating a site that is still not online. In the owner's language. */
async function nudge(site: Site, which: "nudge1" | "nudge3", userId: string) {
  const to = await ownerEmail(site);
  if (!to) return false;
  const { t } = await userT(userId);
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const editor = `${env.appUrl}/editor/${site.id}`;
  const home = `${env.appUrl}/dashboard/sites/${site.id}`;
  const subject = which === "nudge1" ? t("Η σελίδα «{site}» είναι σχεδόν έτοιμη", { site: site.name }) : t("Χρειάζεστε βοήθεια με τη σελίδα σας;");
  const html =
    which === "nudge1"
      ? emailLayout(
          subject,
          p(t("Χθες ξεκινήσατε τη σελίδα {name}. Τρία μικρά βήματα και βγαίνει online:", { name })) +
            `<ol><li>${t("Αλλάξτε τις φωτογραφίες με δικές σας.")}</li><li>${t("Ελέγξτε τα κείμενα και τις τιμές.")}</li><li>${t("Πατήστε {publish}.", { publish: `<strong>${t("Δημοσίευση")}</strong>` })}</li></ol>` +
            p(t("Προτιμάτε να τη φτιάξουμε εμείς για εσάς; Απαντήστε απλώς σε αυτό το email.")) +
            emailButton(editor, t("Συνέχεια στη σελίδα μου")) +
            optOutLink(userId, t),
        )
      : emailLayout(
          subject,
          p(t("Η σελίδα {name} δεν είναι ακόμα online. Αν κάτι σας δυσκολεύει, πείτε μας: απαντάμε μέσα σε μία εργάσιμη.", { name })) +
            p(t("Θέλετε πρώτα μια δεύτερη γνώμη; Από την αρχική της σελίδας σας στείλτε έναν ιδιωτικό σύνδεσμο προεπισκόπησης σε συνεταίρο ή φίλο.")) +
            p(t("Όταν τη βγάλετε online, έχετε 14 μέρες να το ξανασκεφτείτε και να πάρετε πίσω όλα τα χρήματα.")) +
            emailButton(home, t("Άνοιγμα της σελίδας μου")) +
            optOutLink(userId, t),
        );
  return sendEmail({ to, subject, html, replyTo: env.supportEmail });
}

/** Last month in numbers, so owners see what the site brings them. Skipped when there is nothing to show. */
export async function monthStats(siteId: string, from: Date, to: Date) {
  const [fromDay, toDay] = [from.toISOString().slice(0, 10), new Date(to.getTime() - 1).toISOString().slice(0, 10)];
  const [[v], [m], [b], [o]] = await Promise.all([
    db.select({ n: sql<number>`coalesce(sum(${siteVisits.views}),0)::int` }).from(siteVisits).where(and(eq(siteVisits.siteId, siteId), between(siteVisits.day, fromDay, toDay))),
    db.select({ n: sql<number>`count(*)::int` }).from(formSubmissions).where(and(eq(formSubmissions.siteId, siteId), gte(formSubmissions.createdAt, from), lt(formSubmissions.createdAt, to))),
    db.select({ n: sql<number>`count(*)::int` }).from(bookings).where(and(eq(bookings.siteId, siteId), gte(bookings.createdAt, from), lt(bookings.createdAt, to))),
    db
      .select({ n: sql<number>`count(*)::int`, sum: sql<number>`coalesce(sum(${orders.total}),0)::int` })
      .from(orders)
      .where(and(eq(orders.siteId, siteId), gte(orders.createdAt, from), lt(orders.createdAt, to), inArray(orders.status, ["new", "paid", "shipped", "completed"]))),
  ]);
  return { views: v.n, messages: m.n, bookings: b.n, orders: o.n, sales: o.sum };
}

async function report(site: Site, monthKey: string, from: Date, to: Date, userId: string) {
  const s = await monthStats(site.id, from, to);
  if (!s.views && !s.messages && !s.bookings && !s.orders) return false;
  const to_ = await ownerEmail(site);
  if (!to_) return false;
  const { t, locale } = await userT(userId);
  const plan = planFor(site.plan);
  const month = new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric", timeZone: "UTC" }).format(from);
  const money = new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: "EUR" }).format(s.sales / 100);
  const rows = [
    [t("Επισκέψεις σελίδων"), String(s.views)],
    [t("Μηνύματα"), String(s.messages)],
    ...(plan.booking ? [[t("Κρατήσεις"), String(s.bookings)]] : []),
    ...(plan.shop ? [[t("Παραγγελίες"), `${s.orders} · ${money}`]] : []),
  ];
  const table = `<table style="width:100%;border-collapse:collapse;margin:8px 0 4px">${rows
    .map(([k, v]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e4e4e7;color:#52525b">${k}</td><td style="padding:10px 0;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:700;font-size:18px">${escapeHtml(v)}</td></tr>`)
    .join("")}</table>`;
  const title = t("Η σελίδα «{site}» τον {month}", { site: site.name, month });
  const ok = await sendEmail({
    to: to_,
    subject: title,
    html: emailLayout(
      title,
      p(t("Αυτά σας έφερε η σελίδα σας τον προηγούμενο μήνα:")) +
        table +
        p(t("Συμβουλή: μοιραστείτε τη σελίδα στο Instagram ή στο Facebook και ζητήστε από ικανοποιημένους πελάτες μια κριτική στο Google. Και τα δύο φέρνουν περισσότερες επισκέψεις.")) +
        emailButton(`${env.appUrl}/dashboard/sites/${site.id}`, t("Άνοιγμα του πίνακά μου")) +
        optOutLink(userId, t),
    ),
    replyTo: env.supportEmail,
  });
  return ok ? monthKey : false;
}

/** Runs once a day: reminders for unfinished sites and, from the 1st of the month, last month's report. */
export async function runGrowthEmails(now = new Date()) {
  const all = await db
    .select({ site: sites, optOut: users.emailOptOut })
    .from(sites)
    .innerJoin(users, eq(users.id, sites.userId))
    .where(inArray(sites.status, ["draft", "live"]));
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const prevStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const prevKey = prevStart.toISOString().slice(0, 7);
  const sent = { nudge1: 0, nudge3: 0, report: 0 };
  for (const { site, optOut } of all) {
    if (optOut) continue;
    const log = site.emailLog ?? {};
    const age = now.getTime() - site.createdAt.getTime();
    try {
      if (site.status === "draft") {
        // Only for sites made in the last two weeks: older drafts are left alone.
        if (age > 14 * 24 * HOUR) continue;
        if (!log.nudge1 && age >= 24 * HOUR) {
          if (await nudge(site, "nudge1", site.userId)) {
            await db.update(sites).set({ emailLog: { ...log, nudge1: now.toISOString() } }).where(eq(sites.id, site.id));
            sent.nudge1++;
          }
        } else if (log.nudge1 && !log.nudge3 && age >= 72 * HOUR) {
          if (await nudge(site, "nudge3", site.userId)) {
            await db.update(sites).set({ emailLog: { ...log, nudge3: now.toISOString() } }).where(eq(sites.id, site.id));
            sent.nudge3++;
          }
        }
      } else if (log.report !== prevKey && site.createdAt < monthStart) {
        const done = await report(site, prevKey, prevStart, monthStart, site.userId);
        // Remember the month even when there was nothing to report, so we check once per month.
        await db.update(sites).set({ emailLog: { ...log, report: prevKey } }).where(eq(sites.id, site.id));
        if (done) sent.report++;
      }
    } catch (e) {
      console.error("growth email failed", site.id, e);
    }
  }
  return sent;
}

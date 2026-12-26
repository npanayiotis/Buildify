import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, between, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { bookings, db, formSubmissions, orders, sites, siteVisits, users, type Site } from "@/lib/db";
import { emailButton, emailLayout, emailSmall, emailSteps, escapeHtml, sendEmail } from "@/lib/email";
import { helpPs, partnerOffer, setupOffer, yearlyOffer } from "@/lib/email-blocks";
import { hasActiveSubscription, TRIAL_DAYS } from "@/lib/publish";
import { env } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { planFor } from "@/lib/plans";
import { intlLocale, type Locale, type T } from "@/lib/i18n";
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
  emailSmall(`${t("Δεν θέλετε αυτά τα email;")} <a href="${env.appUrl}/api/email-optout?u=${encodeURIComponent(userId)}&t=${optOutToken(userId)}" style="color:#71717a">${t("Διακοπή")}</a>`);

const p = (text: string) => `<p>${text}</p>`;

/**
 * Reminder 1 day and 3 days after creating a site that is still not online, built without sending (for previews and
 * tests). Both offer the "we set it up for you" package; the first also reminds of the free week if it is unused.
 */
export function nudgeEmail(site: Site, which: "nudge1" | "nudge3", o: { t: T; locale: Locale; userId: string; trialAvailable: boolean }) {
  const { t } = o;
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const editor = `${env.appUrl}/editor/${site.id}`;
  const home = `${env.appUrl}/dashboard/sites/${site.id}`;
  const subject = which === "nudge1" ? t("Η σελίδα «{site}» είναι σχεδόν έτοιμη", { site: site.name }) : t("Χρειάζεστε βοήθεια με τη σελίδα σας;");
  const li = (x: string) => `<li style="margin:0 0 6px">${x}</li>`;
  const body =
    which === "nudge1"
      ? p(t("Χθες ξεκινήσατε τη σελίδα {name}. Τρία μικρά βήματα και βγαίνει online:", { name })) +
        `<ol style="margin:0 0 16px;padding-left:22px">${li(t("Αλλάξτε τις φωτογραφίες με δικές σας."))}${li(t("Ελέγξτε τα κείμενα και τις τιμές."))}${li(t("Πατήστε {publish}.", { publish: `<strong>${t("Δημοσίευση")}</strong>` }))}</ol>` +
        (o.trialAvailable ? p(t("Όταν είναι έτοιμη, βγάλτε τη online δωρεάν για 7 μέρες, χωρίς κάρτα.")) : "") +
        emailButton(editor, t("Συνέχεια στη σελίδα μου")) +
        setupOffer(t) +
        optOutLink(o.userId, t)
      : p(t("Η σελίδα {name} δεν είναι ακόμα online. Αν κάτι σας δυσκολεύει, πείτε μας: απαντάμε μέσα σε μία εργάσιμη.", { name })) +
        p(t("Θέλετε πρώτα μια δεύτερη γνώμη; Από την αρχική της σελίδας σας στείλτε έναν ιδιωτικό σύνδεσμο προεπισκόπησης σε συνεταίρο ή φίλο.")) +
        p(t("Όταν τη βγάλετε online, έχετε 14 μέρες να το ξανασκεφτείτε και να πάρετε πίσω όλα τα χρήματα.")) +
        emailButton(home, t("Άνοιγμα της σελίδας μου")) +
        setupOffer(t) +
        optOutLink(o.userId, t);
  const preheader =
    which === "nudge1"
      ? t("Τρία μικρά βήματα και η σελίδα σας βγαίνει online.")
      : t("Σας βοηθάμε να τη βγάλετε online: απαντήστε σε αυτό το email ή αφήστε μας να τη στήσουμε για εσάς.");
  return { subject, html: emailLayout(subject, body, "Syrvane", { preheader, lang: o.locale }) };
}

async function nudge(site: Site, which: "nudge1" | "nudge3", userId: string, trialAvailable: boolean) {
  const to = await ownerEmail(site);
  if (!to) return false;
  const { t, locale } = await userT(userId);
  const { subject, html } = nudgeEmail(site, which, { t, locale, userId, trialAvailable });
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

/**
 * The free week's 2nd day: the site is online, now people need to see it. Four small things that bring the first
 * visitors (a WhatsApp share link ready to send, Instagram/Facebook, Google, the QR code), so the owner sees results
 * before the week ends. Built without sending, for previews and tests.
 */
export function tipsEmail(site: Site, o: { t: T; locale: Locale; userId: string }) {
  const { t } = o;
  const url = site.liveUrl ?? `${env.appUrl}/s/${site.slug}`;
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const subject = t("4 τρόποι να φέρετε τους πρώτους πελάτες στη σελίδα «{site}»", { site: site.name });
  const share = `https://wa.me/?text=${encodeURIComponent(t("Δείτε τη νέα μας ιστοσελίδα: {url}", { url }))}`;
  const body =
    p(t("Η σελίδα {name} είναι online. Όσο περισσότεροι τη δουν αυτή την εβδομάδα, τόσο πιο γρήγορα έρχονται μηνύματα και κρατήσεις. Τέσσερις κινήσεις που παίρνουν λίγα λεπτά:", { name })) +
    emailSteps([
      { title: t("Στείλτε τη στο WhatsApp και στο Viber"), text: escapeHtml(t("Σε πελάτες, φίλους και στις ομάδες της γειτονιάς σας. Το μήνυμα είναι έτοιμο, απλώς διαλέξτε σε ποιους.")), link: { href: share, label: t("Μοιραστείτε στο WhatsApp") } },
      { title: t("Βάλτε τη στο Instagram και στο Facebook"), text: escapeHtml(t("Στο bio του Instagram και στο κουμπί της σελίδας σας στο Facebook. Εκεί σας ψάχνουν πρώτα οι πελάτες.")) },
      { title: t("Συνδέστε τη με το Google"), text: escapeHtml(t("Βάλτε το link στο προφίλ της επιχείρησής σας στο Google Maps, για να σας βρίσκουν όσοι ψάχνουν κοντά τους.")), link: { href: `${env.appUrl}/help/google`, label: t("Δείτε πώς") } },
      { title: t("Τυπώστε το QR code"), text: escapeHtml(t("Στη βιτρίνα, στο ταμείο, στα τραπέζια ή στις κάρτες σας: με το κινητό ανοίγει αμέσως τη σελίδα σας.")), link: { href: `${env.appUrl}/dashboard/sites/${site.id}#qr`, label: t("Κατεβάστε το QR code") } },
    ]) +
    p(t("Σε λίγες μέρες δείτε στον πίνακά σας πόσοι μπήκαν στη σελίδα σας.")) +
    emailButton(`${env.appUrl}/dashboard/sites/${site.id}`, t("Άνοιγμα του πίνακά μου")) +
    helpPs(t) +
    optOutLink(o.userId, t);
  return { subject, html: emailLayout(subject, body, "Syrvane", { preheader: t("Η σελίδα σας είναι online. Μοιραστείτε τη σήμερα: χρειάζονται δύο λεπτά."), lang: o.locale }) };
}

async function tips(site: Site, userId: string) {
  const to = await ownerEmail(site);
  if (!to) return false;
  const { t, locale } = await userT(userId);
  const { subject, html } = tipsEmail(site, { t, locale, userId });
  return sendEmail({ to, subject, html, replyTo: env.supportEmail });
}

type MonthStats = Awaited<ReturnType<typeof monthStats>>;

/** "Νοέμβριο 2026" after «τον» (Greek needs the accusative: Intl gives "Νοέμβριος"), "November 2026", "ноябрь 2026 г.". */
function monthName(d: Date, locale: Locale) {
  const text = new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric", timeZone: "UTC" }).format(d);
  return locale === "el" ? text.replace(/ος(?= )/, "ο") : text;
}

/**
 * Last month's report, built without sending. Below the numbers, one offer: yearly billing for owners who pay
 * monthly, otherwise the partner programme.
 */
export function reportEmail(site: Site, s: MonthStats, from: Date, o: { t: T; locale: Locale; userId: string }) {
  const { t, locale } = o;
  const plan = planFor(site.plan);
  const month = monthName(from, locale);
  const money = new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: "EUR" }).format(s.sales / 100);
  const rows = [
    [t("Επισκέψεις σελίδων"), String(s.views)],
    [t("Μηνύματα"), String(s.messages)],
    ...(plan.booking ? [[t("Κρατήσεις"), String(s.bookings)]] : []),
    ...(plan.shop ? [[t("Παραγγελίες"), `${s.orders} · ${money}`]] : []),
  ];
  const table = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 4px;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:12px 0;border-bottom:1px solid #e4e4e7;color:#52525b">${k}</td><td style="padding:12px 0;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:800;font-size:20px">${escapeHtml(v)}</td></tr>`)
    .join("")}</table>`;
  const title = t("Η σελίδα «{site}» τον {month}", { site: site.name, month });
  const offer =
    hasActiveSubscription(site) && site.billingInterval !== "year"
      ? yearlyOffer(t, `${env.appUrl}/dashboard/sites/${site.id}/settings#plan`)
      : partnerOffer(t);
  const body =
    p(t("Αυτά σας έφερε η σελίδα σας τον προηγούμενο μήνα:")) +
    table +
    p(t("Συμβουλή: μοιραστείτε τη σελίδα στο Instagram ή στο Facebook και ζητήστε από ικανοποιημένους πελάτες μια κριτική στο Google. Και τα δύο φέρνουν περισσότερες επισκέψεις.")) +
    emailButton(`${env.appUrl}/dashboard/sites/${site.id}`, t("Άνοιγμα του πίνακά μου")) +
    offer +
    optOutLink(o.userId, t);
  return { subject: title, html: emailLayout(title, body, "Syrvane", { preheader: t("Επισκέψεις, μηνύματα και κρατήσεις του μήνα, με μια ματιά."), lang: locale }) };
}

async function report(site: Site, monthKey: string, from: Date, to: Date, userId: string) {
  const s = await monthStats(site.id, from, to);
  if (!s.views && !s.messages && !s.bookings && !s.orders) return false;
  const to_ = await ownerEmail(site);
  if (!to_) return false;
  const { t, locale } = await userT(userId);
  const { subject, html } = reportEmail(site, s, from, { t, locale, userId });
  const ok = await sendEmail({ to: to_, subject, html, replyTo: env.supportEmail });
  return ok ? monthKey : false;
}

/** Runs once a day: reminders for unfinished sites and, from the 1st of the month, last month's report. */
export async function runGrowthEmails(now = new Date()) {
  const all = await db
    .select({ site: sites, optOut: users.emailOptOut, trialUsedAt: users.trialUsedAt })
    .from(sites)
    .innerJoin(users, eq(users.id, sites.userId))
    .where(inArray(sites.status, ["draft", "live"]));
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const prevStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const prevKey = prevStart.toISOString().slice(0, 7);
  const sent = { nudge1: 0, nudge3: 0, tips: 0, report: 0 };
  for (const { site, optOut, trialUsedAt } of all) {
    if (optOut) continue;
    const log = site.emailLog ?? {};
    const age = now.getTime() - site.createdAt.getTime();
    try {
      if (site.status === "draft") {
        // Only for sites made in the last two weeks: older drafts are left alone.
        if (age > 14 * 24 * HOUR) continue;
        if (!log.nudge1 && age >= 24 * HOUR) {
          if (await nudge(site, "nudge1", site.userId, !trialUsedAt)) {
            await db.update(sites).set({ emailLog: { ...log, nudge1: now.toISOString() } }).where(eq(sites.id, site.id));
            sent.nudge1++;
          }
        } else if (log.nudge1 && !log.nudge3 && age >= 72 * HOUR) {
          if (await nudge(site, "nudge3", site.userId, !trialUsedAt)) {
            await db.update(sites).set({ emailLog: { ...log, nudge3: now.toISOString() } }).where(eq(sites.id, site.id));
            sent.nudge3++;
          }
        }
      } else if (site.trialEndsAt && !log.tips && !hasActiveSubscription(site)) {
        // The free week's 2nd day (from 24 hours after it started until 2 days before it ends).
        const start = site.trialEndsAt.getTime() - TRIAL_DAYS * 24 * HOUR;
        if (now.getTime() - start >= 24 * HOUR && now.getTime() < site.trialEndsAt.getTime() - 48 * HOUR && (await tips(site, site.userId))) {
          await db.update(sites).set({ emailLog: { ...log, tips: now.toISOString() } }).where(eq(sites.id, site.id));
          sent.tips++;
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

import "server-only";
import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { db, sites, type Site } from "@/lib/db";
import { emailButton, emailEnabled, emailHeading, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { helpPs, plansBlock, recommendPlan, setupOffer, trustLine } from "@/lib/email-blocks";
import { env, vercelEnabled } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { hasActiveSubscription, suspendSite, TRIAL_KEEP_DAYS } from "@/lib/publish";
import { intlLocale, type Locale, type T } from "@/lib/i18n";
import { userT } from "@/lib/i18n/owner";
import * as vercel from "@/lib/vercel";
import { deleteUploads, safeUploadsOnlyIn } from "@/lib/site-uploads";

const DAY = 86_400_000;
const p = (s: string) => `<p>${s}</p>`;

export type TrialEmailKind = "reminder" | "ended" | "deleteWarn";

/**
 * The three free-week emails, built without sending so they can be previewed and tested.
 * Each one shows the plans (the one that fits the business marked), the yearly gift and, while there is still time to
 * finish the site, the "we set it up for you" offer. Deadlines and guarantees are the real ones.
 */
export function trialEmail(site: Site, kind: TrialEmailKind, deleteOn: Date, t: T, locale: Locale) {
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const day = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long" }).format(kind === "reminder" ? site.trialEndsAt! : deleteOn);
  const strongDay = `<strong>${day}</strong>`;
  const plansUrl = `${env.appUrl}/dashboard/sites/${site.id}/settings#plan`;
  const plans = plansBlock(t, plansUrl, recommendPlan(site));
  const view = site.liveUrl ? `<p style="margin:0">${`<a href="${escapeHtml(site.liveUrl)}" style="color:#6d28d9;font-weight:600">${escapeHtml(t("Δείτε τη σελίδα σας όπως τη βλέπουν οι πελάτες σας"))} &rarr;</a>`}</p>` : "";
  const copy = {
    reminder: {
      subject: t("Η σελίδα «{site}» μένει online μέχρι {day}", { site: site.name, day }),
      preheader: t("Διαλέξτε πακέτο και η σελίδα σας μένει online χωρίς διακοπή. Δείτε ποιο ταιριάζει σε εσάς."),
      body:
        p(t("Η σελίδα {name} είναι online δωρεάν μέχρι {day}. Αν διαλέξετε πακέτο πριν από τότε, μένει online χωρίς καμία διακοπή: οι επισκέπτες σας δεν θα καταλάβουν τίποτα.", { name, day: strongDay })) +
        view +
        emailHeading(t("Ποιο πακέτο σας ταιριάζει")) +
        plans +
        emailButton(plansUrl, t("Κρατήστε τη σελίδα online")) +
        trustLine(t) +
        setupOffer(t) +
        helpPs(t),
    },
    ended: {
      subject: t("Η σελίδα «{site}» είναι πλέον offline", { site: site.name }),
      preheader: t("Ό,τι φτιάξατε κρατιέται. Διαλέξτε πακέτο και ξαναβγαίνει online αμέσως."),
      body:
        p(t("Η δωρεάν εβδομάδα τελείωσε, οπότε η σελίδα {name} είναι offline. Ό,τι φτιάξατε κρατιέται: διαλέξτε πακέτο και ξαναβγαίνει online αμέσως.", { name })) +
        p(t("Αν δεν διαλέξετε πακέτο, η σελίδα θα διαγραφεί στις {day}.", { day })) +
        emailHeading(t("Ποιο πακέτο σας ταιριάζει")) +
        plans +
        emailButton(plansUrl, t("Βγάλτε τη ξανά online")) +
        trustLine(t) +
        setupOffer(t) +
        helpPs(t),
    },
    deleteWarn: {
      subject: t("Η σελίδα «{site}» θα διαγραφεί στις {day}", { site: site.name, day }),
      preheader: t("Τελευταία ευκαιρία να την κρατήσετε: διαλέξτε πακέτο και ξαναβγαίνει online αμέσως."),
      body:
        p(t("Η σελίδα {name} είναι offline από τότε που τελείωσε η δωρεάν εβδομάδα. Στις {day} θα διαγραφεί οριστικά, μαζί με τις σελίδες, τις φωτογραφίες και τα μηνύματά της.", { name, day: strongDay })) +
        p(t("Για να την κρατήσετε, διαλέξτε πακέτο πριν από τότε.")) +
        plans +
        emailButton(plansUrl, t("Κρατήστε τη σελίδα")) +
        trustLine(t) +
        helpPs(t),
    },
  }[kind];
  return { subject: copy.subject, html: emailLayout(copy.subject, copy.body, "Syrvane", { preheader: copy.preheader, lang: locale }) };
}

async function mail(site: Site, kind: TrialEmailKind, deleteOn: Date) {
  const to = await ownerEmail(site);
  if (!to) return false;
  // In the owner's language (from their account), not the site's.
  const { t, locale } = await userT(site.userId);
  const { subject, html } = trialEmail(site, kind, deleteOn, t, locale);
  return sendEmail({ to, subject, html, replyTo: env.supportEmail });
}

/**
 * Runs once a day. For sites on the free week without a subscription:
 * 2 days before the end a reminder; at the end the site goes offline (and an email says so);
 * {TRIAL_KEEP_DAYS} days later it is deleted, but only after a warning email went out 3 days before.
 */
export async function runTrials(now = new Date()) {
  const list = await db.select().from(sites).where(and(isNotNull(sites.trialEndsAt), isNull(sites.stripeSubscriptionId)));
  const done = { reminded: 0, offline: 0, warned: 0, deleted: 0 };
  const email = emailEnabled();
  for (const site of list) {
    if (hasActiveSubscription(site)) continue;
    const ends = site.trialEndsAt!;
    const deleteOn = new Date(ends.getTime() + TRIAL_KEEP_DAYS * DAY);
    const log = site.emailLog ?? {};
    const save = (patch: Partial<NonNullable<Site["emailLog"]>>) => db.update(sites).set({ emailLog: { ...log, ...patch } }).where(eq(sites.id, site.id));
    try {
      if (now < ends) {
        if (email && !log.trialReminder && now.getTime() >= ends.getTime() - 2 * DAY && (await mail(site, "reminder", deleteOn))) {
          await save({ trialReminder: now.toISOString() });
          done.reminded++;
        }
        continue;
      }
      if (site.status === "live" || site.status === "failed") {
        await suspendSite(site.id);
        const sent = email ? await mail(site, "ended", deleteOn).catch(() => false) : false;
        await save({ trialEnded: sent ? now.toISOString() : "offline" });
        done.offline++;
        continue;
      }
      if (email && !log.trialDeleteWarn && now.getTime() >= deleteOn.getTime() - 3 * DAY) {
        if (await mail(site, "deleteWarn", deleteOn)) {
          await save({ trialDeleteWarn: now.toISOString() });
          done.warned++;
        }
        continue;
      }
      // Never delete without having warned the owner at least 3 days earlier.
      const warnedAt = log.trialDeleteWarn ? new Date(log.trialDeleteWarn) : null;
      if (warnedAt && now >= deleteOn && now.getTime() - warnedAt.getTime() >= 3 * DAY) {
        if (vercelEnabled() && site.vercelProjectId) await vercel.deleteProject(site.vercelProjectId).catch((e) => console.error("delete trial project failed", e));
        const uploads = await safeUploadsOnlyIn(site.id);
        await db.delete(sites).where(eq(sites.id, site.id));
        await deleteUploads(uploads);
        done.deleted++;
      }
    } catch (e) {
      console.error("trial step failed", site.id, e);
    }
  }
  return done;
}

import "server-only";
import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { db, sites, type Site } from "@/lib/db";
import { emailButton, emailEnabled, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env, vercelEnabled } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { hasActiveSubscription, suspendSite, TRIAL_KEEP_DAYS } from "@/lib/publish";
import { intlLocale } from "@/lib/i18n";
import { userT } from "@/lib/i18n/owner";
import * as vercel from "@/lib/vercel";
import { deleteUploads, safeUploadsOnlyIn } from "@/lib/site-uploads";

const DAY = 86_400_000;
const p = (s: string) => `<p>${s}</p>`;

async function mail(site: Site, kind: "reminder" | "ended" | "deleteWarn", deleteOn: Date) {
  const to = await ownerEmail(site);
  if (!to) return false;
  // In the owner's language (from their account), not the site's.
  const { t, locale } = await userT(site.userId);
  const name = `<strong>${escapeHtml(site.name)}</strong>`;
  const day = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long" }).format(kind === "reminder" ? site.trialEndsAt! : deleteOn);
  const strongDay = `<strong>${day}</strong>`;
  const plans = `${env.appUrl}/dashboard/sites/${site.id}/settings#plan`;
  const copy = {
    reminder: {
      s: t("Η δωρεάν εβδομάδα για τη σελίδα «{site}» λήγει στις {day}", { site: site.name, day }),
      b: p(t("Η σελίδα {name} είναι online δωρεάν μέχρι {day}. Διαλέξτε πακέτο για να μείνει online: για τους επισκέπτες σας δεν αλλάζει τίποτα.", { name, day: strongDay })),
    },
    ended: {
      s: t("Η σελίδα «{site}» είναι πλέον offline", { site: site.name }),
      b:
        p(t("Η δωρεάν εβδομάδα τελείωσε, οπότε η σελίδα {name} είναι offline. Ό,τι φτιάξατε κρατιέται: διαλέξτε πακέτο και ξαναβγαίνει online αμέσως.", { name })) +
        p(t("Αν δεν διαλέξετε πακέτο, η σελίδα θα διαγραφεί στις {day}.", { day })),
    },
    deleteWarn: {
      s: t("Η σελίδα «{site}» θα διαγραφεί στις {day}", { site: site.name, day }),
      b:
        p(t("Η σελίδα {name} είναι offline από τότε που τελείωσε η δωρεάν εβδομάδα. Στις {day} θα διαγραφεί οριστικά, μαζί με τις σελίδες, τις φωτογραφίες και τα μηνύματά της.", { name, day: strongDay })) +
        p(t("Για να την κρατήσετε, διαλέξτε πακέτο πριν από τότε.")),
    },
  }[kind];
  return sendEmail({ to, subject: copy.s, html: emailLayout(copy.s, copy.b + emailButton(plans, t("Διαλέξτε πακέτο"))), replyTo: env.supportEmail });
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

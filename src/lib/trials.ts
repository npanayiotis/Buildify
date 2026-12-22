import "server-only";
import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { db, sites, type Site } from "@/lib/db";
import { emailButton, emailEnabled, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { env, vercelEnabled } from "@/lib/env";
import { ownerEmail } from "@/lib/notify";
import { hasActiveSubscription, suspendSite, TRIAL_KEEP_DAYS } from "@/lib/publish";
import { normalizeTheme } from "@/lib/theme";
import * as vercel from "@/lib/vercel";

const DAY = 86_400_000;
const p = (s: string) => `<p>${s}</p>`;

async function mail(site: Site, kind: "reminder" | "ended" | "deleteWarn", deleteOn: Date) {
  const to = await ownerEmail(site);
  if (!to) return false;
  const en = normalizeTheme(site.theme).language === "en";
  const name = escapeHtml(site.name);
  const day = new Intl.DateTimeFormat(en ? "en-GB" : "el-GR", { day: "numeric", month: "long" }).format(kind === "reminder" ? site.trialEndsAt! : deleteOn);
  const plans = `${env.appUrl}/dashboard/sites/${site.id}/settings#plan`;
  const copy = {
    reminder: en
      ? { s: `Your free week for ${site.name} ends on ${day}`, b: p(`<strong>${name}</strong> is online for free until <strong>${day}</strong>. Choose a plan to keep it online: nothing changes for your visitors.`) }
      : { s: `Η δωρεάν εβδομάδα για τη σελίδα «${site.name}» λήγει στις ${day}`, b: p(`Η σελίδα <strong>${name}</strong> είναι online δωρεάν μέχρι <strong>${day}</strong>. Διαλέξτε πακέτο για να μείνει online: για τους επισκέπτες σας δεν αλλάζει τίποτα.`) },
    ended: en
      ? { s: `${site.name} is now offline`, b: p(`Your free week has ended, so <strong>${name}</strong> is offline. Everything you made is kept: choose a plan and it's back online at once.`) + p(`If no plan is chosen, the site will be deleted on ${day}.`) }
      : { s: `Η σελίδα «${site.name}» είναι πλέον offline`, b: p(`Η δωρεάν εβδομάδα τελείωσε, οπότε η σελίδα <strong>${name}</strong> είναι offline. Ό,τι φτιάξατε κρατιέται: διαλέξτε πακέτο και ξαναβγαίνει online αμέσως.`) + p(`Αν δεν διαλέξετε πακέτο, η σελίδα θα διαγραφεί στις ${day}.`) },
    deleteWarn: en
      ? { s: `${site.name} will be deleted on ${day}`, b: p(`<strong>${name}</strong> has been offline since your free week ended. On <strong>${day}</strong> it will be deleted for good, with its pages, photos and messages.`) + p("To keep it, choose a plan before then.") }
      : { s: `Η σελίδα «${site.name}» θα διαγραφεί στις ${day}`, b: p(`Η σελίδα <strong>${name}</strong> είναι offline από τότε που τελείωσε η δωρεάν εβδομάδα. Στις <strong>${day}</strong> θα διαγραφεί οριστικά, μαζί με τις σελίδες, τις φωτογραφίες και τα μηνύματά της.`) + p("Για να την κρατήσετε, διαλέξτε πακέτο πριν από τότε.") },
  }[kind];
  return sendEmail({ to, subject: copy.s, html: emailLayout(copy.s, copy.b + emailButton(plans, en ? "Choose a plan" : "Διαλέξτε πακέτο")), replyTo: env.supportEmail });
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
        await db.delete(sites).where(eq(sites.id, site.id));
        done.deleted++;
      }
    } catch (e) {
      console.error("trial step failed", site.id, e);
    }
  }
  return done;
}

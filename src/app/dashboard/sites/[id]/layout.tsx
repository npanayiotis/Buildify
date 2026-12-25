import { intlLocale } from "@/lib/i18n";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Eye, Pencil } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { Badge, ButtonLink } from "@/components/ui";
import { canPublish, hasActiveSubscription, inTrial, TRIAL_KEEP_DAYS, trialNeedsVerifiedEmail } from "@/lib/publish";
import { db, users } from "@/lib/db";
import { eq } from "drizzle-orm";
import { PublishButton, TrialButton } from "./client";
import { requireUser } from "@/lib/auth";
import { getLocale, getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { can, getOwnedSite, getSiteRole, listPages } from "@/lib/sites";
import { siteActivity } from "@/lib/activity";
import { SubscriptionBanner } from "@/components/subscription-banner";
import { subscriptionNotice } from "@/lib/subscription-notices";
import { SiteTabs } from "./tabs";

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getT();
  const user = await requireUser(`/dashboard/sites/${id}`);
  const site = await getOwnedSite(user.id, id, "operate");
  const role = (await getSiteRole(user.id, id))!.role;
  const plan = planFor(site.plan);
  const activity = (await siteActivity([site.id]))[site.id];
  const canManage = can(role, "manage");
  const pageList = canManage ? await listPages(site.id) : [];
  const unpublished =
    site.lastPublishedAt != null &&
    (JSON.stringify(site.theme) !== JSON.stringify(site.publishedTheme) || pageList.some((p) => JSON.stringify(p.draft) !== JSON.stringify(p.published)));
  const live = site.status === "live" && site.liveUrl;
  // Free week: offered once per account to the owner of a site that has never been paid for.
  const account = role === "owner" ? await db.query.users.findFirst({ where: eq(users.id, user.id), columns: { trialUsedAt: true } }) : null;
  const trialAvailable = role === "owner" && !account?.trialUsedAt && !hasActiveSubscription(site) && !site.trialEndsAt;
  const trialOn = inTrial(site);
  const trialOver = Boolean(site.trialEndsAt) && !trialOn && !hasActiveSubscription(site) && !site.stripeSubscriptionId;
  const day = new Intl.DateTimeFormat(intlLocale(await getLocale()), { day: "numeric", month: "long" });
  const deleteOn = site.trialEndsAt ? new Date(site.trialEndsAt.getTime() + TRIAL_KEEP_DAYS * 86_400_000) : null;
  return (
    <div className="space-y-6">
      <Link href="/dashboard/sites" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-ink hover:text-navy">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {t("Οι επιχειρήσεις μου")}
      </Link>
      <SubscriptionBanner notice={subscriptionNotice(site)} siteId={site.id} isOwner={role === "owner"} />
      {trialOn && canManage ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-blue-500/10 p-4 text-sm text-blue-100 ring-1 ring-blue-400/30 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong>{t("Δωρεάν εβδομάδα.")}</strong> {t("Η σελίδα σας είναι online μέχρι τις {date}. Διαλέξτε πακέτο για να μείνει online: για τους επισκέπτες δεν αλλάζει τίποτα.", { date: day.format(site.trialEndsAt!) })}
          </p>
          <ButtonLink href={`/dashboard/sites/${site.id}/settings#plan`}>{t("Διαλέξτε πακέτο")}</ButtonLink>
        </div>
      ) : trialOver && canManage ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-amber-400/10 p-4 text-sm text-amber-100 ring-1 ring-amber-400/30 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong>{t("Η δωρεάν εβδομάδα τελείωσε.")}</strong> {t("Η σελίδα είναι offline, αλλά ό,τι φτιάξατε κρατιέται. Διαλέξτε πακέτο και ξαναβγαίνει online αμέσως. Αλλιώς διαγράφεται στις {date}.", { date: day.format(deleteOn!) })}
          </p>
          <ButtonLink href={`/dashboard/sites/${site.id}/settings#plan`}>{t("Διαλέξτε πακέτο")}</ButtonLink>
        </div>
      ) : null}

      {/* The site's control bar: same on every section. */}
      <div className="mn-glass flex flex-col gap-4 rounded-2xl p-5 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate font-display text-2xl font-bold tracking-[-0.04em] sm:text-3xl">{site.name}</h1>
            <SiteStatusBadge status={site.status} />
            <Badge color="blue">{t(plan.name)}</Badge>
          </div>
          {live ? (
            <a href={site.liveUrl!} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-violet-deep hover:underline">
              {site.liveUrl!.replace(/^https?:\/\//, "")} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              <span className="sr-only">{t("(ανοίγει σε νέα καρτέλα)")}</span>
            </a>
          ) : (
            <p className="mt-1 text-sm text-slate-ink">{t("Η ιστοσελίδα δεν είναι ακόμα online.")}</p>
          )}
          {unpublished ? <p className="mt-1 text-sm font-medium text-amber-300">{t("Υπάρχουν αλλαγές που δεν έχουν δημοσιευτεί.")}</p> : null}
        </div>
        {canManage ? (
          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink href={live ? site.liveUrl! : `/preview/${site.id}`} target="_blank" variant="secondary">
              <Eye className="h-4 w-4" aria-hidden /> {live ? t("Δείτε την ιστοσελίδα") : t("Προεπισκόπηση")}
            </ButtonLink>
            <ButtonLink href={`/editor/${site.id}`} variant={unpublished || !site.lastPublishedAt ? "secondary" : "primary"}>
              <Pencil className="h-4 w-4" aria-hidden /> {t("Επεξεργασία ιστοσελίδας")}
            </ButtonLink>
            {canPublish(site) && (unpublished || !site.lastPublishedAt || site.status === "failed") ? (
              <PublishButton siteId={site.id} label={site.lastPublishedAt ? t("Δημοσίευση αλλαγών") : t("Δημοσίευση")} />
            ) : !canPublish(site) ? (
              trialAvailable ? (
                <TrialButton siteId={site.id} needsEmail={trialNeedsVerifiedEmail() && !user.emailVerifiedAt} />
              ) : (
                <ButtonLink href={`/dashboard/sites/${site.id}/settings#plan`}>{t("Βγείτε online")}</ButtonLink>
              )
            ) : null}
          </div>
        ) : (
          <Badge color="gray">{role === "staff" ? t("Προσωπικό") : t("Διαχειριστής")}</Badge>
        )}
      </div>
      {site.status === "failed" && site.lastDeployError && canManage ? (
        <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-sm text-red-200 ring-1 ring-red-400/30">
          {t("Σφάλμα:")} {site.lastDeployError}
        </p>
      ) : null}

      <SiteTabs siteId={site.id} locks={{ booking: !plan.booking, shop: !plan.shop }} counts={activity} canManage={canManage} />
      {children}
    </div>
  );
}

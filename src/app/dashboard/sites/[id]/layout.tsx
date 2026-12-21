import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { can, getOwnedSite, getSiteRole } from "@/lib/sites";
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
  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> {t("Οι σελίδες μου")}
      </Link>
      <SubscriptionBanner notice={subscriptionNotice(site)} siteId={site.id} isOwner={role === "owner"} />
      <SiteTabs siteId={site.id} locks={{ booking: !plan.booking, shop: !plan.shop }} counts={activity} canManage={can(role, "manage")} />
      {children}
    </div>
  );
}

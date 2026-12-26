import { recordPrices } from "@/lib/price-log";
import { emailEnabled } from "@/lib/email";
import { runGrowthEmails } from "@/lib/growth-emails";
import { runTrials } from "@/lib/trials";
import { purgeArchivedAccounts } from "@/lib/account";
import { isNotNull } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { republishIfLive } from "@/lib/publish";
import { saleChangesToday } from "@/lib/sales";
import { releaseStaleDomains } from "@/lib/domain-claim";

/** Shops whose sale starts today or ended yesterday get their published pages refreshed with the new prices. */
async function refreshSalePrices() {
  const rows = await db.select({ id: sites.id, shop: sites.shop }).from(sites).where(isNotNull(sites.shop));
  let n = 0;
  for (const r of rows) {
    // Every shop's price log gets today's prices, so a later sale knows the lowest price of the 30 days before it.
    await recordPrices(r.id).catch((e) => console.error("price log failed", r.id, e));
    if (!saleChangesToday(r.shop)) continue;
    await republishIfLive(r.id);
    n++;
  }
  return n;
}

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Daily job (Vercel Cron, see vercel.json): free-week trials, reminders for unfinished sites and the monthly report. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  // Trials run even without email: sites still go offline when the free week ends (deletion waits for a warning email).
  const trials = await runTrials();
  // Closed accounts whose archive period is over are erased (the closing email already gave the date).
  const purged = await purgeArchivedAccounts();
  const salesRefreshed = await refreshSalePrices().catch((e) => (console.error("sale refresh failed", e), 0));
  // Domains whose DNS never pointed here are released, so a domain can't be held by someone it doesn't belong to.
  const domains = await releaseStaleDomains().catch((e) => (console.error("domain release failed", e), null));
  if (!emailEnabled()) return Response.json({ trials, purged, salesRefreshed, domains, sent: 0, reason: "email not configured" });
  return Response.json({ trials, purged, salesRefreshed, domains, ...(await runGrowthEmails()) });
}

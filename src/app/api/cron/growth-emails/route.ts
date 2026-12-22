import { emailEnabled } from "@/lib/email";
import { runGrowthEmails } from "@/lib/growth-emails";
import { runTrials } from "@/lib/trials";
import { purgeArchivedAccounts } from "@/lib/account";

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
  if (!emailEnabled()) return Response.json({ trials, purged, sent: 0, reason: "email not configured" });
  return Response.json({ trials, purged, ...(await runGrowthEmails()) });
}

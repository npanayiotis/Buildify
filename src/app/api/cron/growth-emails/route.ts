import { emailEnabled } from "@/lib/email";
import { runGrowthEmails } from "@/lib/growth-emails";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Daily job (Vercel Cron, see vercel.json): reminders for unfinished sites and the monthly report. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  if (!emailEnabled()) return Response.json({ sent: 0, reason: "email not configured" });
  return Response.json(await runGrowthEmails());
}

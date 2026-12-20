import { sql } from "drizzle-orm";
import { databaseUrl, db } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";

export const dynamic = "force-dynamic";

/** Shows which services are connected. Never returns secrets. */
export async function GET() {
  let database: "ok" | "missing" | "error" = databaseUrl ? "ok" : "missing";
  let tables = 0;
  if (databaseUrl) {
    try {
      const res = await db.execute(sql`select count(*)::int as n from information_schema.tables where table_schema = 'public'`);
      tables = Number((res.rows[0] as { n: number }).n);
    } catch {
      database = "error";
    }
  }
  const status = {
    database,
    tables,
    imageStorage: env.blobToken ? "vercel-blob" : "database",
    email: Boolean(env.resendApiKey),
    subscriptions: billingEnabled(),
    shopCardPayments: Boolean(env.stripeSecretKey && env.stripeConnectWebhookSecret),
    customerDeploys: vercelEnabled(),
    appUrl: env.appUrl,
  };
  return Response.json(status, { status: database === "error" ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}

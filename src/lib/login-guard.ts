import { and, count, gt, inArray, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { authAttempts, db } from "@/lib/db";

const WINDOW_MS = 15 * 60_000;
const MAX_PER_EMAIL = 8; // wrong passwords for one account in 15 minutes
const MAX_PER_IP = 30; // wrong passwords from one network in 15 minutes

async function keys(email: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return [`email:${email}`, `ip:${ip}`];
}

/** True when there were too many wrong passwords recently, for this email or from this network. */
export async function loginBlocked(email: string) {
  const [emailKey, ipKey] = await keys(email);
  const since = new Date(Date.now() - WINDOW_MS);
  const rows = await db
    .select({ key: authAttempts.key, n: count() })
    .from(authAttempts)
    .where(and(inArray(authAttempts.key, [emailKey, ipKey]), gt(authAttempts.createdAt, since)))
    .groupBy(authAttempts.key);
  const n = (k: string) => rows.find((r) => r.key === k)?.n ?? 0;
  return n(emailKey) >= MAX_PER_EMAIL || n(ipKey) >= MAX_PER_IP;
}

export async function recordFailedLogin(email: string) {
  const [emailKey, ipKey] = await keys(email);
  await db.insert(authAttempts).values([{ key: emailKey }, { key: ipKey }]);
  // Keep the table small.
  if (Math.random() < 0.05) await db.delete(authAttempts).where(lt(authAttempts.createdAt, new Date(Date.now() - 86_400_000)));
}

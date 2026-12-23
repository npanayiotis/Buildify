import { eq } from "drizzle-orm";
import { db, users } from "@/lib/db";
import { env } from "@/lib/env";
import { checkVerifyToken } from "@/lib/email-verify";

/** The link from the welcome email: marks the address as confirmed and opens the dashboard. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("u") ?? "";
  const exp = Number(url.searchParams.get("e"));
  const token = url.searchParams.get("t") ?? "";
  const to = (q: string) => Response.redirect(new URL(`/dashboard?verified=${q}`, env.appUrl), 303);
  if (!/^[0-9a-f-]{36}$/.test(userId)) return to("invalid");
  const user = await db.query.users.findFirst({ where: eq(users.id, userId), columns: { id: true, email: true, emailVerifiedAt: true } });
  if (!user || !checkVerifyToken(user.id, user.email, exp, token)) return to("invalid");
  if (!user.emailVerifiedAt) await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, user.id));
  return to("ok");
}

import { NextResponse, type NextRequest } from "next/server";
import { env, googleEnabled } from "@/lib/env";
import { authorizeUrl, encodeIntent, GOOGLE_COOKIE, GOOGLE_COOKIE_MAX_AGE, newIntent } from "@/lib/google-auth";

/** Starts "Sign in with Google": /api/auth/google?mode=login|signup&next=/dashboard&terms=1 */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const mode = p.get("mode") === "signup" ? "signup" : "login";
  if (!googleEnabled()) return NextResponse.redirect(`${env.appUrl}/${mode}`);
  const raw = p.get("next") ?? "";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";
  const intent = newIntent(next, mode, p.get("terms") === "1");
  const res = NextResponse.redirect(authorizeUrl(intent));
  res.cookies.set(GOOGLE_COOKIE, encodeIntent(intent), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: GOOGLE_COOKIE_MAX_AGE,
  });
  return res;
}

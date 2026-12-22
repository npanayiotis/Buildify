import { NextResponse, type NextRequest } from "next/server";

/**
 * Passes the requested address to the dashboard layout, so someone who isn't signed in comes back to exactly
 * where they were going after signing up (e.g. a new site with the template they picked).
 */
export function proxy(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-syr-path", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/dashboard/:path*"] };

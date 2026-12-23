import { NextResponse, type NextRequest } from "next/server";

/**
 * Content-Security-Policy for the platform's own pages. Each response gets a fresh random nonce, and only scripts
 * carrying it (Next.js adds it to its own scripts) may run. Code that ends up in a page any other way does not run.
 *
 * Customer sites (/s/..., previews, share links, template views) are not handled here: they carry their own
 * policy in the page (lib/render.tsx), which lists the exact scripts of that page.
 *
 * Also passes the requested address to the dashboard layout, so someone who isn't signed in comes back to exactly
 * where they were going after signing up.
 */
export function proxy(req: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline' https:",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    "media-src 'self' blob: https:",
    "connect-src 'self' https:",
    "frame-src 'self' https:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https:",
    "frame-ancestors 'self'",
  ].join("; ");

  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  if (req.nextUrl.pathname.startsWith("/dashboard")) headers.set("x-syr-path", req.nextUrl.pathname + req.nextUrl.search);

  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = {
  matcher: [
    {
      // Pages only: not the API, static files, or customer-site HTML (those set their own policy).
      source:
        "/((?!api/|_next/static|_next/image|s/|share/|preview/|templates/[^/]+/view|brand/|media/|favicon|robots\\.txt|sitemap\\.xml|llms\\.txt|icon\\.svg|apple-icon|opengraph-image).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

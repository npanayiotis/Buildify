import "server-only";
import type { Data } from "@puckeditor/core";
import { startsWithImageHero, withTheme, type RootProps } from "@/lib/puck/config";
import { StaticPage } from "@/lib/puck/static";
import type { NavPage, SiteMetadata, SiteTheme } from "@/lib/types";
import { SITE_CSS } from "@/site/site-css";

export type RenderInput = {
  theme: SiteTheme;
  data: Data;
  pageTitle: string;
  pages: NavPage[];
  currentPath: string;
  basePath: string;
  siteId?: string;
  formEndpoint?: string;
  /** Link to an external stylesheet instead of inlining the CSS (used for deployed sites). */
  cssHref?: string;
  /** Adds a small banner, e.g. "Preview". */
  banner?: string;
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Progressive enhancement for published pages: AJAX contact forms and graceful broken images.
const SITE_SCRIPT = `
document.querySelectorAll("img.bf-img").forEach(function(i){
  function hide(){ i.removeEventListener("error", hide); i.removeAttribute("srcset"); i.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; }
  if (i.complete && i.naturalWidth === 0) hide(); else i.addEventListener("error", hide);
});
document.querySelectorAll("form[data-bf-form]").forEach(function(f){
  f.addEventListener("submit", function(e){
    if (!f.action || f.getAttribute("action") === "#") { e.preventDefault(); return; }
    e.preventDefault();
    var btn = f.querySelector("button[type=submit]"), status = f.querySelector("[data-bf-form-status]");
    var data = Object.fromEntries(new FormData(f).entries());
    if (btn) btn.disabled = true;
    fetch(f.action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function(r){ return r.ok ? r.json() : Promise.reject(r); })
      .then(function(){ f.reset(); show("Ευχαριστούμε! Το μήνυμά σας στάλθηκε.", false); })
      .catch(function(){ show("Κάτι πήγε στραβά. Δοκιμάστε ξανά ή καλέστε μας.", true); })
      .finally(function(){ if (btn) btn.disabled = false; });
    function show(msg, err){ if (!status) return alert(msg); status.textContent = msg; status.className = "text-sm font-medium " + (err ? "text-red-600" : "bf-eyebrow"); }
  });
});
if (location.search.indexOf("sent=1") > -1) {
  var s = document.querySelector("[data-bf-form-status]");
  if (s) { s.textContent = "Ευχαριστούμε! Το μήνυμά σας στάλθηκε."; s.className = "text-sm font-medium bf-eyebrow"; }
}
`;

export async function renderPageHtml(input: RenderInput) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const data = withTheme(input.data, input.theme, input.pageTitle);
  const metadata: SiteMetadata = {
    siteId: input.siteId,
    basePath: input.basePath,
    pages: input.pages,
    currentPath: input.currentPath,
    formEndpoint: input.formEndpoint,
    heroOverlay: startsWithImageHero(input.data),
  };

  const body = renderToStaticMarkup(<StaticPage data={data} metadata={metadata} />);

  const root: Partial<RootProps> = data.root.props ?? {};
  const isHome = input.currentPath === "/";
  const title = isHome ? input.theme.siteName : `${root.title || input.pageTitle} · ${input.theme.siteName}`;
  const description = root.description || input.theme.footer.tagline || "";
  const css = input.cssHref
    ? `<link rel="stylesheet" href="${escapeHtml(input.cssHref)}">`
    : `<style>${SITE_CSS}</style>`;
  const banner = input.banner
    ? `<div style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:#111;color:#fff;font:600 13px system-ui;padding:8px 14px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.3)">${escapeHtml(input.banner)}</div>`
    : "";

  return `<!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
${input.theme.logoUrl ? `<link rel="icon" href="${escapeHtml(input.theme.logoUrl)}">` : ""}
${css}
<style>html{scroll-behavior:smooth}body{margin:0}</style>
</head>
<body>
${body}
${banner}
<script>${SITE_SCRIPT}</script>
</body>
</html>`;
}

/** Simple page used when a site's subscription has ended. */
export function suspendedHtml(siteName: string) {
  return `<!doctype html><html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(
    siteName,
  )}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fafafa;color:#18181b;text-align:center;padding:24px}h1{font-size:28px;margin:0 0 8px}p{color:#71717a;margin:0}</style></head><body><div><h1>${escapeHtml(
    siteName,
  )}</h1><p>Η σελίδα δεν είναι διαθέσιμη αυτή τη στιγμή.</p></div></body></html>`;
}

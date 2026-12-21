import { seoHead, type SeoInput } from "@/lib/seo";
import "server-only";
import type { Data } from "@puckeditor/core";
import { startsWithImageHero, withTheme, type RootProps } from "@/lib/puck/config";
import { StaticPage } from "@/lib/puck/static";
import type { NavPage, SiteMetadata, SiteTheme } from "@/lib/types";
import { SITE_CSS } from "@/site/site-css";
import { siteText, type SiteLang } from "@/site/strings";
import { BOOKING_SCRIPT, CART_SCRIPT } from "@/site/scripts";
import { SiteLayout } from "@/site/layout";
import { env } from "@/lib/env";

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
  /** Plan-dependent extras (badge, WhatsApp). */
  features?: SiteMetadata["features"];
  /** Google Analytics / Meta Pixel ids, only on published pages. */
  analytics?: { gaId?: string; metaPixelId?: string };
  /** Language of this page (bilingual sites); defaults to the site language. */
  lang?: "el" | "en";
  /** Anything else for the blocks: posts, products, shop, alternates, ... */
  extra?: Partial<SiteMetadata>;
  /** Replaces the page content, e.g. a blog post. */
  body?: React.ReactNode;
  /** Canonical address, link preview and structured data for search engines. */
  seo?: SeoInput;
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Progressive enhancement for published pages: AJAX forms, gallery zoom, graceful broken images.
function siteScript(lang: "el" | "en") {
  const L = (k: Parameters<typeof siteText>[1]) => JSON.stringify(siteText(lang, k));
  return `
(function(){
var SENT=${L("sent")},FAILED=${L("failed")},CLOSE=${L("close")},PREV=${L("prev")},NEXT=${L("next")};
document.querySelectorAll("img.bf-img").forEach(function(i){
  function fix(){ i.removeEventListener("error", fix); i.removeAttribute("srcset"); i.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; }
  if (i.complete && i.naturalWidth === 0) fix(); else i.addEventListener("error", fix);
});
function status(f,msg,err){ var s=f.querySelector("[data-bf-form-status]"); if(!s) return alert(msg); s.setAttribute("role","status"); s.setAttribute("aria-live","polite"); s.textContent=msg; s.className="text-sm font-medium "+(err?"text-red-600":"bf-eyebrow"); }
document.querySelectorAll("form[data-bf-form]").forEach(function(f){
  f.addEventListener("submit", function(e){
    e.preventDefault();
    if (!f.getAttribute("action") || f.getAttribute("action") === "#") return;
    var btn = f.querySelector("button[type=submit]");
    var data = Object.fromEntries(new FormData(f).entries());
    if (btn) btn.disabled = true;
    fetch(f.action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function(r){ if(!r.ok) throw r; return r.json(); })
      .then(function(){ f.reset(); status(f,f.getAttribute("data-bf-sent")||SENT,false); })
      .catch(function(){ status(f,FAILED,true); })
      .finally(function(){ if (btn) btn.disabled = false; });
  });
});
if (location.search.indexOf("sent=1") > -1) { var f0=document.querySelector("form[data-bf-form]"); if(f0) status(f0,SENT,false); }
/* Gallery zoom */
var imgs=[],cur=0,box=null;
function show(n){ cur=(n+imgs.length)%imgs.length; box.querySelector("img").src=imgs[cur].src; box.querySelector("img").alt=imgs[cur].alt||""; }
function close(){ if(box){ box.remove(); box=null; document.removeEventListener("keydown",key); } }
function key(e){ if(e.key==="Escape") close(); if(e.key==="ArrowRight") show(cur+1); if(e.key==="ArrowLeft") show(cur-1); }
document.querySelectorAll("[data-bf-gallery]").forEach(function(g){
  var list=[].slice.call(g.querySelectorAll("img.bf-img"));
  list.forEach(function(im,idx){ im.parentElement.addEventListener("click",function(){
    imgs=list.filter(function(x){return x.getAttribute("src") && x.src.indexOf("data:")!==0;}); if(imgs.indexOf(im)<0) return;
    box=document.createElement("div");
    box.setAttribute("role","dialog");
    box.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center";
    var b="position:absolute;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:999px;width:48px;height:48px;font-size:26px;cursor:pointer";
    box.innerHTML='<img style="max-width:92vw;max-height:88vh;object-fit:contain;border-radius:6px"><button style="'+b+';top:16px;right:16px" aria-label="'+CLOSE+'">×</button>'+(imgs.length>1?'<button style="'+b+';left:16px;top:50%" aria-label="'+PREV+'">‹</button><button style="'+b+';right:16px;top:50%" aria-label="'+NEXT+'">›</button>':'');
    var btns=box.querySelectorAll("button"); btns[0].onclick=close; if(btns[1]){ btns[1].onclick=function(e){e.stopPropagation();show(cur-1);}; btns[2].onclick=function(e){e.stopPropagation();show(cur+1);}; }
    box.addEventListener("click",function(e){ if(e.target===box) close(); });
    document.body.appendChild(box); document.addEventListener("keydown",key);
    show(Math.max(0,imgs.indexOf(im)));
  }); });
});
})();
`;
}

function analyticsTags(a: RenderInput["analytics"]) {
  if (!a) return "";
  const out: string[] = [];
  if (a.gaId && /^G-[A-Z0-9]+$/.test(a.gaId)) {
    out.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${a.gaId}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${a.gaId}");</script>`,
    );
  }
  if (a.metaPixelId && /^\d+$/.test(a.metaPixelId)) {
    out.push(
      `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","${a.metaPixelId}");fbq("track","PageView");</script>`,
    );
  }
  return out.join("\n");
}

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
    lang: input.lang ?? input.theme.language,
    features: input.features,
    apiBase: env.appUrl,
    ...input.extra,
  };

  const body = renderToStaticMarkup(
    input.body ? (
      <SiteLayout theme={input.theme} meta={metadata}>
        {input.body}
      </SiteLayout>
    ) : (
      <StaticPage data={data} metadata={metadata} />
    ),
  );
  const pageLang = metadata.lang ?? input.theme.language;
  const hreflang = (metadata.alternates ?? [])
    .map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${escapeHtml(a.href)}">`)
    .join("\n");

  const root: Partial<RootProps> = data.root.props ?? {};
  const isHome = input.currentPath === "/";
  // A custom SEO title on the home page is used as is (e.g. "Taverna Tolimani | Fish tavern in Larnaca").
  const customHomeTitle = isHome && root.title && root.title !== input.pageTitle ? root.title : null;
  const title = isHome ? (customHomeTitle ?? input.theme.siteName) : `${root.title || input.pageTitle} · ${input.theme.siteName}`;
  const description = root.description || input.theme.footer.tagline || "";
  const css = input.cssHref
    ? `<link rel="stylesheet" href="${escapeHtml(input.cssHref)}">`
    : `<style>${SITE_CSS}</style>`;
  const banner = input.banner
    ? `<div style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:#111;color:#fff;font:600 13px system-ui;padding:8px 14px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.3)">${escapeHtml(input.banner)}</div>`
    : "";

  return `<!doctype html>
<html lang="${pageLang}">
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
${seoHead(input.seo, title, description)}
${analyticsTags(input.analytics)}
${hreflang}
<style>html{scroll-behavior:smooth}body{margin:0}</style>
</head>
<body>
${body}
${banner}
<script>${siteScript(pageLang)}</script>
${body.includes("data-bf-booking") ? `<script>${BOOKING_SCRIPT}</script>` : ""}
${body.includes('id="bf-shop"') ? `<script>${CART_SCRIPT}</script>` : ""}
</body>
</html>`;
}

/** Simple page used when a site's subscription has ended. */
export function suspendedHtml(siteName: string, lang: SiteLang = "el", key: "unavailable" | "notFound" = "unavailable") {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(
    siteName,
  )}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fafafa;color:#18181b;text-align:center;padding:24px}h1{font-size:28px;margin:0 0 8px}p{color:#71717a;margin:0}</style></head><body><div><h1>${escapeHtml(
    siteName,
  )}</h1><p>${escapeHtml(siteText(lang, key))}</p></div></body></html>`;
}

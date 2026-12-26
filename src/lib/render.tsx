import { proxyImagesInHtml } from "@/lib/img-proxy";
import { seoHead, type SeoInput } from "@/lib/seo";
import "server-only";
import type { Data } from "@puckeditor/core";
import { startsWithImageHero, withTheme, type RootProps } from "@/lib/puck/config";
import { StaticPage } from "@/lib/puck/static";
import type { NavPage, SiteMetadata, SiteTheme } from "@/lib/types";
import { SITE_CSS } from "@/site/site-css";
import { siteText, type SiteLang } from "@/site/strings";
import { BEFORE_AFTER_SCRIPT, BOOKING_SCRIPT, CART_SCRIPT, OPEN_NOW_SCRIPT } from "@/site/scripts";
import { SiteLayout } from "@/site/layout";
import { env } from "@/lib/env";
import { createHash } from "node:crypto";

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
  /** Counts an anonymous page view for the owner's monthly report (published pages only). */
  countVisit?: boolean;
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

/**
 * Google Analytics and Meta Pixel load only after the visitor accepts cookies (GDPR / ePrivacy).
 * "Reject" is as prominent as "Accept", the choice is remembered in localStorage, and a "Cookies"
 * link in the footer lets the visitor change it at any time. Nothing is shown when neither tool is set.
 */
function analyticsTags(a: RenderInput["analytics"], lang: string) {
  if (!a) return "";
  const ga = a.gaId && /^G-[A-Z0-9]+$/.test(a.gaId) ? a.gaId : "";
  const px = a.metaPixelId && /^\d+$/.test(a.metaPixelId) ? a.metaPixelId : "";
  if (!ga && !px) return "";
  const en = lang === "en";
  const tools = [ga && "Google Analytics", px && "Meta Pixel"].filter(Boolean).join(en ? " and " : " και ");
  const text = {
    msg: en
      ? `We would like to use cookies for statistics and advertising (${tools}). They load only if you accept.`
      : `Θα θέλαμε να χρησιμοποιήσουμε cookies για στατιστικά και διαφήμιση (${tools}). Φορτώνουν μόνο αν συμφωνήσετε.`,
    yes: en ? "Accept" : "Αποδοχή",
    no: en ? "Reject" : "Απόρριψη",
    label: en ? "Cookie consent" : "Συγκατάθεση για cookies",
    link: "Cookies",
  };
  const cfg = JSON.stringify({ ga, px, t: text }).replace(/</g, "\\u003c");
  return `(function(){var C=${cfg},K="mn-consent";
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function put(v){try{localStorage.setItem(K,v)}catch(e){}}
function load(){if(window.__mnLoaded)return;window.__mnLoaded=1;
if(C.ga){var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+C.ga;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",C.ga);}
if(C.px){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init",C.px);fbq("track","PageView");}}
function btn(label,fn){var b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="flex:1;min-width:8rem;padding:.7rem 1rem;border-radius:var(--bf-radius,10px);border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer";b.onclick=fn;return b;}
function banner(){if(document.getElementById("mn-cc"))return;var d=document.createElement("div");d.id="mn-cc";d.setAttribute("role","dialog");d.setAttribute("aria-label",C.t.label);
d.style.cssText="position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:9999;max-width:34rem;margin:0 auto;padding:1rem 1.1rem;border-radius:14px;background:var(--bf-bg,#fff);color:var(--bf-text,#18181b);border:1px solid var(--bf-line,#e4e4e7);box-shadow:0 18px 50px -12px rgba(0,0,0,.35);font:15px/1.5 var(--bf-body,system-ui,sans-serif)";
var p=document.createElement("p");p.textContent=C.t.msg;p.style.margin="0 0 .8rem";d.appendChild(p);var r=document.createElement("div");r.style.cssText="display:flex;gap:.6rem;flex-wrap:wrap";
r.appendChild(btn(C.t.no,function(){var had=get()==="yes";put("no");d.remove();if(had)location.reload();}));r.appendChild(btn(C.t.yes,function(){put("yes");d.remove();load();}));d.appendChild(r);document.body.appendChild(d);}
function link(){var f=document.querySelector("footer");if(!f||document.getElementById("mn-cc-link"))return;var b=document.createElement("button");b.id="mn-cc-link";b.type="button";b.textContent=C.t.link;b.style.cssText="display:block;margin:0 auto 1rem;background:none;border:0;color:inherit;opacity:.75;text-decoration:underline;cursor:pointer;font:inherit;font-size:.85rem";b.onclick=banner;f.appendChild(b);}
function init(){var v=get();if(v==="yes")load();else if(v!=="no")banner();link();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();})();`;
}

/**
 * Content-Security-Policy for a site page: only the scripts we wrote for this exact page may run (each one by its
 * hash), plus what they load themselves (Google Analytics, Meta Pixel). Anything that ends up in the page some
 * other way, for example code hidden in a text, is blocked by the browser.
 */
function siteCsp(scripts: string[]) {
  const hashes = scripts.map((s) => `'sha256-${createHash("sha256").update(proxyImagesInHtml(s, env.appUrl)).digest("base64")}'`);
  const policy = [
    `script-src 'strict-dynamic' ${hashes.join(" ")} 'unsafe-inline' https:`,
    "object-src 'none'",
    "base-uri 'none'",
  ].join("; ");
  return `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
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

  const analytics = analyticsTags(input.analytics, pageLang);
  const tail = [
    siteScript(pageLang),
    input.countVisit && input.siteId
      ? `try{navigator.sendBeacon&&navigator.sendBeacon(${JSON.stringify(`${env.appUrl}/api/visit/${input.siteId}`)})}catch(e){}`
      : "",
    body.includes("data-bf-booking") ? BOOKING_SCRIPT : "",
    body.includes('id="bf-shop"') ? CART_SCRIPT : "",
    body.includes("data-bf-hours=") ? OPEN_NOW_SCRIPT : "",
    body.includes("data-bf-ba") ? BEFORE_AFTER_SCRIPT : "",
  ].filter(Boolean);
  const scripts = [analytics, ...tail].filter(Boolean);

  return proxyImagesInHtml(`<!doctype html>
<html lang="${pageLang}">
<head>
<meta charset="utf-8">
${siteCsp(scripts)}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
${input.theme.logoUrl ? `<link rel="icon" href="${escapeHtml(input.theme.logoUrl)}">` : ""}
${css}
${seoHead(input.seo, title, description)}
${analytics ? `<script>${analytics}</script>` : ""}
${hreflang}
<style>html{scroll-behavior:smooth}body{margin:0}</style>
</head>
<body>
${body}
${banner}
${tail.map((c) => `<script>${c}</script>`).join("\n")}
</body>
</html>`, env.appUrl);
}

/** Simple page used when a site's subscription has ended. */
export function suspendedHtml(siteName: string, lang: SiteLang = "el", key: "unavailable" | "notFound" = "unavailable") {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="script-src 'none'; object-src 'none'; base-uri 'none'"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(
    siteName,
  )}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fafafa;color:#18181b;text-align:center;padding:24px}h1{font-size:28px;margin:0 0 8px}p{color:#71717a;margin:0}</style></head><body><div><h1>${escapeHtml(
    siteName,
  )}</h1><p>${escapeHtml(siteText(lang, key))}</p></div></body></html>`;
}

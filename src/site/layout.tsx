import type { ReactNode } from "react";
import { Menu as MenuIcon } from "@/blocks/icons";
import { siteHref } from "@/blocks/ui";
import { googleFontsUrl, themeVars, FONT_HOST } from "@/lib/theme";
import type { SiteMetadata, SiteTheme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { siteText } from "./strings";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

/** WhatsApp logo (simple glyph), inline so it needs no icon library. */
function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden>
      <path d="M16.04 3C9.4 3 4 8.33 4 14.9c0 2.3.67 4.53 1.93 6.45L4 29l7.86-2.03a12.2 12.2 0 0 0 4.18.73C22.68 27.7 28 22.37 28 15.8 28 9.23 22.68 3 16.04 3Zm0 22.5c-1.3 0-2.6-.25-3.8-.75l-.27-.11-4.66 1.2 1.24-4.47-.18-.29a9.6 9.6 0 0 1-1.5-5.13c0-5.4 4.6-9.8 9.17-9.8 5.07 0 9.6 4.6 9.6 9.95 0 5.4-4.32 9.4-9.6 9.4Zm5.27-7.1c-.29-.14-1.710-.84-1.98-.93-.27-.1-.46-.14-.65.14-.19.29-.75.93-.92 1.12-.17.2-.34.22-.63.07-.29-.14-1.22-.45-2.32-1.43-.86-.76-1.44-1.7-1.6-1.99-.17-.29-.02-.44.13-.58.13-.13.29-.34.43-.5.15-.17.2-.29.29-.48.1-.2.05-.36-.02-.5-.07-.15-.65-1.56-.89-2.13-.23-.56-.47-.48-.65-.49h-.55c-.2 0-.5.07-.77.36-.26.29-1 .98-1 2.38s1.03 2.77 1.17 2.96c.15.2 2.02 3.08 4.9 4.32.68.29 1.22.47 1.630.6.69.22 1.31.19 1.8.12.55-.08 1.71-.7 1.95-1.37.24-.68.24-1.26.17-1.38-.07-.12-.26-.2-.55-.34Z" />
    </svg>
  );
}

export function SiteLayout({ theme, meta, children }: { theme: SiteTheme; meta: SiteMetadata; children: ReactNode }) {
  const lang = meta.lang ?? theme.language;
  const transparent = theme.header.style === "transparent" && Boolean(meta.heroOverlay);
  const nav = meta.pages;
  const extraLinks = (theme.header.links ?? []).filter((l) => l.label?.trim() && l.href?.trim());
  // Longer menus switch to the mobile menu at a wider screen, so the desktop menu never overflows.
  const menuItems = nav.length + extraLinks.length;
  const bp =
    menuItems <= 4
      ? { desktop: "md:flex", mobile: "md:hidden" }
      : menuItems <= 6
        ? { desktop: "lg:flex", mobile: "lg:hidden" }
        : { desktop: "xl:flex", mobile: "xl:hidden" };
  const external = (href: string) => /^https?:\/\//.test(href);
  const social = Object.entries(theme.footer.social ?? {}).filter(([, url]) => url);
  const year = new Date().getFullYear();
  const isActive = (path: string) => meta.currentPath === path;
  const announcement = theme.announcement?.text?.trim();
  const whatsapp = meta.features?.whatsapp ? (theme.whatsapp ?? "").replace(/\D/g, "") : "";

  const langSwitch = meta.alternates?.length ? (
    <span className="bf-lang" role="group" aria-label="Language">
      {[{ lang, href: siteHref(meta, meta.currentPath) }, ...meta.alternates]
        .sort((a, b) => (a.lang === theme.language ? -1 : b.lang === theme.language ? 1 : 0))
        .map((a) => (
          <a key={a.lang} href={a.href} hrefLang={a.lang} aria-current={a.lang === lang ? "true" : undefined}>
            {a.lang === "el" ? "ΕΛ" : "EN"}
          </a>
        ))}
    </span>
  ) : null;

  const shopConfig =
    meta.shop && meta.siteId && meta.apiBase && !meta.editing
      ? JSON.stringify({ ...meta.shop, site: meta.siteId, api: meta.apiBase, lang, review: Boolean(meta.reviewAsk) }).replace(/</g, "\\u003c")
      : null;

  return (
    <div className="bf-site flex min-h-screen flex-col bg-bg font-body text-ink antialiased" style={themeVars(theme)} lang={lang}>
      <link rel="preconnect" href={FONT_HOST} crossOrigin="anonymous" />
      <link rel="stylesheet" href={googleFontsUrl(theme)} />
      {!meta.editing ? (
        <a href="#main" className="sr-only z-[100] rounded-site bg-bg px-4 py-3 font-semibold text-ink shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {siteText(lang, "skip")}
        </a>
      ) : null}

      {announcement ? (
        <div className="relative z-50 bg-brand px-4 py-2 text-center text-sm font-medium text-brand-fg">
          {theme.announcement.link ? (
            <a href={siteHref(meta, theme.announcement.link)} className="underline-offset-2 hover:underline">
              {announcement} →
            </a>
          ) : (
            announcement
          )}
        </div>
      ) : null}

      <div className={cn("flex flex-1 flex-col", transparent && "relative")}>
        <header
          className={cn(
            "z-40 w-full",
            transparent ? "absolute inset-x-0 top-0 text-white" : "sticky top-0 border-b border-line bg-bg/90 backdrop-blur",
          )}
        >
          <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
            <a href={siteHref(meta, "/")} className="flex items-center gap-3 font-heading text-xl font-bold tracking-tight">
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={theme.logoUrl} alt={theme.siteName} className="h-10 w-auto max-w-[160px] object-contain" />
              ) : null}
              <span className={cn(theme.logoUrl && "sr-only sm:not-sr-only")}>{theme.siteName}</span>
            </a>

            <nav aria-label={siteText(lang, "mainNav")} className={cn("hidden items-center gap-7", bp.desktop)}>
              {nav.map((p) => (
                <a
                  key={p.path}
                  href={siteHref(meta, p.path)}
                  aria-current={isActive(p.path) ? "page" : undefined}
                  className={cn("text-[15px] font-medium transition hover:opacity-100", isActive(p.path) ? "opacity-100" : "opacity-70")}
                >
                  {p.title}
                </a>
              ))}
              {extraLinks.map((l, i) => (
                <a
                  key={`x${i}`}
                  href={siteHref(meta, l.href)}
                  {...(external(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="text-[15px] font-medium opacity-70 transition hover:opacity-100"
                >
                  {l.label}
                </a>
              ))}
              {langSwitch}
              {theme.header.ctaLabel ? (
                <a href={siteHref(meta, theme.header.ctaLink)} className="bf-btn-primary rounded-site px-5 py-2.5 text-sm font-semibold transition">
                  {theme.header.ctaLabel}
                </a>
              ) : null}
            </nav>

            <div className={cn("flex items-center gap-3", bp.mobile)}>
            {langSwitch}
            <details className="bf-mobile-nav relative">
              <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-site" aria-label={siteText(lang, "menu")}>
                <MenuIcon className="h-6 w-6" />
              </summary>
              <div className="absolute right-0 top-12 w-60 rounded-site border border-line bg-bg p-2 text-ink shadow-xl">
                {nav.map((p) => (
                  <a key={p.path} href={siteHref(meta, p.path)} className="block rounded-site px-4 py-3 font-medium hover:bg-surface">
                    {p.title}
                  </a>
                ))}
                {extraLinks.map((l, i) => (
                  <a
                    key={`x${i}`}
                    href={siteHref(meta, l.href)}
                    {...(external(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="block rounded-site px-4 py-3 font-medium hover:bg-surface"
                  >
                    {l.label}
                  </a>
                ))}
                {theme.header.ctaLabel ? (
                  <a href={siteHref(meta, theme.header.ctaLink)} className="bf-btn-primary mt-1 block rounded-site px-4 py-3 text-center font-semibold">
                    {theme.header.ctaLabel}
                  </a>
                ) : null}
              </div>
            </details>
            </div>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      </div>

      <footer className="border-t border-line bg-surface text-ink">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
          <div>
            <div className="font-heading text-xl font-bold">{theme.siteName}</div>
            {theme.footer.tagline ? <p className="bf-muted mt-3 max-w-xs leading-relaxed">{theme.footer.tagline}</p> : null}
            {social.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {social.map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-3 py-1 text-sm font-medium hover:bg-bg">
                    {SOCIAL_LABELS[key] ?? key}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <div className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-80">{siteText(lang, "pages")}</div>
            <ul className="space-y-2">
              {nav.map((p) => (
                <li key={p.path}>
                  <a href={siteHref(meta, p.path)} className="hover:underline">
                    {p.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <div className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-80">{siteText(lang, "contact")}</div>
            {theme.footer.address ? <p className="whitespace-pre-line">{theme.footer.address}</p> : null}
            {theme.footer.phone ? (
              <p>
                <a href={`tel:${theme.footer.phone.replace(/\s/g, "")}`} className="hover:underline">
                  {theme.footer.phone}
                </a>
              </p>
            ) : null}
            {theme.footer.email ? (
              <p>
                <a href={`mailto:${theme.footer.email}`} className="hover:underline">
                  {theme.footer.email}
                </a>
              </p>
            ) : null}
          </div>
        </div>
        <div className="border-t border-line">
          <div className="bf-muted mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-sm md:px-8">
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                © {year} {theme.siteName}
              </span>
              {(meta.legal ?? []).map((p) => (
                <a key={p.path} href={siteHref(meta, p.path)} className="hover:underline">
                  {p.title}
                </a>
              ))}
              {meta.shop && meta.siteId && meta.apiBase ? (
                // The withdrawal function EU law requires on every online shop (Art. 11a CRD), always available.
                <a href={meta.editing ? "#" : `${meta.apiBase}/withdraw/${meta.siteId}?lang=${lang}`} className="hover:underline">
                  {siteText(lang, "withdraw")}
                </a>
              ) : null}
            </span>
            {meta.features?.badge ? (
              <a href={meta.features.badgeUrl ?? "#"} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:underline">
                <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-r from-[#3b82f6] via-[#8b5cf6] to-[#ec4899]" />
                {siteText(lang, "madeWith")}
              </a>
            ) : null}
          </div>
        </div>
      </footer>

      {shopConfig ? <script type="application/json" id="bf-shop" dangerouslySetInnerHTML={{ __html: shopConfig }} /> : null}

      {whatsapp ? (
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={siteText(lang, "whatsapp")}
          title={siteText(lang, "whatsapp")}
          className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-xl shadow-black/25 transition hover:scale-105"
        >
          <WhatsAppGlyph />
        </a>
      ) : null}
    </div>
  );
}

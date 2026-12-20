import type { ReactNode } from "react";
import { Menu as MenuIcon } from "@/blocks/icons";
import { googleFontsUrl, themeVars } from "@/lib/theme";
import type { SiteMetadata, SiteTheme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { siteHref } from "@/blocks/ui";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

export function SiteLayout({ theme, meta, children }: { theme: SiteTheme; meta: SiteMetadata; children: ReactNode }) {
  const transparent = theme.header.style === "transparent" && Boolean(meta.heroOverlay);
  const nav = meta.pages;
  const social = Object.entries(theme.footer.social ?? {}).filter(([, url]) => url);
  const year = new Date().getFullYear();
  const isActive = (path: string) => meta.currentPath === path;

  return (
    <div className="bf-site flex min-h-screen flex-col bg-bg font-body text-ink antialiased" style={themeVars(theme)}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={googleFontsUrl(theme)} />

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

          <nav className="hidden items-center gap-7 md:flex">
            {nav.map((p) => (
              <a
                key={p.path}
                href={siteHref(meta, p.path)}
                className={cn("text-[15px] font-medium transition hover:opacity-100", isActive(p.path) ? "opacity-100" : "opacity-70")}
              >
                {p.title}
              </a>
            ))}
            {theme.header.ctaLabel ? (
              <a href={siteHref(meta, theme.header.ctaLink)} className="bf-btn-primary rounded-site px-5 py-2.5 text-sm font-semibold transition">
                {theme.header.ctaLabel}
              </a>
            ) : null}
          </nav>

          <details className="bf-mobile-nav relative md:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-site" aria-label="Μενού">
              <MenuIcon className="h-6 w-6" />
            </summary>
            <div className="absolute right-0 top-12 w-60 rounded-site border border-line bg-bg p-2 text-ink shadow-xl">
              {nav.map((p) => (
                <a key={p.path} href={siteHref(meta, p.path)} className="block rounded-site px-4 py-3 font-medium hover:bg-surface">
                  {p.title}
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
      </header>

      <main className="flex-1">{children}</main>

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
            <div className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">Σελίδες</div>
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
            <div className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">Επικοινωνία</div>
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
          <div className="bf-muted mx-auto max-w-6xl px-5 py-5 text-sm md:px-8">
            © {year} {theme.siteName}
          </div>
        </div>
      </footer>
    </div>
  );
}

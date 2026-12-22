import type { CSSProperties } from "react";
import type { SiteTheme } from "./types";

/** Fonts that include Greek characters, so Greek text never falls back to a system font. */
export const FONTS: Record<string, { css: string; stack: string }> = {
  Inter: { css: "Inter:wght@400;500;600;700", stack: "'Inter', system-ui, sans-serif" },
  Manrope: { css: "Manrope:wght@400;500;600;700;800", stack: "'Manrope', system-ui, sans-serif" },
  Commissioner: { css: "Commissioner:wght@400;500;600;700", stack: "'Commissioner', system-ui, sans-serif" },
  "Fira Sans": { css: "Fira+Sans:wght@400;500;600;700", stack: "'Fira Sans', system-ui, sans-serif" },
  "Open Sans": { css: "Open+Sans:wght@400;500;600;700", stack: "'Open Sans', system-ui, sans-serif" },
  Comfortaa: { css: "Comfortaa:wght@400;500;600;700", stack: "'Comfortaa', system-ui, sans-serif" },
  "Roboto Slab": { css: "Roboto+Slab:wght@400;500;600;700", stack: "'Roboto Slab', Georgia, serif" },
  "Noto Serif": { css: "Noto+Serif:wght@400;500;600;700", stack: "'Noto Serif', Georgia, serif" },
  "EB Garamond": { css: "EB+Garamond:wght@400;500;600;700", stack: "'EB Garamond', Georgia, serif" },
  Literata: { css: "Literata:wght@400;500;600;700", stack: "'Literata', Georgia, serif" },
  Alegreya: { css: "Alegreya:wght@400;500;600;700", stack: "'Alegreya', Georgia, serif" },
};

export const FONT_OPTIONS = Object.keys(FONTS).map((f) => ({ label: f, value: f }));

/** Where web fonts load from: Bunny Fonts (EU, no logging, no cookies), so visitors' IP addresses don't go to Google. */
export const FONT_HOST = "https://fonts.bunny.net";

/** "Open+Sans:wght@400;500" -> "open-sans:400,500" (the Google Fonts v1 syntax that Bunny Fonts serves). */
const bunnyFamily = (css: string) => {
  const [name, axes = ""] = css.split(":");
  const weights = axes.replace(/^wght@/, "").split(";").filter(Boolean).join(",");
  return `${name.replace(/\+/g, " ").toLowerCase().replace(/\s+/g, "-")}${weights ? `:${weights}` : ""}`;
};

export function fontsUrl(families: string[]) {
  return `${FONT_HOST}/css?family=${families.map(bunnyFamily).join("|")}&display=swap`;
}

export function googleFontsUrl(theme: Pick<SiteTheme, "headingFont" | "bodyFont">) {
  const css = Array.from(new Set([theme.headingFont, theme.bodyFont]))
    .map((f) => FONTS[f]?.css)
    .filter((x): x is string => Boolean(x));
  return fontsUrl(css);
}

const RADIUS: Record<SiteTheme["radius"], string> = {
  none: "0px",
  small: "6px",
  medium: "14px",
  large: "28px",
};

const MODES = {
  light: { bg: "#ffffff", surface: "#f5f5f4", text: "#18181b", muted: "#52525b", line: "#e4e4e7" },
  warm: { bg: "#fbf8f3", surface: "#f3ece1", text: "#292524", muted: "#57534e", line: "#e7dfd2" },
  dark: { bg: "#0c0c0e", surface: "#18181b", text: "#fafafa", muted: "#a1a1aa", line: "#27272a" },
};

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0");
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colors (1 to 21). */
export function contrastRatio(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Black or white, whichever has more contrast on the given color. */
export function contrastText(hex: string) {
  return contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#111111") ? "#ffffff" : "#111111";
}

const toHex = (rgb: number[]) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** Mixes `pct` (0-1) of color b into color a. */
export function mixHex(a: string, b: string, pct: number) {
  const [x, y] = [hexToRgb(a), hexToRgb(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * pct));
}

/**
 * The brand color, darkened (or lightened on dark sites) just enough to be readable as text
 * on the site's backgrounds, including the light brand-tinted chips. Keeps the hue the owner chose.
 */
export function readableOn(brand: string, backgrounds: string[], target = 4.5) {
  const dark = luminance(backgrounds[0]) < 0.2;
  for (let step = 0; step <= 20; step++) {
    const c = mixHex(brand, dark ? "#ffffff" : "#000000", step * 0.05);
    if (backgrounds.every((bg) => contrastRatio(c, bg) >= target)) return c;
  }
  return dark ? "#ffffff" : "#000000";
}

export function safeHex(value: string | undefined, fallback: string) {
  return value && /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(value) ? value : fallback;
}

/** CSS custom properties consumed by the Tailwind theme in src/site/theme.css. */
export function themeVars(theme: SiteTheme): CSSProperties {
  const mode = MODES[theme.mode] ?? MODES.light;
  const brand = safeHex(theme.brand, "#4f46e5");
  const accent = safeHex(theme.accent, "#f59e0b");
  return {
    "--bf-brand": brand,
    "--bf-brand-fg": contrastText(brand),
    // Brand used as text (eyebrows, links, prices, chips): readable on page, surface and tinted chip backgrounds.
    "--bf-brand-ink": readableOn(brand, [mode.bg, mode.surface, mixHex(mode.surface, brand, 0.13)]),
    "--bf-accent": accent,
    "--bf-accent-fg": contrastText(accent),
    "--bf-bg": mode.bg,
    "--bf-surface": mode.surface,
    "--bf-text": mode.text,
    "--bf-muted": mode.muted,
    "--bf-line": mode.line,
    "--bf-radius": RADIUS[theme.radius] ?? RADIUS.medium,
    "--bf-heading": FONTS[theme.headingFont]?.stack ?? FONTS.Inter.stack,
    "--bf-body": FONTS[theme.bodyFont]?.stack ?? FONTS.Inter.stack,
  } as CSSProperties;
}

export function cssVarsToString(vars: CSSProperties) {
  return Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

export const DEFAULT_THEME: SiteTheme = {
  siteName: "Η σελίδα μου",
  language: "el",
  announcement: {},
  whatsapp: "",
  brand: "#4f46e5",
  accent: "#f59e0b",
  mode: "light",
  headingFont: "Manrope",
  bodyFont: "Inter",
  radius: "medium",
  header: { style: "solid", ctaLabel: "Επικοινωνία", ctaLink: "/contact" },
  footer: { social: {} },
};

/** Fills in anything missing, so older or partial themes always render. */
export function normalizeTheme(theme: Partial<SiteTheme> | undefined): SiteTheme {
  return {
    ...DEFAULT_THEME,
    ...theme,
    language: theme?.language === "en" ? "en" : "el",
    announcement: { ...theme?.announcement },
    header: { ...DEFAULT_THEME.header, ...theme?.header },
    footer: {
      ...DEFAULT_THEME.footer,
      ...theme?.footer,
      social: { ...theme?.footer?.social },
    },
  };
}

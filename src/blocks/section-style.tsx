import type { CSSProperties, ReactNode } from "react";
import { contrastText, safeHex } from "@/lib/theme";

/** Text colour choices for a section. "auto" keeps the colour that fits the background. */
export type TextColor = "auto" | "dark" | "light" | "brand" | "custom";

export type SectionStyleProps = { background?: string; textColor?: TextColor; customBg?: string; customText?: string };

const DARK = "#111827";
const LIGHT = "#ffffff";

/**
 * Applies the owner's colour choices to the section a block renders, without changing the page structure:
 * a `display: contents` wrapper carries CSS variables that the section and everything in it pick up.
 */
export function SectionStyle({ background, textColor = "auto", customBg, customText, children }: SectionStyleProps & { children: ReactNode }) {
  const bg = background === "custom" ? safeHex(customBg, "") : "";
  let ink = "";
  if (textColor === "dark") ink = DARK;
  else if (textColor === "light") ink = LIGHT;
  else if (textColor === "brand") ink = "var(--bf-brand-ink, var(--bf-brand))";
  else if (textColor === "custom") ink = safeHex(customText, "");
  else if (bg) ink = contrastText(bg) === "#ffffff" ? LIGHT : DARK;
  if (!bg && !ink) return <>{children}</>;

  const onDark = ink === LIGHT || (textColor === "custom" && ink && contrastText(ink) === "#111111");
  const style: Record<string, string> = {};
  if (bg) style["--bf-sec-bg"] = bg;
  if (ink) {
    style["--bf-text"] = ink;
    style["--bf-muted"] = ink.startsWith("var(") ? "var(--bf-muted)" : `color-mix(in srgb, ${ink} 74%, transparent)`;
    if (textColor !== "brand") style["--bf-brand-ink"] = ink;
  }
  return (
    <div className={`bf-sstyle${onDark ? " bf-on-color" : ""}`} data-bg={bg ? "custom" : undefined} data-ink={ink ? "set" : undefined} style={style as CSSProperties}>
      {children}
    </div>
  );
}

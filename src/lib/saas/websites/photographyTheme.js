/**
 * Shopify-style theme settings for Photography Studio template.
 * Merged into fullWebsite.theme — persisted with customization save.
 */

export const DEFAULT_PHOTOGRAPHY_THEME = {
  colors: {
    primary: "#db2777",
    primaryHover: "#be185d",
    accent: "#7c3aed",
    siteBackground: "#f9fafb",
    footerBackground: "#111827",
  },
  typography: {
    headingFont:
      "Georgia, 'Times New Roman', 'Liberation Serif', serif",
    bodyFont:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    /** compact | default | spacious — affects hero & section headings */
    headingScale: "default",
  },
  hero: {
    /** 0–1 darkening overlay on top of image */
    overlayOpacity: 0.5,
    /** background-position for hero image */
    focalPoint: "center",
    showSecondaryCta: true,
    /** text alignment in hero */
    alignContent: "center",
  },
  sections: {
    /** vertical padding preset for Services & similar */
    verticalSpacing: "default",
  },
  /** Section visibility (Shopify-style show/hide) */
  visibility: {
    header: true,
    hero: true,
    services: true,
    footer: true,
  },
};

const FOCAL_MAP = {
  center: "center center",
  top: "center top",
  bottom: "center bottom",
  left: "left center",
  right: "right center",
};

export function getHeroBackgroundPosition(focalPoint) {
  return FOCAL_MAP[focalPoint] || FOCAL_MAP.center;
}

export function overlayOpacityToRgba(opacity) {
  const o = Math.min(1, Math.max(0, Number(opacity) || 0));
  return `rgba(0, 0, 0, ${o})`;
}

const SPACING_Y = {
  compact: "py-12",
  default: "py-20",
  spacious: "py-28",
};

export function getSectionSpacingClass(verticalSpacing) {
  return SPACING_Y[verticalSpacing] || SPACING_Y.default;
}

/** Hero <h1> utility classes — must exist in generateWebsiteCSS */
export function getHeroHeadingClasses(headingScale) {
  if (headingScale === "compact")
    return "text-4xl md:text-6xl font-bold mb-6 md:mb-8 leading-tight photo-heading";
  if (headingScale === "spacious")
    return "text-5xl md:text-8xl font-bold mb-10 md:mb-12 leading-tight photo-heading";
  return "text-5xl md:text-7xl font-bold mb-8 leading-tight photo-heading";
}

/** Deep-merge theme partial into base (photography only). */
export function mergePhotographyTheme(base, partial) {
  if (!partial) return base || { ...DEFAULT_PHOTOGRAPHY_THEME };
  const b = base || { ...DEFAULT_PHOTOGRAPHY_THEME };
  return {
    colors: { ...DEFAULT_PHOTOGRAPHY_THEME.colors, ...b.colors, ...partial.colors },
    typography: {
      ...DEFAULT_PHOTOGRAPHY_THEME.typography,
      ...b.typography,
      ...partial.typography,
    },
    hero: { ...DEFAULT_PHOTOGRAPHY_THEME.hero, ...b.hero, ...partial.hero },
    sections: {
      ...DEFAULT_PHOTOGRAPHY_THEME.sections,
      ...b.sections,
      ...partial.sections,
    },
    visibility: {
      ...DEFAULT_PHOTOGRAPHY_THEME.visibility,
      ...b.visibility,
      ...partial.visibility,
    },
  };
}

/** CSS block injected into the editor for Photography template */
export function buildPhotographyThemeCss(themeRaw) {
  const t = mergePhotographyTheme(null, themeRaw);
  return `
    .photo-site-root {
      --photo-primary: ${t.colors.primary};
      --photo-primary-hover: ${t.colors.primaryHover};
      --photo-accent: ${t.colors.accent};
      --photo-site-bg: ${t.colors.siteBackground};
      --photo-footer-bg: ${t.colors.footerBackground};
      --photo-heading-font: ${t.typography.headingFont};
      --photo-body-font: ${t.typography.bodyFont};
      font-family: var(--photo-body-font), system-ui, sans-serif;
    }
    .photo-heading { font-family: var(--photo-heading-font), Georgia, serif; }
    .photo-btn-primary {
      background-color: var(--photo-primary) !important;
      color: #fff !important;
    }
    .photo-btn-primary:hover { background-color: var(--photo-primary-hover) !important; }
    .photo-link-accent { color: var(--photo-primary) !important; }
    .photo-footer { background-color: var(--photo-footer-bg) !important; }
    .bg-photo-site { background-color: var(--photo-site-bg) !important; }
  `;
}

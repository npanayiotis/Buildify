import type { Data } from "@puckeditor/core";

export type PageData = Data;

export type SocialLinks = {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
  youtube?: string;
};

/** Site-wide settings, edited from the editor's "Theme" panel. */
export type SiteTheme = {
  siteName: string;
  language: "el" | "en";
  logoUrl?: string;
  brand: string; // hex
  accent: string; // hex
  mode: "light" | "warm" | "dark";
  headingFont: string;
  bodyFont: string;
  radius: "none" | "small" | "medium" | "large";
  header: {
    style: "solid" | "transparent";
    ctaLabel?: string;
    ctaLink?: string;
  };
  announcement: { text?: string; link?: string };
  whatsapp?: string; // number with country code, digits only
  footer: {
    tagline?: string;
    address?: string;
    phone?: string;
    email?: string;
    social?: SocialLinks;
  };
};

export type NavPage = { path: string; title: string };

/** Passed to every block through Puck metadata. */
export type SiteMetadata = {
  siteId?: string;
  basePath: string; // "" on a deployed site, "/preview/xyz" in previews
  pages: NavPage[];
  currentPath: string;
  formEndpoint?: string; // absolute URL for contact forms
  editing?: boolean;
  /** True when the page starts with a full-image hero, so a transparent header can sit on top. */
  heroOverlay?: boolean;
  lang?: "el" | "en";
  /** Plan-dependent extras shown by the site layout. */
  features?: { badge: boolean; whatsapp: boolean; badgeUrl?: string };
};

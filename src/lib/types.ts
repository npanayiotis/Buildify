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
    /** Extra menu links after the pages: another site, a section (#menu) or a file. */
    links?: { label: string; href: string }[];
  };
  /** Optional second language for bilingual sites (Pro+). */
  secondLanguage?: "el" | "en" | "";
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

export type PostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  category: string;
  publishedAt: string | null; // ISO
  lang?: "el" | "en";
};

export type ProductSummary = {
  id: string;
  name: string;
  description: string;
  price: number; // cents
  comparePrice: number | null;
  image: string | null;
  images?: string[];
  category: string;
  soldOut: boolean;
  /** Options (e.g. size, colour) and their buyable combinations. */
  options?: { name: string; values: string[] }[];
  variants?: { id: string; label: string; values: Record<string, string>; price: number; soldOut: boolean }[];
};

/** Public shop options the cart needs on the visitor's browser. */
export type PublicShop = {
  currency: string;
  shippingFee: number;
  freeShippingOver: number;
  delivery: boolean;
  pickup: boolean;
  cod: boolean;
  card: boolean;
  rates?: { id: string; name: string; price: number; freeOver: number }[];
  vatRate?: number;
  coupons?: boolean;
};

/** Passed to every block through Puck metadata. */
export type SiteMetadata = {
  siteId?: string;
  basePath: string; // "" on a deployed site, "/preview/xyz" in previews
  pages: NavPage[];
  /** Privacy policy and terms of sale, linked in the footer. */
  legal?: NavPage[];
  currentPath: string;
  formEndpoint?: string; // absolute URL for contact forms
  editing?: boolean;
  /** True when the page starts with a full-image hero, so a transparent header can sit on top. */
  heroOverlay?: boolean;
  lang?: "el" | "en";
  /** Platform URL for APIs used by published sites (forms, bookings, cart). */
  apiBase?: string;
  /** The same page in the site's other language. */
  alternates?: { lang: "el" | "en"; href: string }[];
  posts?: PostSummary[];
  products?: ProductSummary[];
  shop?: PublicShop | null;
  bookingEnabled?: boolean;
  /** Path of the page holding the blog list (for "all posts" links). */
  blogPath?: string;
  /** Plan-dependent extras shown by the site layout. */
  features?: { badge: boolean; whatsapp: boolean; badgeUrl?: string };
  /** Where customers write a Google review (site settings): a button in the reviews section. */
  reviewUrl?: string;
  /** The business emails customers once after a visit or order, asking for a Google review: the forms say so. */
  reviewAsk?: boolean;
};

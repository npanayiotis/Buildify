import type { BlogPost, Site } from "@/lib/db";
import type { BookingSettings } from "@/lib/db/schema";
import { env } from "@/lib/env";
import type { ProductSummary, SiteTheme } from "@/lib/types";

/**
 * Search-engine and AI-assistant data for customers' sites: canonical address, social preview,
 * and schema.org JSON-LD (business, opening hours, products, articles, breadcrumbs).
 * Google, Bing and AI answer engines read this to show and quote the business correctly.
 */

export type SeoInput = {
  /** Absolute address of this page, without query string. */
  canonical?: string;
  noindex?: boolean;
  /** Absolute or site-relative image for link previews. */
  image?: string;
  jsonLd?: object[];
  verification?: { google?: string };
  locale?: "el" | "en";
  siteName?: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Extra <head> tags; title and description are written by the page itself. */
export function seoHead(seo: SeoInput | undefined, title: string, description: string) {
  if (!seo) return "";
  const out: string[] = [];
  if (seo.noindex) out.push(`<meta name="robots" content="noindex, nofollow">`);
  else out.push(`<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`);
  if (seo.canonical) {
    out.push(`<link rel="canonical" href="${esc(seo.canonical)}">`, `<meta property="og:url" content="${esc(seo.canonical)}">`);
  }
  if (seo.siteName) out.push(`<meta property="og:site_name" content="${esc(seo.siteName)}">`);
  if (seo.locale) out.push(`<meta property="og:locale" content="${seo.locale === "el" ? "el_GR" : "en_GB"}">`);
  if (seo.image) out.push(`<meta property="og:image" content="${esc(seo.image)}">`);
  out.push(
    `<meta name="twitter:card" content="${seo.image ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
  );
  if (seo.verification?.google) out.push(`<meta name="google-site-verification" content="${esc(seo.verification.google)}">`);
  for (const block of seo.jsonLd ?? []) {
    out.push(`<script type="application/ld+json">${JSON.stringify(block).replace(/</g, "\\u003c")}</script>`);
  }
  return out.join("\n");
}

/** schema.org type that best fits each template, so Google knows what kind of business it is. */
const BUSINESS_TYPE: Record<string, string> = {
  restaurant: "Restaurant",
  cafe: "CafeOrCoffeeShop",
  salon: "BeautySalon",
  medical: "MedicalClinic",
  shop: "Store",
  hotel: "LodgingBusiness",
  gym: "ExerciseGym",
  law: "LegalService",
  realestate: "RealEstateAgent",
  construction: "HomeAndConstructionBusiness",
  tutoring: "EducationalOrganization",
  portfolio: "ProfessionalService",
  business: "ProfessionalService",
  accounting: "AccountingService",
  insurance: "InsuranceAgency",
  architect: "ProfessionalService",
  consultant: "ProfessionalService",
  itservices: "ProfessionalService",
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The business itself: name, contact, address, social profiles and opening hours. */
export function businessJsonLd(site: Site, theme: SiteTheme, origin: string, image?: string) {
  const f = theme.footer;
  const social = Object.values(f.social ?? {}).filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u));
  const booking = site.booking as BookingSettings | null;
  const hours =
    booking?.enabled && booking.hours
      ? Object.entries(booking.hours).flatMap(([day, ranges]) =>
          (ranges ?? []).map(([opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS[Number(day)], opens, closes })),
        )
      : [];
  return clean({
    "@context": "https://schema.org",
    "@type": BUSINESS_TYPE[site.templateId] ?? "LocalBusiness",
    "@id": `${origin}/#business`,
    name: theme.siteName,
    description: f.tagline,
    url: `${origin}/`,
    telephone: f.phone,
    email: f.email,
    address: f.address ? { "@type": "PostalAddress", streetAddress: f.address } : undefined,
    image: image,
    logo: theme.logoUrl,
    sameAs: social.length ? social : undefined,
    openingHoursSpecification: hours.length ? hours : undefined,
  });
}

export function websiteJsonLd(theme: SiteTheme, origin: string, lang: string) {
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": `${origin}/#website`, name: theme.siteName, url: `${origin}/`, inLanguage: lang };
}

export function productJsonLd(p: ProductSummary, currency: string, url: string, origin: string) {
  const offers = p.variants?.length
    ? p.variants.map((v) => ({
        "@type": "Offer",
        name: v.label,
        price: (v.price / 100).toFixed(2),
        priceCurrency: currency,
        availability: v.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        url,
      }))
    : [{ "@type": "Offer", price: (p.price / 100).toFixed(2), priceCurrency: currency, availability: p.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url }];
  return clean({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || undefined,
    image: (p.images?.length ? p.images : p.image ? [p.image] : []).map((i) => absolute(i, origin)),
    category: p.category || undefined,
    offers,
    brand: undefined,
  });
}

export function articleJsonLd(post: BlogPost, url: string, origin: string, theme: SiteTheme) {
  return clean({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || undefined,
    image: post.coverImage ? absolute(post.coverImage, origin) : undefined,
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: (post.updatedAt ?? post.publishedAt ?? post.createdAt).toISOString(),
    mainEntityOfPage: url,
    inLanguage: post.lang,
    author: { "@type": "Organization", name: theme.siteName, url: `${origin}/` },
    publisher: { "@id": `${origin}/#business` },
  });
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.url })),
  };
}

/** First photo used on a page (hero, gallery...), for link previews and the business card. */
export function firstImage(value: unknown): string | undefined {
  const m = JSON.stringify(value ?? "").match(/"(https?:\/\/[^"\s]+?\.(?:jpe?g|png|webp|avif)(?:\?[^"\s]*)?|(?:https?:\/\/[^"\s]+)?\/media\/[\w-]+)"/i);
  return m?.[1];
}

export const absolute = (u: string, origin: string) => (/^https?:\/\//.test(u) ? u : u.startsWith("/media/") ? `${env.appUrl}${u}` : `${origin}${u.startsWith("/") ? "" : "/"}${u}`);

/** robots.txt for a customer's site: everyone welcome, search and AI crawlers named explicitly. */
export function robotsTxt(origin: string) {
  const bots = ["Googlebot", "Bingbot", "Applebot", "DuckDuckBot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended"];
  return `${bots.map((b) => `User-agent: ${b}\nAllow: /\n`).join("\n")}\nUser-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}

/** llms.txt: a short, plain summary of the business for AI assistants (https://llmstxt.org). */
export function llmsTxt(theme: SiteTheme, origin: string, pages: { title: string; path: string; description?: string }[], extra: string[] = []) {
  const f = theme.footer;
  const contact = [f.address && `Address: ${f.address}`, f.phone && `Phone: ${f.phone}`, f.email && `Email: ${f.email}`].filter(Boolean);
  return [
    `# ${theme.siteName}`,
    "",
    f.tagline ? `> ${f.tagline}` : "",
    "",
    ...contact,
    "",
    "## Pages",
    ...pages.map((p) => `- [${p.title}](${origin}${p.path === "/" ? "/" : p.path})${p.description ? `: ${p.description}` : ""}`),
    ...(extra.length ? ["", ...extra] : []),
    "",
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
}

function clean<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "")) as T;
}

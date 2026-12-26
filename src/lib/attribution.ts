/**
 * Where sign-ups come from. The first visit stores the UTM tags, a partner code (?ref=) and the referring site
 * in a cookie; sign-up copies them onto the user, and the admin panel groups users by channel.
 */
export const ATTRIBUTION_COOKIE = "syr_src";
/** The visitor's answer ("yes" / "no") to keeping `syr_src`. It only records that choice. */
export const CONSENT_COOKIE = "syr_consent";

export type Attribution = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  ref?: string;
  referrer?: string;
  landing?: string;
};

export const CHANNELS = {
  meta_ads: "Διαφήμιση Facebook / Instagram",
  google_ads: "Διαφήμιση Google",
  other_ads: "Άλλη διαφήμιση",
  partner: "Συνεργάτης / παραπομπή",
  badge: "Σήμα σε site πελάτη",
  google: "Google (αναζήτηση)",
  social: "Social media (χωρίς διαφήμιση)",
  email: "Email / newsletter",
  other_site: "Άλλο site",
  direct: "Απευθείας",
} as const;
export type Channel = keyof typeof CHANNELS;

/** Channels that cost money, for the ad-spend form. */
export const PAID_CHANNELS: Channel[] = ["meta_ads", "google_ads", "other_ads", "partner"];

const clean = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) || undefined : undefined);

export function parseAttribution(raw: string | undefined): Attribution {
  if (!raw) return {};
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Record<string, unknown>;
    return {
      utmSource: clean(v.utmSource),
      utmMedium: clean(v.utmMedium),
      utmCampaign: clean(v.utmCampaign),
      ref: clean(v.ref, 60),
      referrer: clean(v.referrer, 200),
      landing: clean(v.landing, 200),
    };
  } catch {
    return {};
  }
}

const has = (v: string | undefined, ...words: string[]) => Boolean(v && words.some((w) => v.toLowerCase().includes(w)));

/** The one channel a sign-up is counted under. */
export function channelOf(a: Attribution): Channel {
  const paid = has(a.utmMedium, "cpc", "ppc", "paid", "ads", "ad", "sponsored");
  if (a.ref) return "partner";
  if (has(a.utmSource, "badge") || has(a.utmMedium, "badge")) return "badge";
  if (has(a.utmMedium, "partner", "referral", "affiliate")) return "partner";
  if (paid && has(a.utmSource, "facebook", "instagram", "meta", "fb", "ig")) return "meta_ads";
  if (paid && has(a.utmSource, "google", "adwords")) return "google_ads";
  if (paid) return "other_ads";
  if (has(a.utmMedium, "email", "newsletter")) return "email";
  if (has(a.utmSource, "facebook", "instagram", "linkedin", "tiktok") || has(a.referrer, "facebook.", "instagram.", "linkedin.", "tiktok.", "t.co", "x.com")) return "social";
  if (has(a.referrer, "google.", "bing.", "duckduckgo.", "yahoo.")) return "google";
  if (a.utmSource || a.referrer) return "other_site";
  return "direct";
}

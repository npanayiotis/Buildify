/** The three subscription plans. Each one unlocks real, enforced features. */
export type PlanId = "basic" | "pro" | "business";

export type Interval = "month" | "year";

export type Plan = {
  id: PlanId;
  /** Greek name; show it through t(). */
  name: string;
  /** What the plan is for, one short line (Greek, through t()). */
  tagline: string;
  /** Price per month in cents, VAT included. */
  monthly: number;
  /** Price per year in cents, VAT included (two months free). */
  yearly: number;
  price: string; // display label, e.g. "€19"
  /** Old fixed Stripe price ids (still recognised for existing subscriptions). */
  legacyPriceIds: string[];
  maxPages: number;
  customDomain: boolean;
  removeBadge: boolean;
  analytics: boolean; // Google Analytics + Meta Pixel
  whatsapp: boolean; // floating WhatsApp button
  emailNotifications: boolean; // send notifications to another address than the account email
  exportMessages: boolean; // CSV export of form messages
  blog: boolean;
  bilingual: boolean; // site in two languages
  booking: boolean; // online booking calendar
  shop: boolean; // e-shop with cart and payments
};

const cents = (env: string | undefined, fallback: number) => {
  const n = Number(env);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : fallback;
};
const euro = (c: number) => `€${c % 100 ? (c / 100).toFixed(2).replace(".", ",") : c / 100}`;
const legacy = (...ids: (string | undefined)[]) => ids.filter((x): x is string => Boolean(x));

const basicMonthly = cents(process.env.NEXT_PUBLIC_PRICE_BASIC_EUR, 1900);
const proMonthly = cents(process.env.NEXT_PUBLIC_PRICE_PRO_EUR, 2900);
const businessMonthly = cents(process.env.NEXT_PUBLIC_PRICE_BUSINESS_EUR, 3900);

export const PLANS: Record<PlanId, Plan> = {
  basic: {
    id: "basic",
    name: "Παρουσία",
    tagline: "Για να σας βρίσκουν",
    monthly: basicMonthly,
    yearly: basicMonthly * 10,
    price: euro(basicMonthly),
    legacyPriceIds: legacy(process.env.STRIPE_PRICE_BASIC, process.env.STRIPE_PRICE_ID),
    maxPages: 5,
    customDomain: true,
    removeBadge: false,
    analytics: false,
    whatsapp: false,
    emailNotifications: true,
    exportMessages: true,
    blog: true,
    bilingual: false,
    booking: false,
    shop: false,
  },
  pro: {
    id: "pro",
    name: "Επιχείρηση",
    tagline: "Για να κλείνουν ραντεβού",
    monthly: proMonthly,
    yearly: proMonthly * 10,
    price: euro(proMonthly),
    legacyPriceIds: legacy(process.env.STRIPE_PRICE_PRO),
    maxPages: 20,
    customDomain: true,
    removeBadge: true,
    analytics: true,
    whatsapp: true,
    emailNotifications: true,
    exportMessages: true,
    blog: true,
    bilingual: true,
    booking: true,
    shop: false,
  },
  business: {
    id: "business",
    name: "E-shop",
    tagline: "Για να πουλάτε online",
    monthly: businessMonthly,
    yearly: businessMonthly * 10,
    price: euro(businessMonthly),
    legacyPriceIds: legacy(process.env.STRIPE_PRICE_BUSINESS),
    maxPages: 100,
    customDomain: true,
    removeBadge: true,
    analytics: true,
    whatsapp: true,
    emailNotifications: true,
    exportMessages: true,
    blog: true,
    bilingual: true,
    booking: true,
    shop: true,
  },
};

export const PLAN_IDS: PlanId[] = ["basic", "pro", "business"];

export const isPlanId = (v: unknown): v is PlanId => typeof v === "string" && (PLAN_IDS as string[]).includes(v);

export function planFor(id: string | null | undefined): Plan {
  return PLANS[(id as PlanId) ?? "basic"] ?? PLANS.basic;
}

/** Monthly equivalent of the yearly price, for "€16 / month, billed yearly". */
export const monthlyEquivalent = (p: Plan) => Math.round(p.yearly / 12);
export const formatEuro = (c: number) => euro(c);

/** Stripe price "lookup key" for a plan, interval and amount: a new amount means a new price, old subscribers keep theirs. */
export const lookupKey = (id: PlanId, interval: Interval) => {
  const p = PLANS[id];
  return `syrvane_${id}_${interval}_${interval === "year" ? p.yearly : p.monthly}`;
};

/** Which plan a Stripe price belongs to: from our lookup key, or an old fixed price id. */
export function planByPrice(price: { id?: string; lookup_key?: string | null; metadata?: Record<string, string> } | undefined): PlanId | null {
  if (!price) return null;
  const fromMeta = price.metadata?.plan;
  if (isPlanId(fromMeta)) return fromMeta;
  const m = price.lookup_key?.match(/^syrvane_(basic|pro|business)_/);
  if (m) return m[1] as PlanId;
  return PLAN_IDS.find((p) => price.id && PLANS[p].legacyPriceIds.includes(price.id)) ?? null;
}

/** Syrvane's share of card payments in e-shops, in percent (shown to owners, taken by Stripe at payment). */
export const PLATFORM_FEE_PERCENT = Math.min(10, Math.max(0, Number(process.env.PLATFORM_FEE_PERCENT ?? 1) || 0));

/** Feature lines shown on pricing cards (Greek source text, translated by t()). */
/** Legal pages every site may have on top of its page allowance; kept out of the menu and linked in the footer. */
export const LEGAL_PAGE_PATHS = ["/privacy", "/terms-of-sale"];
export const countsTowardLimit = (path: string) => !LEGAL_PAGE_PATHS.includes(path);

export const PLAN_FEATURES: Record<PlanId, string[]> = {
  basic: [
    "1 ιστοσελίδα, όλα τα templates",
    "Έως 5 σελίδες (π.χ. Αρχική, Υπηρεσίες, Επικοινωνία)",
    "Δικό σας domain (www.epixeirisi.com)",
    "Φόρμες επικοινωνίας και αιτήματα κράτησης",
    "Blog και email για κάθε μήνυμα",
    "Εξαγωγή δεδομένων και πρόσβαση για την ομάδα σας",
    "Μικρό σήμα «Φτιαγμένο με Syrvane»",
  ],
  pro: [
    "Όλα όσα έχει η Παρουσία",
    "Online κρατήσεις με ημερολόγιο και υπενθυμίσεις",
    "Site σε δύο γλώσσες (Ελληνικά + English)",
    "Έως 20 σελίδες",
    "Χωρίς το σήμα Syrvane",
    "Google Analytics, Meta Pixel, κουμπί WhatsApp",
  ],
  business: [
    "Όλα όσα έχει η Επιχείρηση",
    "E-shop με καλάθι και πληρωμή με κάρτα",
    "Παραλλαγές, κουπόνια, δικά σας μεταφορικά",
    "Αποδείξεις με ΦΠΑ και επιστροφές χρημάτων",
    "Έως 100 σελίδες",
    `Προμήθεια Syrvane ${PLATFORM_FEE_PERCENT}% μόνο στις πληρωμές με κάρτα`,
  ],
};

/** One-off price of "we build it for you" (the representative option). */
export const SETUP_FROM = process.env.NEXT_PUBLIC_SETUP_FROM ?? "€149";
/** The cheapest monthly price, for "From €19 a month" in texts. Always from the plans, never typed by hand. */
export const FROM_PRICE = PLANS.basic.price;
/** Values for {basic} {pro} {business} {setup} {price} placeholders in texts. */
export const PRICE_VARS = { basic: PLANS.basic.price, pro: PLANS.pro.price, business: PLANS.business.price, setup: SETUP_FROM, price: PLANS.basic.price };


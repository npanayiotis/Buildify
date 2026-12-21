/** The three subscription plans. Each one unlocks real, enforced features. */
export type PlanId = "basic" | "pro" | "business";

export type Plan = {
  id: PlanId;
  name: string;
  price: string; // display label, e.g. "€15"
  stripePriceId?: string;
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

export const PLANS: Record<PlanId, Plan> = {
  basic: {
    id: "basic",
    name: "Basic",
    price: process.env.NEXT_PUBLIC_PRICE_BASIC ?? "€15",
    stripePriceId: process.env.STRIPE_PRICE_BASIC ?? process.env.STRIPE_PRICE_ID,
    maxPages: 5,
    customDomain: false,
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
    name: "Pro",
    price: process.env.NEXT_PUBLIC_PRICE_PRO ?? "€20",
    stripePriceId: process.env.STRIPE_PRICE_PRO,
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
    name: "Business",
    price: process.env.NEXT_PUBLIC_PRICE_BUSINESS ?? "€25",
    stripePriceId: process.env.STRIPE_PRICE_BUSINESS,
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

export function planFor(id: string | null | undefined): Plan {
  return PLANS[(id as PlanId) ?? "basic"] ?? PLANS.basic;
}

export function planByPriceId(priceId: string | undefined): PlanId | null {
  if (!priceId) return null;
  return PLAN_IDS.find((p) => PLANS[p].stripePriceId === priceId) ?? null;
}

/** Feature lines shown on pricing cards (Greek source text, translated by t()). */
export const PLAN_FEATURES: Record<PlanId, string[]> = {
  basic: [
    "Όλα τα templates και οι ενότητες",
    "Έως 5 σελίδες",
    "Δωρεάν διεύθυνση Monderna με SSL",
    "Φόρμες επικοινωνίας και αιτημάτων κράτησης",
    "Email για κάθε νέο μήνυμα, στο email της επιχείρησής σας",
    "Εξαγωγή όλων των δεδομένων σας σε Excel (CSV)",
    "Συνεργάτες με δική τους πρόσβαση",
    "Blog με άρθρα και κατηγορίες",
    "Ανέβασμα φωτογραφιών",
    "Μικρό σήμα «Φτιαγμένο με Monderna»",
  ],
  pro: [
    "Όλα όσα έχει το Basic",
    "Έως 20 σελίδες",
    "Δικό σας domain (www.epixeirisi.com)",
    "Χωρίς το σήμα Monderna",
    "Online κρατήσεις με ημερολόγιο και υπενθυμίσεις",
    "Site σε δύο γλώσσες (Ελληνικά + English)",
    "Google Analytics και Meta Pixel",
    "Κουμπί WhatsApp στη σελίδα",
  ],
  business: [
    "Όλα όσα έχει το Pro",
    "Απεριόριστες σελίδες",
    "E-shop με καλάθι και πληρωμή με κάρτα",
    "Παραλλαγές προϊόντων (μέγεθος, χρώμα)",
    "Κουπόνια, δικά σας μεταφορικά και αποδείξεις με ΦΠΑ",
    "Επιστροφές χρημάτων από τον πίνακα",
  ],
};

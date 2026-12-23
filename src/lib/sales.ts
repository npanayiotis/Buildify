import type { Sale, ShopSettings } from "@/lib/db/schema";
import { nowIn } from "@/lib/booking";

/*
 * Shop sales: the owner takes a percentage off everything, one category, or chosen products, optionally between
 * two dates (Cyprus time). The same function prices the shop page and the checkout, so the buyer always pays
 * the price they saw. When two sales cover the same product, the bigger discount wins (they never add up).
 */

export const MAX_SALE_PERCENT = 90;

/** Today's date in Cyprus, as YYYY-MM-DD. */
export const shopToday = () => nowIn("Europe/Nicosia").date;

export function saleRunning(s: Sale, today: string) {
  if (!s.active || !(s.percent > 0)) return false;
  if (s.starts && today < s.starts) return false;
  if (s.ends && today > s.ends) return false;
  return true;
}

function covers(s: Sale, product: { id: string; category: string }) {
  if (s.scope === "all") return true;
  if (s.scope === "category") return Boolean(s.category) && s.category === product.category;
  return (s.productIds ?? []).includes(product.id);
}

/** The percentage off a product today (0 when no sale covers it). */
export function salePercent(shop: Pick<ShopSettings, "sales"> | null | undefined, product: { id: string; category: string }, today = shopToday()) {
  let best = 0;
  for (const s of shop?.sales ?? []) if (saleRunning(s, today) && covers(s, product)) best = Math.max(best, Math.min(MAX_SALE_PERCENT, s.percent));
  return best;
}

/** A price (cents) after a percentage off, to the cent. */
export const discounted = (cents: number, percent: number) => (percent > 0 ? Math.round((cents * (100 - percent)) / 100) : cents);

/** Today's date minus one day (YYYY-MM-DD). */
const yesterday = (today: string) => new Date(Date.parse(`${today}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

/** True when a sale starts today or ended yesterday: a published copy of the site needs its prices refreshed. */
export const saleChangesToday = (shop: Pick<ShopSettings, "sales"> | null | undefined, today = shopToday()) =>
  (shop?.sales ?? []).some((s) => s.active && (s.starts === today || (s.ends && s.ends === yesterday(today))));

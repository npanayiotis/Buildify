import type { PricePoint, Sale, ShopSettings } from "@/lib/db/schema";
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

/* ---------------------------------------------------------------------------------------------------------------
 * Prior price (EU Price Indication Directive, Art. 6a): a price reduction must show, as the "was" price, the lowest
 * price the shop charged in the 30 days before the reduction started. Each product keeps a short log of its selling
 * price (change points), written whenever prices or sales change and once a day by the cron.
 * ------------------------------------------------------------------------------------------------------------- */

const DAY = 86_400_000;
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The sale that gives a product its discount today (the biggest one), with the day its reduction started. */
export function bestSale(shop: Pick<ShopSettings, "sales"> | null | undefined, product: { id: string; category: string }, today = shopToday()) {
  let best: { percent: number; start: string } | null = null;
  for (const s of shop?.sales ?? []) {
    if (!saleRunning(s, today) || !covers(s, product)) continue;
    const percent = Math.min(MAX_SALE_PERCENT, s.percent);
    if (!best || percent > best.percent) best = { percent, start: s.starts || s.since || today };
  }
  return best;
}

/** The lowest price in the 30 days before `start` (not counting `start` itself), or null when the log has nothing. */
export function lowestBefore(log: PricePoint[] | null | undefined, start: string) {
  const points = [...(log ?? [])].sort((a, b) => a.d.localeCompare(b.d));
  const from = addDays(start, -30);
  let low: number | null = null;
  let atFrom: number | null = null;
  for (const pt of points) {
    if (pt.d <= from) atFrom = pt.p; // the price in force when the window opens
    else if (pt.d < start) low = low === null ? pt.p : Math.min(low, pt.p);
  }
  if (atFrom !== null) low = low === null ? atFrom : Math.min(low, atFrom);
  return low;
}

/** Adds today's selling price to a log if it changed, keeping ~60 days (plus the point in force before them). */
export function withPrice(log: PricePoint[] | null | undefined, price: number, today = shopToday()) {
  const points = [...(log ?? [])].sort((a, b) => a.d.localeCompare(b.d));
  const last = points[points.length - 1];
  if (last && last.p === price) return points;
  if (last && last.d === today) points[points.length - 1] = { d: today, p: price };
  else points.push({ d: today, p: price });
  const cutoff = addDays(today, -60);
  const firstKept = points.findIndex((pt) => pt.d >= cutoff);
  return firstKept > 0 ? points.slice(firstKept - 1) : points;
}

type PricedProduct = { id: string; category: string; price: number; comparePrice: number | null; priceLog?: PricePoint[] | null };

/**
 * What the shop shows for a product: the price to pay and, only when it is a genuine reduction, the crossed-out
 * "was" price (the lowest of the previous 30 days). `base` is the regular price (the lowest variant for products
 * with variants). Without any price history yet, the regular price stands in for the history.
 */
export function shownPrice(shop: Pick<ShopSettings, "sales"> | null | undefined, p: PricedProduct, base: number, today = shopToday()) {
  const sale = bestSale(shop, p, today);
  const price = discounted(base, sale?.percent ?? 0);
  const log = p.priceLog ?? [];
  let was: number | null = null;
  if (sale) {
    was = log.length ? lowestBefore(log, sale.start) : base;
    if (was === null) was = base;
  } else if (p.comparePrice && p.comparePrice > price) {
    // A crossed-out price the owner typed in: allowed only up to the lowest price of the 30 days before the current
    // price took effect, so it can't make a reduction look bigger than it is.
    const since = [...log].sort((a, b) => a.d.localeCompare(b.d)).filter((pt) => pt.p === price).pop()?.d;
    const low = since ? lowestBefore(log, since) : null;
    was = log.length ? (low === null ? null : Math.min(p.comparePrice, low)) : p.comparePrice;
  }
  return { price, percent: sale?.percent ?? 0, comparePrice: was !== null && was > price ? was : null };
}

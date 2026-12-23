import type { Coupon, ShippingRate, ShopSettings } from "@/lib/db/schema";

export const DEFAULT_SHOP: ShopSettings = {
  currency: "EUR",
  shippingFee: 400,
  freeShippingOver: 5000,
  delivery: true,
  pickup: true,
  cod: true,
  card: false,
  shippingRates: [],
  coupons: [],
  business: { vatRate: 0 },
};

export function normalizeShop(s: Partial<ShopSettings> | null | undefined): ShopSettings {
  return { ...DEFAULT_SHOP, ...s, shippingRates: s?.shippingRates ?? [], coupons: s?.coupons ?? [], sales: s?.sales ?? [], business: { ...DEFAULT_SHOP.business, ...s?.business } };
}

export function formatMoney(cents: number, currency = "EUR", lang: "el" | "en" | "ru" = "el") {
  return new Intl.NumberFormat(lang === "el" ? "el-GR" : lang === "ru" ? "ru-RU" : "en-IE", { style: "currency", currency }).format(cents / 100);
}

/** "12,50" or "12.50" -> 1250 */
export function parseMoney(input: string) {
  const n = Number(String(input).trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

/** The delivery options the owner set. Without any, the single fee and free-over threshold. */
export function shippingRates(shop: ShopSettings): ShippingRate[] {
  if (shop.shippingRates?.length) return shop.shippingRates;
  return [{ id: "standard", name: "", price: shop.shippingFee, freeOver: shop.freeShippingOver }];
}

export function shippingFor(shop: ShopSettings, subtotal: number, fulfilment: "delivery" | "pickup", rateId?: string | null) {
  if (fulfilment === "pickup") return { cost: 0, rate: null as ShippingRate | null };
  const rates = shippingRates(shop);
  const rate = rates.find((r) => r.id === rateId) ?? rates[0];
  const cost = rate.freeOver > 0 && subtotal >= rate.freeOver ? 0 : rate.price;
  return { cost, rate };
}

export type CouponResult = { ok: true; coupon: Coupon; discount: number } | { ok: false; reason: "unknown" | "expired" | "min" | "used_up" };

/** Checks a coupon code against the subtotal (cents). `used` = orders that already used it. */
export function applyCoupon(shop: ShopSettings, code: string, subtotal: number, used: number, today: string): CouponResult {
  const c = (shop.coupons ?? []).find((x) => x.active && x.code === code.trim().toUpperCase());
  if (!c) return { ok: false, reason: "unknown" };
  if (c.expires && today > c.expires) return { ok: false, reason: "expired" };
  if (c.maxUses > 0 && used >= c.maxUses) return { ok: false, reason: "used_up" };
  if (c.minSubtotal > 0 && subtotal < c.minSubtotal) return { ok: false, reason: "min" };
  const discount = c.type === "percent" ? Math.round((subtotal * Math.min(100, c.value)) / 100) : Math.min(subtotal, c.value);
  return { ok: true, coupon: c, discount };
}

/** VAT contained in a VAT-inclusive amount, e.g. 19% of €11.90 -> €1.90. */
export const vatIncluded = (gross: number, rate: number) => (rate > 0 ? Math.round(gross - gross / (1 + rate / 100)) : 0);

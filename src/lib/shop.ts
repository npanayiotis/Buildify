import type { ShopSettings } from "@/lib/db/schema";

export const DEFAULT_SHOP: ShopSettings = {
  currency: "EUR",
  shippingFee: 400,
  freeShippingOver: 5000,
  delivery: true,
  pickup: true,
  cod: true,
  card: false,
};

export function normalizeShop(s: Partial<ShopSettings> | null | undefined): ShopSettings {
  return { ...DEFAULT_SHOP, ...s };
}

export function formatMoney(cents: number, currency = "EUR", lang: "el" | "en" = "el") {
  return new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-IE", { style: "currency", currency }).format(cents / 100);
}

/** "12,50" or "12.50" -> 1250 */
export function parseMoney(input: string) {
  const n = Number(String(input).trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

export function shippingFor(shop: ShopSettings, subtotal: number, fulfilment: "delivery" | "pickup") {
  if (fulfilment === "pickup") return 0;
  if (shop.freeShippingOver > 0 && subtotal >= shop.freeShippingOver) return 0;
  return shop.shippingFee;
}

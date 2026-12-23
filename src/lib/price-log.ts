import { eq } from "drizzle-orm";
import { db, products, sites } from "@/lib/db";
import type { ShopSettings } from "@/lib/db/schema";
import { hasVariants, variantPrice } from "@/lib/product";
import { addDays, discounted, salePercent, shopToday, withPrice } from "@/lib/sales";
import { normalizeShop } from "@/lib/shop";

/**
 * Writes today's selling price of every product of a site into its price log, so sales can show the lowest price
 * of the previous 30 days. Called after the owner changes prices or sales, and once a day by the cron.
 * `shop` lets a caller pass the settings it just saved; otherwise they are read from the site.
 * Call it with `before: true` just before changing prices or sales, and again (without) right after.
 */
export async function recordPrices(siteId: string, shop?: ShopSettings | null, opts: { before?: boolean } = {}) {
  const today = shopToday();
  let settings = shop;
  if (settings === undefined) {
    const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId), columns: { shop: true } });
    settings = site?.shop ? normalizeShop(site.shop) : null;
  }
  const rows = await db.select().from(products).where(eq(products.siteId, siteId));
  for (const p of rows) {
    const base = hasVariants(p) ? Math.min(...p.variants.map((v) => variantPrice(p, v))) : p.price;
    const price = discounted(base, salePercent(settings, p, today));
    // Right before a change, a product with no history yet gets the price it had until now, dated yesterday
    // (it was in force at least then), so the change itself doesn't erase the previous price.
    const seeded = opts.before && !(p.priceLog ?? []).length && p.createdAt.getTime() < Date.now() - 86_400_000 ? [{ d: addDays(today, -1), p: price }] : p.priceLog;
    const log = withPrice(seeded, price, today);
    if (JSON.stringify(log) !== JSON.stringify(p.priceLog ?? [])) await db.update(products).set({ priceLog: log }).where(eq(products.id, p.id));
  }
}

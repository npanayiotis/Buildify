import type { Product, ProductVariant } from "@/lib/db/schema";

/** "M / Μαύρο" for a variant, in the order of the product's options. */
export function variantLabel(product: Pick<Product, "options">, v: ProductVariant) {
  return product.options.map((o) => v.values[o.name]).filter(Boolean).join(" / ");
}

export const variantPrice = (product: Pick<Product, "price">, v: ProductVariant) => v.price ?? product.price;

export const hasVariants = (p: Pick<Product, "options" | "variants">) => p.options.length > 0 && p.variants.length > 0;

export function isSoldOut(p: Pick<Product, "stock" | "options" | "variants">) {
  if (hasVariants(p)) return p.variants.every((v) => v.stock !== null && v.stock <= 0);
  return p.stock !== null && p.stock <= 0;
}

/** All combinations of the option values, keeping existing variants (stock, price, sku) where they match. */
export function buildVariants(options: Product["options"], existing: ProductVariant[]): ProductVariant[] {
  const clean = options.filter((o) => o.name.trim() && o.values.length);
  if (!clean.length) return [];
  let combos: Record<string, string>[] = [{}];
  for (const o of clean) combos = combos.flatMap((c) => o.values.map((v) => ({ ...c, [o.name]: v })));
  const key = (vals: Record<string, string>) => clean.map((o) => vals[o.name]).join("\u0000");
  const byKey = new Map(existing.map((v) => [key(v.values), v]));
  return combos.slice(0, 100).map((values, i) => {
    const prev = byKey.get(key(values));
    return prev ? { ...prev, values } : { id: `v${Date.now().toString(36)}${i}`, values, price: null, stock: null, sku: "" };
  });
}

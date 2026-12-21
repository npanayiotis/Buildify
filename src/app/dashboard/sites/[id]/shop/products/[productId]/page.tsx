import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { PlanLock } from "@/components/dashboard-bits";
import { requireUser } from "@/lib/auth";
import { db, products } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { normalizeShop } from "@/lib/shop";
import { getOwnedSite } from "@/lib/sites";
import { ProductForm } from "./form";

export default async function ProductPage({ params }: { params: Promise<{ id: string; productId: string }> }) {
  const { id, productId } = await params;
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, id);
  if (!planFor(site.plan).shop) return <PlanLock siteId={site.id} title="E-shop" text={t("Το e-shop υπάρχει στο πακέτο Business.")} />;
  const product = productId === "new" ? null : await db.query.products.findFirst({ where: and(eq(products.id, productId), eq(products.siteId, site.id)) });
  if (productId !== "new" && !product) notFound();
  const money = (c: number | null) => (c === null ? "" : (c / 100).toFixed(2));
  return (
    <div className="space-y-6">
      <Link href={`/dashboard/sites/${site.id}/shop`} className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> E-shop
      </Link>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">{product ? t("Επεξεργασία προϊόντος") : t("Νέο προϊόν")}</h1>
      <ProductForm
        siteId={site.id}
        currency={normalizeShop(site.shop).currency}
        product={
          product
            ? {
                id: product.id,
                name: product.name,
                description: product.description,
                category: product.category,
                price: money(product.price),
                comparePrice: money(product.comparePrice),
                stock: product.stock === null ? "" : String(product.stock),
                images: product.images,
                active: product.active,
                options: product.options,
                variants: product.variants,
              }
            : null
        }
      />
    </div>
  );
}

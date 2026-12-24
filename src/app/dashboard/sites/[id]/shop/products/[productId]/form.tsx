"use client";

import { useActionState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { ImagesField, fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Button, Card, Label } from "@/components/ui";
import type { ProductOption, ProductVariant } from "@/lib/db/schema";
import { deleteProduct, saveProduct } from "../../actions";
import { VariantsEditor } from "./variants";

type ProductView = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  comparePrice: string;
  stock: string;
  images: string[];
  active: boolean;
  options: ProductOption[];
  variants: ProductVariant[];
};

export function ProductForm({ siteId, product, currency }: { siteId: string; product: ProductView | null; currency: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveProduct.bind(null, siteId, product?.id ?? null), undefined);
  return (
    <form action={action} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="space-y-4 p-6">
        <div>
          <Label htmlFor="name">{t("Όνομα")}</Label>
          <input id="name" name="name" required defaultValue={product?.name} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="description">{t("Περιγραφή")}</Label>
          <textarea id="description" name="description" rows={4} defaultValue={product?.description} className={fieldClass} />
        </div>
        <div>
          <Label>{t("Φωτογραφίες")}</Label>
          <ImagesField name="images" defaultValue={product?.images} />
        </div>
      </Card>
      <Card className="p-6 lg:col-start-1">
        <VariantsEditor initialOptions={product?.options ?? []} initialVariants={product?.variants ?? []} />
      </Card>
      <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Card className="space-y-4 p-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="price">{t("Τιμή")} ({currency})</Label>
              <input id="price" name="price" required inputMode="decimal" defaultValue={product?.price} placeholder="12.50" className={fieldClass} />
            </div>
            <div>
              <Label htmlFor="comparePrice">{t("Αρχική τιμή")}</Label>
              <input id="comparePrice" name="comparePrice" inputMode="decimal" defaultValue={product?.comparePrice} placeholder={t("προαιρετικό")} aria-describedby="comparePrice-help" className={fieldClass} />
            </div>
          </div>
          <p id="comparePrice-help" className="-mt-2 text-xs text-white/45">
            {t("Η αρχική τιμή φαίνεται διαγραμμένη μόνο αν είναι πραγματική: ο νόμος ζητά να μην είναι πάνω από τη χαμηλότερη τιμή των τελευταίων 30 ημερών, και η σελίδα το ελέγχει μόνη της.")}
          </p>
          <div>
            <Label htmlFor="stock">{t("Απόθεμα")}</Label>
            <input id="stock" name="stock" type="number" min={0} defaultValue={product?.stock} placeholder={t("κενό = χωρίς όριο")} className={fieldClass} />
            <p className="mt-1 text-xs text-white/45">{t("Αν έχει παραλλαγές, το απόθεμα μετράει ανά παραλλαγή.")}</p>
          </div>
          <div>
            <Label htmlFor="category">{t("Κατηγορία")}</Label>
            <input id="category" name="category" defaultValue={product?.category} className={fieldClass} />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-4 w-4 accent-purple-500" />
            {t("Εμφανίζεται στο κατάστημα")}
          </label>
          <Button disabled={pending} className="w-full">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Αποθήκευση")}
          </Button>
          {state?.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
        </Card>
        {product ? (
          <button
            type="button"
            onClick={() => confirm(t("Διαγραφή του προϊόντος;")) && deleteProduct(siteId, product.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" /> {t("Διαγραφή προϊόντος")}
          </button>
        ) : null}
      </div>
    </form>
  );
}

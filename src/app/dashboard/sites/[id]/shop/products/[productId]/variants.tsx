"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Label } from "@/components/ui";
import type { ProductOption, ProductVariant } from "@/lib/db/schema";
import { buildVariants } from "@/lib/product";

type Row = { id: string; values: Record<string, string>; price: string; stock: string; sku: string };

const toRows = (vs: ProductVariant[]): Row[] =>
  vs.map((v) => ({ id: v.id, values: v.values, price: v.price === null ? "" : (v.price / 100).toFixed(2), stock: v.stock === null ? "" : String(v.stock), sku: v.sku }));

/**
 * Options (e.g. Size: S, M, L / Colour: Black, White) and one row per combination with its own stock and price.
 * Everything is sent to the server as JSON in a hidden field; the server checks it again.
 */
export function VariantsEditor({ initialOptions, initialVariants }: { initialOptions: ProductOption[]; initialVariants: ProductVariant[] }) {
  const t = useT();
  const [options, setOptions] = useState<{ name: string; values: string }[]>(initialOptions.map((o) => ({ name: o.name, values: o.values.join(", ") })));
  const [rows, setRows] = useState<Row[]>(toRows(initialVariants));

  const parsed = (opts: typeof options): ProductOption[] =>
    opts.map((o) => ({ name: o.name.trim(), values: [...new Set(o.values.split(",").map((v) => v.trim()).filter(Boolean))] })).filter((o) => o.name && o.values.length);

  function regenerate(next: typeof options) {
    setOptions(next);
    const existing: ProductVariant[] = rows.map((r) => ({ id: r.id, values: r.values, price: null, stock: null, sku: r.sku }));
    const built = buildVariants(parsed(next), existing);
    setRows(built.map((v) => rows.find((r) => r.id === v.id) ? { ...rows.find((r) => r.id === v.id)!, values: v.values } : toRows([v])[0]));
  }
  const setRow = (id: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const opts = parsed(options);
  const payload = JSON.stringify({ options: opts, variants: rows });

  return (
    <div className="space-y-4">
      <input type="hidden" name="variants" value={payload} />
      <div>
        <p className="font-semibold">{t("Παραλλαγές")}</p>
        <p className="text-sm text-white/55">{t("Για προϊόντα με μέγεθος, χρώμα κ.λπ. Κάθε συνδυασμός έχει δικό του απόθεμα και, αν θέλετε, δική του τιμή.")}</p>
      </div>
      {options.map((o, i) => (
        <div key={i} className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
          <div>
            <Label htmlFor={`opt-name-${i}`}>{t("Επιλογή")}</Label>
            <input
              id={`opt-name-${i}`}
              value={o.name}
              placeholder={t("π.χ. Μέγεθος")}
              onChange={(e) => setOptions(options.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))}
              onBlur={() => regenerate(options)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor={`opt-values-${i}`}>{t("Τιμές (χωρισμένες με κόμμα)")}</Label>
            <input
              id={`opt-values-${i}`}
              value={o.values}
              placeholder={t("π.χ. S, M, L, XL")}
              onChange={(e) => setOptions(options.map((x, k) => (k === i ? { ...x, values: e.target.value } : x)))}
              onBlur={() => regenerate(options)}
              className={fieldClass}
            />
          </div>
          <button type="button" aria-label={t("Αφαίρεση επιλογής")} onClick={() => regenerate(options.filter((_, k) => k !== i))} className="rounded-lg p-2.5 text-red-300 hover:bg-red-500/10">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {options.length < 3 ? (
        <button type="button" onClick={() => setOptions([...options, { name: "", values: "" }])} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-violet-deep ring-1 ring-white/15 hover:bg-white/5">
          <Plus className="h-4 w-4" /> {t("Προσθήκη επιλογής")}
        </button>
      ) : null}

      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-white/50">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">{t("Συνδυασμός")}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{t("Τιμή")}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{t("Απόθεμα")}</th>
                <th scope="col" className="py-2 font-medium">SKU</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => {
                const label = opts.map((o) => r.values[o.name]).filter(Boolean).join(" / ");
                return (
                  <tr key={r.id}>
                    <td className="py-2 pr-3 font-medium">{label}</td>
                    <td className="py-2 pr-3">
                      <input aria-label={`${t("Τιμή")} ${label}`} inputMode="decimal" value={r.price} placeholder={t("ίδια")} onChange={(e) => setRow(r.id, { price: e.target.value })} className={fieldClass + " w-24"} />
                    </td>
                    <td className="py-2 pr-3">
                      <input aria-label={`${t("Απόθεμα")} ${label}`} type="number" min={0} value={r.stock} placeholder="∞" onChange={(e) => setRow(r.id, { stock: e.target.value })} className={fieldClass + " w-24"} />
                    </td>
                    <td className="py-2">
                      <input aria-label={`SKU ${label}`} value={r.sku} onChange={(e) => setRow(r.id, { sku: e.target.value })} className={fieldClass + " w-28"} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-white/45">{t("Κενή τιμή = η βασική τιμή του προϊόντος. Κενό απόθεμα = χωρίς όριο.")}</p>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useActionState, useMemo, useState } from "react";
import { BadgePercent, Plus, Tags, Trash2 } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Badge, Button, Card } from "@/components/ui";
import { changePrices, saveSales } from "./actions";

export type SaleRow = {
  id: string;
  name: string;
  percent: string;
  scope: "all" | "category" | "products";
  category: string;
  productIds: string[];
  starts: string;
  ends: string;
  active: boolean;
};
type ProductLite = { id: string; name: string; category: string; price: number };

const small = "mt-1 w-full rounded-lg bg-white/5 px-3 py-2 text-sm ring-1 ring-white/15 focus:outline-none focus:ring-2 focus:ring-violet-brand";

function statusOf(s: SaleRow, today: string): { label: string; color: "green" | "yellow" | "gray" } {
  if (!s.active) return { label: "Ανενεργή", color: "gray" };
  if (s.ends && today > s.ends) return { label: "Έληξε", color: "gray" };
  if (s.starts && today < s.starts) return { label: "Ξεκινά {date}", color: "yellow" };
  return { label: "Τρέχει τώρα", color: "green" };
}

const niceDate = (d: string, lang: string) =>
  d ? new Intl.DateTimeFormat(lang === "el" ? "el-GR" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00`)) : "";

/** The shop's sales: a percentage off everything, a category or chosen products, for as long as the owner wants. */
export function SalesForm({ siteId, initial, categories, products, today, lang }: { siteId: string; initial: SaleRow[]; categories: string[]; products: ProductLite[]; today: string; lang: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveSales.bind(null, siteId), undefined);
  const [sales, setSales] = useState<SaleRow[]>(initial);
  const [find, setFind] = useState<Record<number, string>>({});
  const set = (i: number, p: Partial<SaleRow>) => setSales((ss) => ss.map((s, k) => (k === i ? { ...s, ...p } : s)));
  const add = () =>
    setSales((ss) => [...ss, { id: "", name: "", percent: "20", scope: "all", category: categories[0] ?? "", productIds: [], starts: "", ends: "", active: true }]);

  return (
    <form action={action}>
      <input type="hidden" name="sales" value={JSON.stringify(sales)} />
      <Card className="p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <BadgePercent className="h-5 w-5 text-violet-brand" aria-hidden /> {t("Προσφορές")}
        </h2>
        <p className="mb-4 mt-1 text-sm text-white/60">
          {t("Μειώστε τις τιμές για όσο θέλετε, χωρίς να αλλάξετε τα προϊόντα. Οι πελάτες βλέπουν τη νέα τιμή και, διαγραμμένη, τη χαμηλότερη τιμή των τελευταίων 30 ημερών, όπως ορίζει ο νόμος. Το ταμείο χρεώνει την τιμή της προσφοράς και, όταν λήξει, οι τιμές γυρίζουν μόνες τους.")}
        </p>

        {sales.length === 0 ? <p className="rounded-xl bg-white/[0.03] px-4 py-5 text-sm text-white/60">{t("Δεν έχετε προσφορές ακόμα.")}</p> : null}
        <div className="space-y-3">
          {sales.map((s, i) => {
            const st = statusOf(s, today);
            const q = (find[i] ?? "").toLowerCase();
            const list = products.filter((p) => !q || p.name.toLowerCase().includes(q));
            return (
              <fieldset key={i} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/10">
                <legend className="sr-only">{s.name || t("Προσφορά {n}", { n: i + 1 })}</legend>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge color={st.color}>{t(st.label, { date: niceDate(s.starts, lang) })}</Badge>
                  <button type="button" onClick={() => setSales(sales.filter((_, k) => k !== i))} className="inline-flex items-center gap-1 text-xs text-red-300 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t("Αφαίρεση")}
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_8rem]">
                  <label className="text-xs text-white/60">
                    {t("Όνομα (για εσάς)")}
                    <input value={s.name} onChange={(e) => set(i, { name: e.target.value })} placeholder={t("π.χ. Χριστουγεννιάτικες προσφορές")} className={small} />
                  </label>
                  <label className="text-xs text-white/60">
                    {t("Έκπτωση")}
                    <span className="relative block">
                      <input value={s.percent} onChange={(e) => set(i, { percent: e.target.value.replace(/[^0-9]/g, "").slice(0, 2) })} inputMode="numeric" className={small + " pr-8"} />
                      <span className="pointer-events-none absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-sm text-white/60">%</span>
                    </span>
                  </label>
                </div>

                <div className="mt-3" role="radiogroup" aria-label={t("Σε ποια προϊόντα")}>
                  <p className="text-xs text-white/60">{t("Σε ποια προϊόντα")}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {(
                      [
                        ["all", "Όλα τα προϊόντα"],
                        ["category", "Μία κατηγορία"],
                        ["products", "Επιλεγμένα προϊόντα"],
                      ] as const
                    ).map(([v, label]) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={s.scope === v}
                        disabled={v === "category" && !categories.length}
                        onClick={() => set(i, { scope: v })}
                        className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition disabled:opacity-40 ${s.scope === v ? "bg-navy text-snow ring-navy" : "ring-white/15 hover:bg-white/5"}`}
                      >
                        {t(label)}
                      </button>
                    ))}
                  </div>
                  {s.scope === "category" ? (
                    <select value={s.category} onChange={(e) => set(i, { category: e.target.value })} className={small + " max-w-xs"} aria-label={t("Κατηγορία")}>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  ) : null}
                  {s.scope === "products" ? (
                    <div className="mt-2 rounded-lg ring-1 ring-white/10">
                      <input value={find[i] ?? ""} onChange={(e) => setFind({ ...find, [i]: e.target.value })} placeholder={t("Αναζήτηση προϊόντος")} aria-label={t("Αναζήτηση προϊόντος")} className="w-full rounded-t-lg border-b border-white/10 bg-transparent px-3 py-2 text-sm focus:outline-none" />
                      <div className="max-h-48 overflow-y-auto p-2">
                        {list.map((p) => (
                          <label key={p.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-white/5">
                            <input
                              type="checkbox"
                              checked={s.productIds.includes(p.id)}
                              onChange={(e) => set(i, { productIds: e.target.checked ? [...s.productIds, p.id] : s.productIds.filter((x) => x !== p.id) })}
                              className="accent-violet-500"
                            />
                            <span className="min-w-0 flex-1 truncate">{p.name}</span>
                            {p.category ? <span className="text-xs text-white/50">{p.category}</span> : null}
                          </label>
                        ))}
                        {!list.length ? <p className="px-2 py-1.5 text-sm text-white/60">{t("Κανένα προϊόν.")}</p> : null}
                      </div>
                      <p className="border-t border-white/10 px-3 py-1.5 text-xs text-white/60">{t("{n} επιλεγμένα", { n: s.productIds.length })}</p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs text-white/60">
                    {t("Από (προαιρετικό)")}
                    <input type="date" value={s.starts} onChange={(e) => set(i, { starts: e.target.value })} className={small} />
                  </label>
                  <label className="text-xs text-white/60">
                    {t("Έως και (προαιρετικό)")}
                    <input type="date" value={s.ends} min={s.starts || undefined} onChange={(e) => set(i, { ends: e.target.value })} className={small} />
                  </label>
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={s.active} onChange={(e) => set(i, { active: e.target.checked })} className="accent-violet-500" />
                  {t("Ενεργή")}
                  <span className="text-xs text-white/60">· {t("Χωρίς ημερομηνίες ισχύει μέχρι να την κλείσετε.")}</span>
                </label>
              </fieldset>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium ring-1 ring-white/15 hover:bg-white/5">
            <Plus className="h-4 w-4" aria-hidden /> {t("Νέα προσφορά")}
          </button>
          <Button type="submit" disabled={pending}>
            {pending ? t("Αποθήκευση...") : t("Αποθήκευση προσφορών")}
          </Button>
          {state?.ok ? <span className="text-sm text-emerald-300" role="status">✓ {t("Αποθηκεύτηκε. Οι τιμές άλλαξαν στη σελίδα σας.")}</span> : null}
          {state?.error ? <span className="text-sm text-red-300" role="alert">{state.error}</span> : null}
        </div>
        <p className="mt-3 text-xs text-white/60">{t("Αν ένα προϊόν είναι σε δύο προσφορές, ισχύει η μεγαλύτερη έκπτωση. Τα κουπόνια εφαρμόζονται επιπλέον, πάνω στην τιμή της προσφοράς.")}</p>
      </Card>
    </form>
  );
}

/** Raise or lower many prices at once, with a preview before anything changes. */
export function PriceChangeForm({ siteId, categories, products, money }: { siteId: string; categories: string[]; products: ProductLite[]; money: { currency: string; lang: string } }) {
  const t = useT();
  const [state, action, pending] = useActionState(changePrices.bind(null, siteId), undefined);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [percent, setPercent] = useState("5");
  const [category, setCategory] = useState("");
  const [round, setRound] = useState(false);
  const fmt = (c: number) => new Intl.NumberFormat(money.lang === "el" ? "el-GR" : "en-IE", { style: "currency", currency: money.currency }).format(c / 100);
  const pct = Number(percent.replace(",", "."));
  const affected = useMemo(() => products.filter((p) => !category || p.category === category), [products, category]);
  const sample = affected[0];
  const next = (c: number) => {
    const v = c * (1 + ((direction === "down" ? -1 : 1) * pct) / 100);
    return Math.max(1, round ? Math.round(v / 10) * 10 : Math.round(v));
  };
  const valid = Number.isFinite(pct) && pct > 0 && pct <= 90 && affected.length > 0;

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(t("Να αλλάξουν οι τιμές σε {n} προϊόντα; Αλλάζουν οι κανονικές τιμές, όχι προσωρινά.", { n: affected.length }))) e.preventDefault();
      }}
    >
      <input type="hidden" name="direction" value={direction} />
      <input type="hidden" name="round" value={round ? "10" : ""} />
      <Card className="p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Tags className="h-5 w-5 text-violet-brand" aria-hidden /> {t("Αλλαγή τιμών μαζικά")}
        </h2>
        <p className="mb-4 mt-1 text-sm text-white/60">{t("Για μόνιμη αλλαγή, π.χ. όταν ανεβαίνει το κόστος. Για προσωρινή έκπτωση χρησιμοποιήστε τις «Προσφορές» πιο πάνω.")}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[auto_7rem_1fr] sm:items-end">
          <div role="radiogroup" aria-label={t("Αύξηση ή μείωση")} className="flex gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/10">
            {(
              [
                ["up", "Αύξηση"],
                ["down", "Μείωση"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" role="radio" aria-checked={direction === v} onClick={() => setDirection(v)} className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${direction === v ? "bg-navy text-snow" : "text-white/70 hover:text-white"}`}>
                {t(label)}
              </button>
            ))}
          </div>
          <label className="text-xs text-white/60">
            {t("Κατά")}
            <span className="relative block">
              <input name="percent" value={percent} onChange={(e) => setPercent(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 5))} inputMode="decimal" className={small + " pr-8"} />
              <span className="pointer-events-none absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-sm text-white/60">%</span>
            </span>
          </label>
          <label className="text-xs text-white/60">
            {t("Σε")}
            <select name="category" value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass + " mt-1"}>
              <option value="">{t("Όλα τα προϊόντα")}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {t("Κατηγορία: {name}", { name: c })}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={round} onChange={(e) => setRound(e.target.checked)} className="accent-violet-500" />
          {t("Στρογγυλοποίηση στα 10 λεπτά (π.χ. €13,17 → €13,20)")}
        </label>
        <p className="mt-4 rounded-xl bg-white/[0.03] px-4 py-3 text-sm" aria-live="polite">
          {valid && sample
            ? t("Θα αλλάξουν {n} προϊόντα. Για παράδειγμα «{name}»: {from} → {to}.", { n: affected.length, name: sample.name, from: fmt(sample.price), to: fmt(next(sample.price)) })
            : affected.length === 0
              ? t("Δεν υπάρχουν προϊόντα σε αυτή την επιλογή.")
              : t("Βάλτε ποσοστό από 0,1 έως 90%.")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" variant="secondary" disabled={pending || !valid}>
            {pending ? t("Αλλαγή...") : t("Αλλαγή τιμών")}
          </Button>
          {state?.ok ? <span className="text-sm text-emerald-300" role="status">✓ {t("Άλλαξαν οι τιμές σε {n} προϊόντα.", { n: state.changed ?? 0 })}</span> : null}
          {state?.error ? <span className="text-sm text-red-300" role="alert">{state.error}</span> : null}
        </div>
      </Card>
    </form>
  );
}

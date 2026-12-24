"use client";

import { useActionState, useState, useTransition } from "react";
import { ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Badge, Button, Card, Label } from "@/components/ui";
import type { OrderCustomer } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { connectStripe, refundOrder, saveShopExtras, saveShopSettings, setOrderStatus } from "./actions";

type OrderView = {
  id: string;
  number: number;
  date: string;
  total: string;
  shipping: string;
  status: string;
  payment: string;
  fulfilment: string;
  customer: OrderCustomer;
  items: { name: string; qty: number; total: string }[];
  discount: string | null;
  couponCode: string | null;
  shippingMethod: string | null;
  vat: string | null;
  refunded: string | null;
  refundable: string; // amount still refundable, "12.50"
  platformFee: string | null; // Syrvane's 1% on a card payment
  receiptUrl: string;
  /** The buyer withdrew from the order through the site's withdrawal function. */
  withdrawal: { date: string; note: string } | null;
};

const STATUSES = ["new", "paid", "shipped", "completed", "cancelled"] as const;

export function OrderRow({ siteId, order, canRefund }: { siteId: string; order: OrderView; canRefund: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const label: Record<string, string> = {
    pending_payment: t("Αναμονή πληρωμής"),
    new: t("Νέα"),
    paid: t("Πληρωμένη"),
    shipped: order.fulfilment === "pickup" ? t("Έτοιμη για παραλαβή") : t("Στάλθηκε"),
    completed: t("Ολοκληρώθηκε"),
    cancelled: t("Ακυρώθηκε"),
    refunded: t("Επιστράφηκαν τα χρήματα"),
  };
  const color = ({ pending_payment: "gray", new: "blue", paid: "green", shipped: "yellow", completed: "gray", cancelled: "red", refunded: "red" } as const)[order.status as "new"] ?? "gray";
  const c = order.customer;
  return (
    <div className="py-3">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 text-left">
        <span className="w-16 font-mono font-semibold">#{order.number}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{c.name}</span>
          <span className="block text-sm text-white/50">
            {order.date} · {order.payment === "card" ? t("Κάρτα") : t("Αντικαταβολή")} · {order.fulfilment === "pickup" ? t("Παραλαβή") : t("Αποστολή")}
          </span>
        </span>
        <span className="font-semibold">{order.total}</span>
        {order.withdrawal ? <Badge color="red">{t("Υπαναχώρηση")}</Badge> : null}
        <Badge color={color}>{label[order.status] ?? order.status}</Badge>
        <ChevronDown className={cn("h-4 w-4 text-white/40 transition", open && "rotate-180")} />
      </button>
      {open && order.withdrawal ? (
        <p className="mt-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-100 ring-1 ring-red-400/25">
          {t("Ο πελάτης υπαναχώρησε από την παραγγελία στις {date}.", { date: order.withdrawal.date })}
          {order.withdrawal.note ? ` ${t("Σημείωση: {note}", { note: order.withdrawal.note })}` : ""}{" "}
          {t("Επιστρέψτε τα χρήματα μέσα σε 14 ημέρες, αφού πάρετε πίσω τα προϊόντα ή απόδειξη ότι στάλθηκαν.")}
        </p>
      ) : null}
      {open ? (
        <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl bg-white/[0.03] p-4 text-sm sm:grid-cols-2">
          <div className="space-y-1">
            {order.items.map((i, k) => (
              <div key={k} className="flex justify-between gap-3">
                <span>
                  {i.qty} × {i.name}
                </span>
                <span>{i.total}</span>
              </div>
            ))}
            {order.discount ? (
              <div className="flex justify-between gap-3 text-emerald-300">
                <span>
                  {t("Έκπτωση")} {order.couponCode ? `(${order.couponCode})` : ""}
                </span>
                <span>−{order.discount}</span>
              </div>
            ) : null}
            <div className="flex justify-between gap-3 text-white/55">
              <span>{order.shippingMethod || t("Μεταφορικά")}</span>
              <span>{order.shipping}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-white/10 pt-1 font-semibold">
              <span>{t("Σύνολο")}</span>
              <span>{order.total}</span>
            </div>
            {order.vat ? (
              <div className="flex justify-between gap-3 text-xs text-white/45">
                <span>{t("Περιλαμβάνεται ΦΠΑ")}</span>
                <span>{order.vat}</span>
              </div>
            ) : null}
            {order.refunded ? (
              <div className="flex justify-between gap-3 text-red-300">
                <span>{t("Επιστράφηκαν")}</span>
                <span>−{order.refunded}</span>
              </div>
            ) : null}
            {order.platformFee ? (
              <div className="flex justify-between gap-3 text-xs text-white/45">
                <span>{t("Προμήθεια Syrvane")}</span>
                <span>−{order.platformFee}</span>
              </div>
            ) : null}
            <a href={order.receiptUrl} target="_blank" rel="noopener" className="inline-block pt-2 text-xs font-semibold text-violet-deep hover:underline">
              {t("Απόδειξη")} ↗
            </a>
          </div>
          <div className="space-y-1 text-white/75">
            <p>
              <a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a>
              {c.phone ? <> · <a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a></> : null}
            </p>
            {c.address ? <p>{[c.address, c.city, c.postcode].filter(Boolean).join(", ")}</p> : null}
            {c.notes ? <p className="italic">“{c.notes}”</p> : null}
            <div className="flex items-center gap-2 pt-2">
              <span className="text-white/50">{t("Κατάσταση:")}</span>
              <span className="sr-only">{t("Ο πελάτης ενημερώνεται με email όταν αλλάζει η κατάσταση.")}</span>
              <select
                disabled={pending}
                value={order.status === "pending_payment" ? "" : order.status}
                onChange={(e) => start(() => setOrderStatus(siteId, order.id, e.target.value as (typeof STATUSES)[number]))}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1"
              >
                {order.status === "pending_payment" ? <option value="" className="bg-neutral-900">{label.pending_payment}</option> : null}
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-neutral-900">
                    {label[s]}
                  </option>
                ))}
              </select>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            </div>
            <p className="text-xs text-white/40">{t("Ο πελάτης ενημερώνεται με email όταν αλλάζει η κατάσταση.")}</p>
            {canRefund && Number(order.refundable) > 0 && order.status !== "pending_payment" ? <RefundBox siteId={siteId} order={order} /> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RefundBox({ siteId, order }: { siteId: string; order: OrderView }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(order.refundable);
  const [restock, setRestock] = useState(true);
  const [msg, setMsg] = useState<{ error?: string; ok?: boolean } | undefined>();
  const [pending, start] = useTransition();
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 text-xs font-semibold text-red-300 hover:underline">
        {t("Επιστροφή χρημάτων…")}
      </button>
    );
  return (
    <div className="mt-3 space-y-2 rounded-lg bg-red-500/5 p-3 ring-1 ring-red-400/20">
      <p className="text-xs text-white/60">
        {order.payment === "card"
          ? t("Τα χρήματα επιστρέφονται στην κάρτα του πελάτη από τον δικό σας λογαριασμό Stripe.")
          : t("Η πληρωμή έγινε με μετρητά: εδώ καταγράφεται μόνο η επιστροφή. Δώστε τα χρήματα στον πελάτη.")}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs text-white/60" htmlFor={`refund-${order.id}`}>
          {t("Ποσό")}
        </label>
        <input id={`refund-${order.id}`} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="w-24 rounded-lg border border-white/10 bg-white/5 px-2 py-1" />
        <label className="flex items-center gap-1.5 text-xs">
          <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} className="accent-purple-500" />
          {t("Επιστροφή των ειδών στο απόθεμα")}
        </label>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-sm"
          disabled={pending}
          onClick={() => {
            if (!confirm(t("Επιστροφή {amount} στον πελάτη; Δεν αναιρείται.", { amount }))) return;
            start(async () => setMsg(await refundOrder(siteId, order.id, amount, restock)));
          }}
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Επιστροφή χρημάτων")}
        </Button>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-white/50 hover:underline">
          {t("Άκυρο")}
        </button>
      </div>
      {msg?.error ? <p className="text-xs text-red-300">{msg.error}</p> : null}
      {msg?.ok ? <p className="text-xs text-emerald-300">{t("Έγινε. Ο πελάτης ενημερώθηκε με email.")}</p> : null}
    </div>
  );
}

export function ConnectStripeButton({ siteId, resume }: { siteId: string; resume: boolean }) {
  const t = useT();
  const [pending, start] = useTransition();
  return (
    <Button disabled={pending} onClick={() => start(() => connectStripe(siteId))}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {resume ? t("Συνέχεια εγγραφής στο Stripe") : t("Σύνδεση με Stripe")}
    </Button>
  );
}

type SettingsView = {
  currency: string;
  shippingFee: string;
  freeShippingOver: string;
  delivery: boolean;
  pickup: boolean;
  cod: boolean;
  card: boolean;
  cardAvailable: boolean;
};

export function ShopSettingsForm({ siteId, initial }: { siteId: string; initial: SettingsView }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveShopSettings.bind(null, siteId), undefined);
  const check = (name: string, label: string, def: boolean, disabled = false) => (
    <label className={cn("flex items-center gap-2 text-sm", disabled && "opacity-50")}>
      <input type="checkbox" name={name} defaultChecked={def} disabled={disabled} className="h-4 w-4 accent-purple-500" />
      {label}
    </label>
  );
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-lg font-bold">{t("Ρυθμίσεις καταστήματος")}</h2>
      <form action={action} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="currency">{t("Νόμισμα")}</Label>
            <select id="currency" name="currency" defaultValue={initial.currency} className={fieldClass}>
              {["EUR", "GBP", "USD"].map((c) => (
                <option key={c} value={c} className="bg-neutral-900">
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="shippingFee">{t("Μεταφορικά")}</Label>
            <input id="shippingFee" name="shippingFee" inputMode="decimal" defaultValue={initial.shippingFee} className={fieldClass} />
          </div>
          <div>
            <Label htmlFor="freeShippingOver">{t("Δωρεάν μεταφορικά από (0 = ποτέ)")}</Label>
            <input id="freeShippingOver" name="freeShippingOver" inputMode="decimal" defaultValue={initial.freeShippingOver} className={fieldClass} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-white/80">{t("Παράδοση")}</p>
            {check("delivery", t("Αποστολή στη διεύθυνση του πελάτη"), initial.delivery)}
            {check("pickup", t("Παραλαβή από το κατάστημα"), initial.pickup)}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-white/80">{t("Πληρωμή")}</p>
            {check("cod", t("Αντικαταβολή / πληρωμή στο κατάστημα"), initial.cod)}
            {check("card", t("Κάρτα (μέσω Stripe)"), initial.card && initial.cardAvailable, !initial.cardAvailable)}
            {!initial.cardAvailable ? <p className="text-xs text-white/45">{t("Συνδέστε πρώτα το Stripe παραπάνω.")}</p> : null}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Αποθήκευση")}
          </Button>
          {state?.ok ? <span className="text-sm text-emerald-300">{t("Αποθηκεύτηκε.")}</span> : null}
          {state?.error ? <span className="text-sm text-red-300">{state.error}</span> : null}
        </div>
      </form>
    </Card>
  );
}

type RateRow = { id: string; name: string; price: string; freeOver: string };
type CouponRow = { code: string; type: "percent" | "fixed"; value: string; minSubtotal: string; expires: string; maxUses: string; active: boolean; used: number };
type ExtrasView = { rates: RateRow[]; coupons: CouponRow[]; legalName: string; vatNumber: string; address: string; vatRate: string };

const small = "w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-sm outline-none focus:border-purple-400";

/** Shipping rates, coupons and the business details printed on receipts. */
export function ShopExtrasForm({ siteId, initial, currency }: { siteId: string; initial: ExtrasView; currency: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveShopExtras.bind(null, siteId), undefined);
  const [rates, setRates] = useState<RateRow[]>(initial.rates);
  const [coupons, setCoupons] = useState<CouponRow[]>(initial.coupons);
  const setRate = (i: number, p: Partial<RateRow>) => setRates((rs) => rs.map((r, k) => (k === i ? { ...r, ...p } : r)));
  const setCoupon = (i: number, p: Partial<CouponRow>) => setCoupons((cs) => cs.map((c, k) => (k === i ? { ...c, ...p } : c)));
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="rates" value={JSON.stringify(rates)} />
      <input type="hidden" name="coupons" value={JSON.stringify(coupons)} />

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold">{t("Τρόποι αποστολής και κόστος")}</h2>
        <p className="mb-4 mt-1 text-sm text-white/60">
          {t("Εσείς ορίζετε πόσο χρεώνετε, π.χ. «Courier Κύπρος» €4 ή «Ελλάδα» €12. Αν δεν προσθέσετε κανέναν, ισχύει το απλό κόστος μεταφορικών πιο κάτω.")}
        </p>
        <div className="space-y-2">
          {rates.map((r, i) => (
            <div key={r.id} className="grid grid-cols-[1fr_90px_120px_auto] items-end gap-2">
              <label className="text-xs text-white/55">
                {t("Όνομα")}
                <input value={r.name} onChange={(e) => setRate(i, { name: e.target.value })} placeholder={t("π.χ. Courier Κύπρος")} className={small} />
              </label>
              <label className="text-xs text-white/55">
                {t("Κόστος")} ({currency})
                <input value={r.price} onChange={(e) => setRate(i, { price: e.target.value })} inputMode="decimal" className={small} />
              </label>
              <label className="text-xs text-white/55">
                {t("Δωρεάν από")}
                <input value={r.freeOver} onChange={(e) => setRate(i, { freeOver: e.target.value })} inputMode="decimal" placeholder="0" className={small} />
              </label>
              <button type="button" aria-label={t("Αφαίρεση")} onClick={() => setRates(rates.filter((_, k) => k !== i))} className="rounded-lg p-2 text-red-300 hover:bg-red-500/10">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRates([...rates, { id: `r${Date.now().toString(36)}`, name: "", price: "0.00", freeOver: "0" }])}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-violet-deep ring-1 ring-white/15 hover:bg-white/5"
        >
          <Plus className="h-4 w-4" /> {t("Προσθήκη τρόπου αποστολής")}
        </button>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold">{t("Κουπόνια έκπτωσης")}</h2>
        <p className="mb-4 mt-1 text-sm text-white/60">{t("Ο πελάτης γράφει τον κωδικό στο καλάθι. Η έκπτωση ισχύει στα προϊόντα, όχι στα μεταφορικά.")}</p>
        <div className="space-y-3">
          {coupons.map((c, i) => (
            <div key={i} className="grid grid-cols-1 gap-2 rounded-xl bg-white/[0.03] p-3 sm:grid-cols-6 sm:items-end">
              <label className="text-xs text-white/55 sm:col-span-2">
                {t("Κωδικός κουπονιού")}
                <input value={c.code} onChange={(e) => setCoupon(i, { code: e.target.value.toUpperCase() })} placeholder="SUMMER10" className={small + " font-mono"} />
              </label>
              <label className="text-xs text-white/55">
                {t("Έκπτωση")}
                <div className="flex gap-1">
                  <input value={c.value} onChange={(e) => setCoupon(i, { value: e.target.value })} inputMode="decimal" className={small} />
                  <select value={c.type} onChange={(e) => setCoupon(i, { type: e.target.value as "percent" | "fixed" })} className={small + " w-16"} aria-label={t("Τύπος έκπτωσης")}>
                    <option value="percent" className="bg-neutral-900">%</option>
                    <option value="fixed" className="bg-neutral-900">{currency}</option>
                  </select>
                </div>
              </label>
              <label className="text-xs text-white/55">
                {t("Ελάχιστη παραγγελία")}
                <input value={c.minSubtotal} onChange={(e) => setCoupon(i, { minSubtotal: e.target.value })} inputMode="decimal" placeholder="0" className={small} />
              </label>
              <label className="text-xs text-white/55">
                {t("Λήγει")}
                <input type="date" value={c.expires} onChange={(e) => setCoupon(i, { expires: e.target.value })} className={small} />
              </label>
              <label className="text-xs text-white/55">
                {t("Μέγιστες χρήσεις")}
                <input type="number" min={0} value={c.maxUses} onChange={(e) => setCoupon(i, { maxUses: e.target.value })} placeholder="∞" className={small} />
              </label>
              <div className="flex items-center justify-between gap-3 sm:col-span-6">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={c.active} onChange={(e) => setCoupon(i, { active: e.target.checked })} className="accent-purple-500" />
                  {t("Ενεργό")}
                  <span className="text-xs text-white/45">· {t("Χρησιμοποιήθηκε {n} φορές", { n: c.used })}</span>
                </label>
                <button type="button" onClick={() => setCoupons(coupons.filter((_, k) => k !== i))} className="inline-flex items-center gap-1 text-xs text-red-300 hover:underline">
                  <Trash2 className="h-3.5 w-3.5" /> {t("Αφαίρεση")}
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCoupons([...coupons, { code: "", type: "percent", value: "10", minSubtotal: "", expires: "", maxUses: "", active: true, used: 0 }])}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-violet-deep ring-1 ring-white/15 hover:bg-white/5"
        >
          <Plus className="h-4 w-4" /> {t("Νέο κουπόνι")}
        </button>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold">{t("Στοιχεία επιχείρησης και ΦΠΑ")}</h2>
        <p className="mb-4 mt-1 text-sm text-white/60">{t("Εμφανίζονται στις αποδείξεις που λαμβάνουν οι πελάτες σας. Οι τιμές σας θεωρούνται με ΦΠΑ.")}</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="legalName">{t("Επωνυμία")}</Label>
            <input id="legalName" name="legalName" defaultValue={initial.legalName} className={fieldClass} />
          </div>
          <div>
            <Label htmlFor="vatNumber">{t("Αριθμός ΦΠΑ / ΑΦΜ")}</Label>
            <input id="vatNumber" name="vatNumber" defaultValue={initial.vatNumber} className={fieldClass} />
          </div>
          <div>
            <Label htmlFor="bizAddress">{t("Διεύθυνση έδρας")}</Label>
            <input id="bizAddress" name="bizAddress" defaultValue={initial.address} className={fieldClass} />
          </div>
          <div>
            <Label htmlFor="vatRate">{t("Συντελεστής ΦΠΑ (%)")}</Label>
            <input id="vatRate" name="vatRate" inputMode="decimal" defaultValue={initial.vatRate} placeholder={t("π.χ. 19 (0 = χωρίς ΦΠΑ)")} className={fieldClass} />
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Αποθήκευση")}
        </Button>
        {state?.ok ? <span className="text-sm text-emerald-300">{t("Αποθηκεύτηκε.")}</span> : null}
        {state?.error ? <span className="text-sm text-red-300">{state.error}</span> : null}
      </div>
    </form>
  );
}

"use client";

import { useActionState, useState, useTransition } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Badge, Button, Card, Label } from "@/components/ui";
import type { OrderCustomer } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { connectStripe, saveShopSettings, setOrderStatus } from "./actions";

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
};

const STATUSES = ["new", "paid", "shipped", "completed", "cancelled"] as const;

export function OrderRow({ siteId, order }: { siteId: string; order: OrderView }) {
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
  };
  const color = ({ pending_payment: "gray", new: "blue", paid: "green", shipped: "yellow", completed: "gray", cancelled: "red" } as const)[order.status as "new"] ?? "gray";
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
        <Badge color={color}>{label[order.status] ?? order.status}</Badge>
        <ChevronDown className={cn("h-4 w-4 text-white/40 transition", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="mt-3 grid gap-4 rounded-xl bg-white/[0.03] p-4 text-sm sm:grid-cols-2">
          <div className="space-y-1">
            {order.items.map((i, k) => (
              <div key={k} className="flex justify-between gap-3">
                <span>
                  {i.qty} × {i.name}
                </span>
                <span>{i.total}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 text-white/55">
              <span>{t("Μεταφορικά")}</span>
              <span>{order.shipping}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-white/10 pt-1 font-semibold">
              <span>{t("Σύνολο")}</span>
              <span>{order.total}</span>
            </div>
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
          </div>
        </div>
      ) : null}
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
        <div className="grid gap-4 sm:grid-cols-3">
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
        <div className="grid gap-4 sm:grid-cols-2">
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

"use client";

import { useId, useState } from "react";
import { useT } from "@/components/i18n";

type PlanOption = { id: string; name: string; monthly: number };

/**
 * "How much could I earn?": customers × plan → monthly and yearly earnings, from the real plan prices and rate.
 * An example only: earnings depend on how many customers sign up and how long they stay.
 */
export function EarningsCalculator({ plans, rate, vat }: { plans: PlanOption[]; rate: number; vat: number }) {
  const t = useT();
  const id = useId();
  const [customers, setCustomers] = useState(10);
  const [planId, setPlanId] = useState(plans[1]?.id ?? plans[0]?.id);
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  // Monthly price in cents, VAT included → commission on the amount without VAT.
  const perCustomer = (plan.monthly / (1 + vat)) * (rate / 100);
  const monthly = Math.floor((perCustomer * customers) / 100);
  const fmt = (n: number) => `€${n.toLocaleString("el-GR")}`;
  return (
    <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-6 md:p-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label htmlFor={`${id}-n`} className="text-sm font-semibold">
            {t("Πελάτες που σας φέρνουν συνδρομή")}: <span className="tabular text-violet-deep">{customers}</span>
          </label>
          <input
            id={`${id}-n`}
            type="range"
            min={1}
            max={50}
            value={customers}
            onChange={(e) => setCustomers(Number(e.target.value))}
            className="mt-3 w-full accent-violet-500"
          />
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold">{t("Πακέτο που διαλέγουν")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {plans.map((p) => (
                <label key={p.id} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm ring-1 transition ${p.id === planId ? "bg-white/15 font-semibold ring-white/40" : "ring-white/15 hover:bg-white/[0.06]"}`}>
                  <input type="radio" name={`${id}-plan`} value={p.id} checked={p.id === planId} onChange={() => setPlanId(p.id)} className="sr-only" />
                  {p.name} · €{(p.monthly / 100).toLocaleString("el-GR")}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="flex flex-col justify-center rounded-xl bg-white/[0.06] p-5 ring-1 ring-white/10" aria-live="polite">
          <p className="text-sm text-white/70">{t("Περίπου")}</p>
          <p className="tabular font-display text-4xl font-bold tracking-[-0.03em]">
            {fmt(monthly)} <span className="text-lg font-semibold text-white/70">{t("τον μήνα")}</span>
          </p>
          <p className="mt-1 text-white/80">
            {t("ή {amount} τον χρόνο", { amount: fmt(monthly * 12) })}
          </p>
        </div>
      </div>
      <p className="mt-5 text-xs leading-relaxed text-white/55">
        {t("Παράδειγμα, όχι υπόσχεση: {rate}% από την τιμή χωρίς ΦΠΑ, για όσους μήνες πληρώνει κάθε πελάτης. Τα πραγματικά κέρδη εξαρτώνται από το πόσοι γράφονται και πόσο μένουν.", { rate })}
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Crown, Headset } from "lucide-react";
import { useT } from "./i18n";
import { ButtonLink } from "./ui";

export type PricingPlan = { id: string; name: string; tagline: string; monthly: string; yearlyPerMonth: string; yearly: string; features: string[] };

/** Pricing cards on the home page: monthly / yearly switch, three plans and "built by us". */
export function PricingCards({ plans, setupFrom }: { plans: PricingPlan[]; setupFrom: string }) {
  const t = useT();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const start = (id: string) => `/signup?next=${encodeURIComponent(`/dashboard/new?plan=${id}${interval === "year" ? "&interval=year" : ""}`)}`;
  return (
    <div>
      <div className="mt-10 flex justify-center lg:justify-start">
        <div role="group" aria-label={t("Περίοδος χρέωσης")} className="inline-flex rounded-2xl bg-white/[0.07] p-1.5 ring-1 ring-white/15">
          {(["month", "year"] as const).map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={interval === i}
              onClick={() => setInterval(i)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${interval === i ? "bg-white text-neutral-900" : "text-white/80 hover:text-white"}`}
            >
              {i === "month" ? t("Μηνιαία") : t("Ετήσια")}
              {i === "year" ? <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${interval === i ? "bg-emerald-100 text-emerald-800" : "bg-emerald-400/15 text-emerald-200"}`}>{t("2 μήνες δώρο")}</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const featured = plan.id === "pro";
          const card = (
            <div className={featured ? "flex h-full flex-col rounded-[calc(1.5rem-1px)] bg-[#150f2c] p-7" : "flex h-full flex-col rounded-3xl border border-white/15 bg-white/[0.05] p-7"}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                {featured ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1 text-xs font-bold">
                    <Crown className="h-3.5 w-3.5" aria-hidden /> {t("Δημοφιλές")}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-white/65">{plan.tagline}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-5xl font-extrabold tracking-tight">{interval === "year" ? plan.yearlyPerMonth : plan.monthly}</span>
                <span className="text-white/70">{t("/ μήνα")}</span>
              </p>
              <p className="mt-1 h-5 text-xs text-white/55">{interval === "year" ? t("{amount} τον χρόνο, με ΦΠΑ", { amount: plan.yearly }) : t("με ΦΠΑ")}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((x) => (
                  <li key={x} className="flex gap-3 text-[15px]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden /> {x}
                  </li>
                ))}
              </ul>
              <ButtonLink href={start(plan.id)} variant={featured ? "primary" : "secondary"} className="mt-8 w-full py-3.5">
                {t("Ξεκινήστε δωρεάν")}
              </ButtonLink>
            </div>
          );
          return (
            <div key={plan.id} className="h-full">
              {featured ? <div className="mn-border mn-glow h-full">{card}</div> : card}
            </div>
          );
        })}

        {/* Built for you by a Monderna representative */}
        <div className="flex h-full flex-col rounded-3xl border border-dashed border-white/30 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold">{t("Με εκπρόσωπο")}</h3>
            <Headset className="h-5 w-5 text-purple-200" aria-hidden />
          </div>
          <p className="mt-1 text-sm text-white/65">{t("Τη φτιάχνουμε εμείς για εσάς")}</p>
          <p className="mt-5 flex items-baseline gap-1">
            <span className="text-white/70">{t("από")}</span>
            <span className="font-display text-5xl font-extrabold tracking-tight">{setupFrom}</span>
          </p>
          <p className="mt-1 h-5 text-xs text-white/55">{t("εφάπαξ, μαζί με ένα από τα πακέτα")}</p>
          <ul className="mt-6 flex-1 space-y-3">
            {[
              t("Σας καλούμε και μαθαίνουμε την επιχείρησή σας"),
              t("Στήνουμε τη σελίδα με τα δικά σας κείμενα και φωτογραφίες"),
              t("Συνδέουμε domain, κρατήσεις ή e-shop"),
              t("Σας δείχνουμε πώς να την αλλάζετε μόνοι σας"),
              t("Για πολλές σελίδες, ειδική προσφορά"),
            ].map((x) => (
              <li key={x} className="flex gap-3 text-[15px]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-purple-300" aria-hidden /> {x}
              </li>
            ))}
          </ul>
          <ButtonLink href="/contact?topic=setup" variant="secondary" className="mt-8 w-full py-3.5">
            {t("Ζητήστε να σας καλέσουμε")}
          </ButtonLink>
        </div>
      </div>
      <p className="mt-8 text-sm text-white/65">
        {t("Οι τιμές είναι ανά ιστοσελίδα και περιλαμβάνουν ΦΠΑ. Φτιάχνετε τη σελίδα δωρεάν και πληρώνετε όταν βγει online. Αλλάζετε πακέτο ή ακυρώνετε όποτε θέλετε.")}{" "}
        <Link href="/contact?topic=multisite" className="font-semibold text-purple-200 hover:underline">
          {t("Χρειάζεστε πολλές σελίδες;")}
        </Link>
      </p>
    </div>
  );
}

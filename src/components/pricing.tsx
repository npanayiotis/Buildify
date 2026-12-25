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
        <div role="group" aria-label={t("Περίοδος χρέωσης")} className="inline-flex rounded-xl bg-snow p-1 ring-1 ring-hair">
          {(["month", "year"] as const).map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={interval === i}
              onClick={() => setInterval(i)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${interval === i ? "bg-navy text-snow" : "text-slate-ink hover:text-navy"}`}
            >
              {i === "month" ? t("Μηνιαία") : t("Ετήσια")}
              {i === "year" ? <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${interval === i ? "bg-snow/15 text-snow" : "bg-sea/10 text-sea"}`}>{t("2 μήνες δώρο")}</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const featured = plan.id === "pro";
          const card = (
            <div className={featured ? "flex h-full flex-col rounded-2xl bg-snow p-7 ring-2 ring-violet-brand shadow-[0_20px_50px_-30px_rgb(91_61_245/0.6)]" : "flex h-full flex-col rounded-2xl border border-hair bg-snow p-7"}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                {featured ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-brand px-2.5 py-1 text-xs font-semibold text-snow">
                    <Crown className="h-3.5 w-3.5" aria-hidden /> {t("Δημοφιλές")}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-slate-ink">{plan.tagline}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="tabular font-display text-5xl font-bold tracking-[-0.04em]">{interval === "year" ? plan.yearlyPerMonth : plan.monthly}</span>
                <span className="text-slate-ink">{t("/ μήνα")}</span>
              </p>
              <p className="mt-1 h-5 text-xs text-slate-ink">{interval === "year" ? t("{amount} τον χρόνο, τελική τιμή", { amount: plan.yearly }) : t("τελική τιμή")}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((x) => (
                  <li key={x} className="flex gap-3 text-[15px]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sea" aria-hidden /> {x}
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
              {card}
            </div>
          );
        })}

        {/* Built for you by a Syrvane representative */}
        <div className="flex h-full flex-col rounded-2xl border border-dashed border-navy/25 bg-paper p-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold">{t("Με εκπρόσωπο")}</h3>
            <Headset className="h-5 w-5 text-violet-brand" aria-hidden />
          </div>
          <p className="mt-1 text-sm text-slate-ink">{t("Τη φτιάχνουμε εμείς για εσάς")}</p>
          <p className="mt-5 flex items-baseline gap-1">
            <span className="text-slate-ink">{t("από")}</span>
            <span className="tabular font-display text-5xl font-bold tracking-[-0.04em]">{setupFrom}</span>
          </p>
          <p className="mt-1 h-5 text-xs text-slate-ink">{t("εφάπαξ, μαζί με ένα από τα πακέτα")}</p>
          <ul className="mt-6 flex-1 space-y-3">
            {[
              t("Σας καλούμε και μαθαίνουμε την επιχείρησή σας"),
              t("Στήνουμε τη σελίδα με τα δικά σας κείμενα και φωτογραφίες"),
              t("Συνδέουμε domain, κρατήσεις ή e-shop"),
              t("Σας δείχνουμε πώς να την αλλάζετε μόνοι σας"),
              t("Για πολλές σελίδες, ειδική προσφορά"),
            ].map((x) => (
              <li key={x} className="flex gap-3 text-[15px]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-brand" aria-hidden /> {x}
              </li>
            ))}
          </ul>
          <ButtonLink href="/contact?topic=setup" variant="secondary" className="mt-8 w-full py-3.5">
            {t("Ζητήστε να σας καλέσουμε")}
          </ButtonLink>
        </div>
      </div>
      <p className="mt-8 text-sm text-slate-ink">
        {t("Οι τιμές είναι ανά επιχείρηση (μία ιστοσελίδα με όλα τα εργαλεία της) και είναι τελικές, χωρίς επιπλέον χρεώσεις. Ξεκινάτε δωρεάν και πληρώνετε όταν βγείτε online. Αλλάζετε πακέτο ή ακυρώνετε όποτε θέλετε.")}{" "}
        <Link href="/contact?topic=multisite" className="font-semibold text-violet-deep hover:underline">
          {t("Έχετε πολλές επιχειρήσεις ή καταστήματα;")}
        </Link>
      </p>
    </div>
  );
}

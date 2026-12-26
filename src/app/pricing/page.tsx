import { MarketingFooter, MarketingHeader, PartnerBand } from "@/components/marketing";
import { PricingCards } from "@/components/pricing";
import { getT } from "@/lib/i18n/server";
import { formatEuro, monthlyEquivalent, PLAN_FEATURES, PLAN_IDS, PLANS, SETUP_FROM } from "@/lib/plans";

/** Its own page for the prices, so Google can show it for searches like "πόσο κοστίζει μια ιστοσελίδα". */
export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Τιμές: ιστοσελίδα για την επιχείρησή σας από {price} τον μήνα", { price: formatEuro(PLANS.basic.monthly) }),
    description: t("Τρία πακέτα σε τελικές τιμές, χωρίς δέσμευση: ιστοσελίδα, online ραντεβού και e-shop. Δοκιμάστε δωρεάν για 7 μέρες."),
    alternates: { canonical: "/pricing" },
  };
}

export default async function PricingPage() {
  const t = await getT();
  return (
    <div className="mn-bg relative min-h-screen">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="outline-none">
        <section aria-labelledby="pricing-title" className="syr-wash-rose py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <h1 id="pricing-title" className="font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl md:leading-[1.08]">
                {t("Τιμές: ιστοσελίδα για την επιχείρησή σας από {price} τον μήνα", { price: formatEuro(PLANS.basic.monthly) })}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-slate-ink">
                {t("Όλα έχουν ιστοσελίδα, πελάτες, μηνύματα και αναφορές. Τα μεγαλύτερα προσθέτουν ραντεβού και e-shop.")}
              </p>
            </div>
            <PricingCards
              setupFrom={SETUP_FROM}
              plans={PLAN_IDS.map((id) => ({
                id,
                name: t(PLANS[id].name),
                tagline: t(PLANS[id].tagline),
                monthly: formatEuro(PLANS[id].monthly),
                yearlyPerMonth: formatEuro(monthlyEquivalent(PLANS[id])),
                yearly: formatEuro(PLANS[id].yearly),
                features: PLAN_FEATURES[id].map((f) => t(f)),
              }))}
            />
          </div>
        </section>
        <PartnerBand />
      </main>
      <MarketingFooter />
    </div>
  );
}

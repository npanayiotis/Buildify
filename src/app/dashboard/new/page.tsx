import { isPlanId, PLANS } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";
import { NewSiteForm } from "./form";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Νέα σελίδα") };
}

export default async function NewSitePage({ searchParams }: { searchParams: Promise<{ template?: string; plan?: string; interval?: string }> }) {
  const { template, plan, interval } = await searchParams;
  const t = await getT();
  const TEMPLATES = await sellableTemplates();
  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">{t("Νέα σελίδα")}</h1>
      <p className="mt-1 text-white/60">{t("Διαλέξτε template και δώστε ένα όνομα. Θα μπορείτε να αλλάξετε τα πάντα στον editor.")}</p>
      {isPlanId(plan) ? (
        <p className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm">
          {t("Πακέτο {plan}: η πληρωμή γίνεται όταν δημοσιεύσετε τη σελίδα.", { plan: t(PLANS[plan].name) })}
        </p>
      ) : null}
      <NewSiteForm
        plan={isPlanId(plan) ? plan : undefined}
        interval={interval === "year" ? "year" : undefined}
        initialTemplate={TEMPLATES.some((t) => t.id === template) ? template! : TEMPLATES[0].id}
        templates={TEMPLATES.map((tp) => ({ id: tp.id, name: t(tp.name), category: t(tp.category), description: t(tp.description), plan: tp.plan && tp.plan !== "basic" ? t(PLANS[tp.plan].name) : null }))}
      />
    </div>
  );
}

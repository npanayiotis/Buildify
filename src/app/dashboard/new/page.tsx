import { isPlanId, PLANS } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";
import { NewSiteForm } from "./form";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/auth";
import { getTemplate } from "@/templates";

export async function generateMetadata() {
  return { title: (await getT())("Νέα σελίδα") };
}

export default async function NewSitePage({ searchParams }: { searchParams: Promise<{ template?: string; plan?: string; interval?: string; discarded?: string }> }) {
  const { template, plan, interval, discarded } = await searchParams;
  const t = await getT();
  const user = await requireUser("/dashboard/new");
  const TEMPLATES = await sellableTemplates();
  return (
    <div>
      {discarded ? (
        <p role="status" className="mb-4 rounded-lg bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-200 ring-1 ring-emerald-400/30">
          {t("Η σελίδα απορρίφθηκε. Διαλέξτε ένα άλλο template.")}
        </p>
      ) : null}
      <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">{t("Νέα σελίδα")}</h1>
      <p className="mt-1 text-white/60">{t("Διαλέξτε template και πείτε μας δυο λόγια για την επιχείρησή σας. Θα μπορείτε να αλλάξετε τα πάντα στον editor.")}</p>
      {isPlanId(plan) ? (
        <p className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm">
          {t("Πακέτο {plan}: πληρώνετε όταν τη βγάλετε online, ή τη δοκιμάζετε πρώτα δωρεάν για 7 μέρες.", { plan: t(PLANS[plan].name) })}
        </p>
      ) : null}
      <NewSiteForm
        plan={isPlanId(plan) ? plan : undefined}
        interval={interval === "year" ? "year" : undefined}
        accountEmail={user.email}
        initialTemplate={TEMPLATES.some((t) => t.id === template) ? template! : TEMPLATES[0].id}
        templates={TEMPLATES.map((tp) => ({ id: tp.id, name: t(tp.name), category: t(tp.category), description: t(tp.description), plan: tp.plan && tp.plan !== "basic" ? t(PLANS[tp.plan].name) : null, brand: getTemplate(tp.id)?.theme.brand ?? "#4f46e5" }))}
      />
    </div>
  );
}

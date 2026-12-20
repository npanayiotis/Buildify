import { TEMPLATES } from "@/templates";
import { NewSiteForm } from "./form";

export const metadata = { title: "Νέα σελίδα" };

export default async function NewSitePage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams;
  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Νέα σελίδα</h1>
      <p className="mt-1 text-zinc-500">Διαλέξτε template και δώστε ένα όνομα. Θα μπορείτε να αλλάξετε τα πάντα στον editor.</p>
      <NewSiteForm
        initialTemplate={TEMPLATES.some((t) => t.id === template) ? template! : TEMPLATES[0].id}
        templates={TEMPLATES.map((t) => ({ id: t.id, name: t.name, category: t.category, description: t.description }))}
      />
    </div>
  );
}

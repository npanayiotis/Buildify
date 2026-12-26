import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { ButtonLink, Logo } from "@/components/ui";
import { getTemplate } from "@/templates";
import { isAdmin, isTemplateSellable } from "@/lib/platform";
import { TemplateViewer } from "./viewer";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const t = getTemplate(id);
  if (!t) return { title: "Template" };
  const tr = await getT();
  return {
    title: tr("{name}: έτοιμη ιστοσελίδα για {category}", { name: tr(t.name), category: tr(t.category).toLowerCase() }),
    description: tr(t.description),
    alternates: { canonical: `/templates/${id}` },
  };
}

export default async function TemplateDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = getTemplate(id);
  if (!t || (!(await isTemplateSellable(id)) && !(await isAdmin()))) notFound();
  const tr = await getT();
  return (
    <div className="mn-bg flex h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-white/[0.06] px-4">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="hidden sm:block">
            <ButtonLink href="/templates" variant="ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden /> {tr("Όλα τα templates")}
            </ButtonLink>
          </span>
        </div>
        <h1 className="sr-only text-base font-semibold md:not-sr-only">{tr(t.name)}</h1>
        <div className="flex items-center gap-2">
          <span className="hidden md:block">
            <ButtonLink href={`/help/templates/${t.id}`} variant="ghost">
              <BookOpen className="h-4 w-4" aria-hidden /> {tr("Οδηγός")}
            </ButtonLink>
          </span>
          <ButtonLink href={`/dashboard/new?template=${t.id}`}>{tr("Χρησιμοποιήστε αυτό το template")}</ButtonLink>
        </div>
      </header>
      <TemplateViewer id={t.id} pages={t.pages.map((p) => ({ path: p.path, title: tr(p.title) }))} />
    </div>
  );
}

import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ButtonLink, Logo } from "@/components/ui";
import { getTemplate, TEMPLATES } from "@/templates";
import { TemplateViewer } from "./viewer";
import { getT } from "@/lib/i18n/server";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const t = getTemplate((await params).id);
  return { title: t ? (await getT())(t.name) : "Template" };
}

export default async function TemplateDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = getTemplate(id);
  if (!t) notFound();
  const tr = await getT();
  return (
    <div className="mn-bg flex h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-white/[0.06] px-4">
        <div className="flex items-center gap-4">
          <Logo />
          <ButtonLink href="/templates" variant="ghost" className="hidden sm:inline-flex">
            <ArrowLeft className="h-4 w-4" /> {tr("Όλα τα templates")}
          </ButtonLink>
        </div>
        <div className="hidden font-semibold md:block">{tr(t.name)}</div>
        <ButtonLink href={`/dashboard/new?template=${t.id}`}>{tr("Χρησιμοποιήστε αυτό το template")}</ButtonLink>
      </header>
      <TemplateViewer id={t.id} pages={t.pages.map((p) => ({ path: p.path, title: tr(p.title) }))} />
    </div>
  );
}

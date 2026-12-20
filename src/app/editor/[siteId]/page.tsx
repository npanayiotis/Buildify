import { requireUser } from "@/lib/auth";
import { canPublish } from "@/lib/publish";
import { getOwnedSite, listPages, siteExtras, siteTheme } from "@/lib/sites";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { Editor } from "./editor";

export async function generateMetadata() {
  return { title: (await getT())("Επεξεργασία") };
}

export default async function EditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { siteId } = await params;
  const { page } = await searchParams;
  const user = await requireUser(`/editor/${siteId}`);
  const site = await getOwnedSite(user.id, siteId);
  const pages = await listPages(site.id);

  return (
    <Editor
      site={{ id: site.id, name: site.name, status: site.status, liveUrl: site.liveUrl, canPublish: canPublish(site), maxPages: planFor(site.plan).maxPages }}
      features={siteExtras(site, false).features}
      theme={siteTheme(site)}
      pages={pages.map((p) => ({ id: p.id, path: p.path, title: p.title, showInNav: p.showInNav, draft: p.draft }))}
      initialPageId={pages.find((p) => p.path === page)?.id ?? pages[0]?.id}
    />
  );
}

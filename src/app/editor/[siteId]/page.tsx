import { requireUser } from "@/lib/auth";
import { canPublish } from "@/lib/publish";
import { getOwnedSite, listPages, siteTheme } from "@/lib/sites";
import { Editor } from "./editor";

export const metadata = { title: "Επεξεργασία" };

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
      site={{ id: site.id, name: site.name, status: site.status, liveUrl: site.liveUrl, canPublish: canPublish(site) }}
      theme={siteTheme(site)}
      pages={pages.map((p) => ({ id: p.id, path: p.path, title: p.title, draft: p.draft }))}
      initialPageId={pages.find((p) => p.path === page)?.id ?? pages[0]?.id}
    />
  );
}

import { requireUser } from "@/lib/auth";
import { canPublish } from "@/lib/publish";
import { canDiscard, getOwnedSite, listPages, siteExtras, siteTheme } from "@/lib/sites";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";
import { loadSiteContext } from "@/lib/site-render";
import { Editor } from "./editor";

export async function generateMetadata() {
  return { title: (await getT())("Επεξεργασία"), robots: { index: false, follow: false } };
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
  const plan = planFor(site.plan);
  const ctx = await loadSiteContext(site, "preview");

  return (
    <Editor
      site={{ id: site.id, name: site.name, status: site.status, liveUrl: site.liveUrl, canPublish: canPublish(site), maxPages: plan.maxPages, bilingual: plan.bilingual, canDiscard: site.userId === user.id && canDiscard(site) }}
      posts={ctx.posts.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt, coverImage: p.coverImage, category: p.category, publishedAt: (p.publishedAt ?? p.createdAt).toISOString(), lang: p.lang as "el" | "en" }))}
      products={ctx.products}
      bookingEnabled={ctx.bookingEnabled}
      reviewUrl={site.settings?.reviewUrl}
      shop={ctx.shop ?? (plan.shop ? { currency: "EUR", shippingFee: 0, freeShippingOver: 0, delivery: true, pickup: true, cod: true, card: false } : null)}
      features={siteExtras(site, false).features}
      theme={siteTheme(site)}
      pages={pages.map((p) => ({ id: p.id, path: p.path, title: p.title, titleAlt: p.titleAlt, showInNav: p.showInNav, draft: p.draft, draftAlt: p.draftAlt, updatedAt: p.updatedAt.toISOString() }))}
      initialPageId={pages.find((p) => p.path === page)?.id ?? pages[0]?.id}
    />
  );
}

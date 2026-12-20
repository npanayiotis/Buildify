import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { blogPosts, db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { getOwnedSite } from "@/lib/sites";
import { normalizeTheme } from "@/lib/theme";
import { PostForm } from "./form";

export default async function PostPage({ params, searchParams }: { params: Promise<{ id: string; postId: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id, postId } = await params;
  const { saved } = await searchParams;
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, id);
  const post =
    postId === "new" ? null : await db.query.blogPosts.findFirst({ where: and(eq(blogPosts.id, postId), eq(blogPosts.siteId, site.id)) });
  if (postId !== "new" && !post) notFound();
  const theme = normalizeTheme(site.theme);

  return (
    <div className="space-y-6">
      <Link href={`/dashboard/sites/${site.id}/blog`} className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> {t("Όλα τα άρθρα")}
      </Link>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">{post ? t("Επεξεργασία άρθρου") : t("Νέο άρθρο")}</h1>
      <PostForm
        siteId={site.id}
        justSaved={Boolean(saved)}
        languages={theme.secondLanguage && theme.secondLanguage !== theme.language ? [theme.language, theme.secondLanguage] : [theme.language]}
        post={
          post
            ? {
                id: post.id,
                title: post.title,
                slug: post.slug,
                lang: post.lang,
                excerpt: post.excerpt,
                category: post.category,
                coverImage: post.coverImage,
                content: post.content,
                published: post.published,
              }
            : null
        }
        previewBase={`/preview/${site.id}`}
        primaryLang={theme.language}
      />
    </div>
  );
}

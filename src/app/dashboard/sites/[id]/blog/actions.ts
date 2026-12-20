"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { blogPosts, db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { republishIfLive } from "@/lib/publish";
import { getOwnedSite } from "@/lib/sites";
import { slugify } from "@/lib/utils";
import { sanitizePostHtml } from "@/site/post";

export type PostState = { error?: string; saved?: boolean } | undefined;

const str = (form: FormData, key: string, max = 500) => String(form.get(key) ?? "").trim().slice(0, max);

export async function savePost(siteId: string, postId: string | null, _prev: PostState, form: FormData): Promise<PostState> {
  const t = await getT();
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);

  const title = str(form, "title", 200);
  if (!title) return { error: t("Γράψτε τίτλο.") };
  const lang = str(form, "lang") === "en" ? "en" : "el";
  const slug = slugify(str(form, "slug", 120) || title) || `post-${Date.now()}`;
  const published = form.get("published") === "on";
  const values = {
    title,
    lang,
    slug,
    excerpt: str(form, "excerpt", 400),
    category: str(form, "category", 60),
    coverImage: str(form, "coverImage", 1000) || null,
    content: sanitizePostHtml(String(form.get("content") ?? "").slice(0, 200_000)),
    published,
  };

  const clash = await db.query.blogPosts.findFirst({
    where: and(
      eq(blogPosts.siteId, site.id),
      eq(blogPosts.lang, lang),
      eq(blogPosts.slug, slug),
      postId ? ne(blogPosts.id, postId) : undefined,
    ),
  });
  if (clash) return { error: t("Υπάρχει ήδη άρθρο με αυτή τη διεύθυνση.") };

  let id = postId;
  if (postId) {
    const existing = await db.query.blogPosts.findFirst({ where: and(eq(blogPosts.id, postId), eq(blogPosts.siteId, site.id)) });
    if (!existing) return { error: t("Το άρθρο δεν βρέθηκε.") };
    await db
      .update(blogPosts)
      .set({ ...values, publishedAt: published ? (existing.publishedAt ?? new Date()) : existing.publishedAt })
      .where(eq(blogPosts.id, postId));
  } else {
    const [row] = await db
      .insert(blogPosts)
      .values({ ...values, siteId: site.id, publishedAt: published ? new Date() : null })
      .returning({ id: blogPosts.id });
    id = row.id;
  }

  after(() => republishIfLive(site.id));
  revalidatePath(`/dashboard/sites/${site.id}/blog`);
  if (!postId) redirect(`/dashboard/sites/${site.id}/blog/${id}?saved=1`);
  return { saved: true };
}

export async function deletePost(siteId: string, postId: string) {
  const user = await requireUser();
  const site = await getOwnedSite(user.id, siteId);
  await db.delete(blogPosts).where(and(eq(blogPosts.id, postId), eq(blogPosts.siteId, site.id)));
  after(() => republishIfLive(site.id));
  redirect(`/dashboard/sites/${site.id}/blog`);
}

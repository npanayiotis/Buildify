import { intlLocale } from "@/lib/i18n";
import { proxyImage } from "@/lib/img-proxy";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { FilePlus2, Newspaper } from "lucide-react";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { blogPosts, db } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { getOwnedSite, listPages } from "@/lib/sites";

export async function generateMetadata() {
  return { title: "Blog" };
}

export default async function BlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const user = await requireUser();
  const site = await getOwnedSite(user.id, id);
  const [posts, pageList] = await Promise.all([
    db.select().from(blogPosts).where(eq(blogPosts.siteId, site.id)).orderBy(desc(blogPosts.createdAt)),
    listPages(site.id),
  ]);
  const hasList = pageList.some((p) => (p.draft.content ?? []).some((b) => b.type === "BlogList"));
  const fmt = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Blog</h1>
          <p className="mt-1 text-white/60">{t("Άρθρα και νέα για τη σελίδα σας. Κάθε άρθρο έχει τη δική του διεύθυνση.")}</p>
        </div>
        <ButtonLink href={`/dashboard/sites/${site.id}/blog/new`}>
          <FilePlus2 className="h-4 w-4" /> {t("Νέο άρθρο")}
        </ButtonLink>
      </div>

      {!hasList ? (
        <div className="rounded-xl bg-blue-500/10 p-4 text-sm text-blue-100 ring-1 ring-blue-400/30">
          {t("Για να εμφανίζονται τα άρθρα στη σελίδα, προσθέστε από τον επεξεργαστή την ενότητα «Blog (λίστα άρθρων)» σε μια σελίδα (ή φτιάξτε νέα σελίδα «Blog»).")}
        </div>
      ) : null}

      {posts.length === 0 ? (
        <Card className="p-10 text-center">
          <Newspaper className="mx-auto h-8 w-8 text-white/35" />
          <p className="mt-3 text-white/70">{t("Δεν υπάρχουν άρθρα ακόμα.")}</p>
        </Card>
      ) : (
        <Card className="divide-y divide-white/10">
          {posts.map((p) => (
            <Link key={p.id} href={`/dashboard/sites/${site.id}/blog/${p.id}`} className="flex items-center gap-4 p-4 transition hover:bg-white/[0.03]">
              {p.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={proxyImage(p.coverImage)} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-white/5">
                  <Newspaper className="h-5 w-5 text-white/30" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.title}</p>
                <p className="truncate text-sm text-white/50">
                  /blog/{p.slug} · {fmt.format(p.publishedAt ?? p.createdAt)}
                </p>
              </div>
              <Badge color="gray">{p.lang.toUpperCase()}</Badge>
              {p.published ? <Badge color="green">{t("Δημοσιευμένο")}</Badge> : <Badge color="yellow">{t("Πρόχειρο")}</Badge>}
            </Link>
          ))}
        </Card>
      )}
    </div>
  );
}

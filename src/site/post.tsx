import { filterXSS } from "xss";
import { ArrowRight } from "@/blocks/icons";
import type { BlogPost } from "@/lib/db";
import { siteText } from "./strings";

export const POST_HTML_WHITELIST = {
  whiteList: {
    p: ["style"], br: [], strong: [], b: [], em: [], i: [], u: [], s: [], h2: ["style"], h3: ["style"], h4: ["style"],
    ul: [], ol: [], li: [], blockquote: [], a: ["href", "target", "rel"], code: [], pre: [], hr: [], span: ["style"],
    img: ["src", "alt", "title"], figure: [], figcaption: [],
  },
  css: { whiteList: { "text-align": true } },
};

export const sanitizePostHtml = (html: string) => filterXSS(html, POST_HTML_WHITELIST);

/** A blog post page inside the site layout. */
export function PostArticle({ post, lang, backHref }: { post: BlogPost; lang: "el" | "en"; backHref: string }) {
  const date = post.publishedAt ?? post.createdAt;
  return (
    <article className="bg-bg py-14 text-ink md:py-20">
      <div className="mx-auto w-full max-w-3xl px-5 md:px-8">
        <a href={backHref} className="bf-link inline-flex items-center gap-1.5 text-sm font-semibold">
          <span className="inline-block rotate-180">
            <ArrowRight className="h-4 w-4" />
          </span>
          {siteText(lang, "allPosts")}
        </a>
        <div className="bf-muted mt-6 flex flex-wrap items-center gap-2 text-sm">
          {post.category ? <span className="bf-chip rounded-full px-2.5 py-0.5 text-xs font-semibold">{post.category}</span> : null}
          <time dateTime={date.toISOString()}>
            {new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date)}
          </time>
        </div>
        <h1 className="mt-3 font-heading text-4xl font-bold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
        {post.excerpt ? <p className="bf-muted mt-4 text-xl leading-relaxed">{post.excerpt}</p> : null}
      </div>
      {post.coverImage ? (
        <div className="mx-auto mt-10 w-full max-w-5xl px-5 md:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.coverImage} alt="" className="bf-img aspect-[16/9] w-full rounded-site object-cover" />
        </div>
      ) : null}
      <div className="mx-auto mt-10 w-full max-w-3xl px-5 md:px-8">
        <div className="bf-prose" dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.content) }} />
      </div>
    </article>
  );
}

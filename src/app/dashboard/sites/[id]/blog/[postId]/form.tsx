"use client";

import { useActionState, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { Bold, Eye, Heading2, Heading3, Italic, Link2, List, ListOrdered, Loader2, Quote, Trash2, Undo2, Redo2 } from "lucide-react";
import { ImageField, fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Button, Label } from "@/components/ui";
import { cn, slugify } from "@/lib/utils";
import { deletePost, savePost } from "../actions";

type PostData = {
  id: string;
  title: string;
  slug: string;
  lang: string;
  excerpt: string;
  category: string;
  coverImage: string | null;
  content: string;
  published: boolean;
};

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> | null }) {
  const t = useT();
  if (!editor) return null;
  const btn = (active: boolean, onClick: () => void, Icon: typeof Bold, label: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn("grid h-8 w-8 place-items-center rounded-lg transition", active ? "bg-purple-500/25 text-white" : "text-white/60 hover:bg-white/10 hover:text-white")}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
  return (
    <div className="flex flex-wrap gap-0.5 border-b border-white/10 p-1.5">
      {btn(editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), Heading2, t("Επικεφαλίδα"))}
      {btn(editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), Heading3, t("Υπότιτλος"))}
      {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), Bold, t("Έντονα"))}
      {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), Italic, t("Πλάγια"))}
      {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), List, t("Λίστα"))}
      {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), ListOrdered, t("Αριθμημένη λίστα"))}
      {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), Quote, t("Παράθεση"))}
      {btn(
        editor.isActive("link"),
        () => {
          if (editor.isActive("link")) return editor.chain().focus().unsetLink().run();
          const url = window.prompt(t("Διεύθυνση συνδέσμου (https://…)"));
          if (url) editor.chain().focus().setLink({ href: url }).run();
        },
        Link2,
        t("Σύνδεσμος"),
      )}
      <span className="mx-1 w-px bg-white/10" />
      {btn(false, () => editor.chain().focus().undo().run(), Undo2, t("Αναίρεση"))}
      {btn(false, () => editor.chain().focus().redo().run(), Redo2, t("Επανάληψη"))}
    </div>
  );
}

export function PostForm({
  siteId,
  post,
  languages,
  justSaved,
  previewBase,
  primaryLang,
}: {
  siteId: string;
  post: PostData | null;
  languages: string[];
  justSaved: boolean;
  previewBase: string;
  primaryLang: string;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(savePost.bind(null, siteId, post?.id ?? null), undefined);
  const [content, setContent] = useState(post?.content ?? "");
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false }), Link.configure({ openOnClick: false })],
    content: post?.content ?? "",
    immediatelyRender: false,
    editorProps: { attributes: { class: "bf-editor min-h-[320px] px-4 py-3 outline-none" } },
    onUpdate: ({ editor }) => setContent(editor.getHTML()),
  });
  const saved = state?.saved || (justSaved && !state);
  const lang = post?.lang ?? languages[0];
  const previewHref = post ? `${previewBase}${lang !== primaryLang ? `/${lang}` : ""}/blog/${post.slug}` : null;

  return (
    <form action={action} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="content" value={content} />
      <div className="space-y-4">
        <div>
          <Label htmlFor="title">{t("Τίτλος")}</Label>
          <input
            id="title"
            name="title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            className={cn(fieldClass, "text-lg font-semibold")}
          />
        </div>
        <div>
          <Label htmlFor="excerpt">{t("Σύντομη περιγραφή")}</Label>
          <textarea id="excerpt" name="excerpt" rows={2} defaultValue={post?.excerpt} className={fieldClass} placeholder={t("Εμφανίζεται στη λίστα άρθρων και στη Google.")} />
        </div>
        <div>
          <Label>{t("Κείμενο")}</Label>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
            <Toolbar editor={editor} />
            {editor ? <EditorContent editor={editor} /> : <div className="min-h-[320px]" />}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="published" defaultChecked={post?.published ?? true} className="h-4 w-4 accent-purple-500" />
            {t("Δημοσιευμένο")}
          </label>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t("Αποθήκευση")}
          </Button>
          {state?.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
          {saved ? <p className="text-sm text-emerald-300">{t("Αποθηκεύτηκε. Αν η σελίδα είναι online, ενημερώνεται αυτόματα.")}</p> : null}
          {previewHref ? (
            <a href={previewHref} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 text-sm text-violet-brand hover:underline">
              <Eye className="h-4 w-4" /> {t("Προεπισκόπηση")}
            </a>
          ) : null}
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div>
            <Label>{t("Εικόνα εξωφύλλου")}</Label>
            <ImageField name="coverImage" defaultValue={post?.coverImage} />
          </div>
          <div>
            <Label htmlFor="slug">{t("Διεύθυνση")}</Label>
            <div className="flex items-center gap-1 text-sm text-white/45">
              /blog/
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugTouched(true);
                }}
                className={fieldClass}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="category">{t("Κατηγορία")}</Label>
            <input id="category" name="category" defaultValue={post?.category} className={fieldClass} placeholder={t("π.χ. Νέα")} />
          </div>
          {languages.length > 1 ? (
            <div>
              <Label htmlFor="lang">{t("Γλώσσα")}</Label>
              <select id="lang" name="lang" defaultValue={lang} className={fieldClass}>
                {languages.map((l) => (
                  <option key={l} value={l} className="bg-neutral-900">
                    {l === "el" ? "Ελληνικά" : "English"}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <input type="hidden" name="lang" value={lang} />
          )}
        </div>

        {post ? (
          <button
            type="button"
            onClick={() => {
              if (confirm(t("Διαγραφή του άρθρου; Δεν αναιρείται."))) deletePost(siteId, post.id);
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" /> {t("Διαγραφή άρθρου")}
          </button>
        ) : null}
      </div>
    </form>
  );
}

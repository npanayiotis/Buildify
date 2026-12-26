"use client";

import "@puckeditor/core/no-external.css"; // same styles, without the font from cdn.puck.run (no visitor IP sent to a third party)
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createUsePuck, Puck, useGetPuck, type Data } from "@puckeditor/core";
import { SectionSwitch } from "./section-switch";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, CircleHelp, Eye, Plus, FilePlus2, Loader2, Rocket, Trash2, TriangleAlert } from "lucide-react";
import { publish } from "@/app/dashboard/actions";
import { puckConfig, splitTheme, startsWithImageHero, withTheme } from "@/lib/puck/config";
import type { SiteMetadata, SiteTheme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PAGE_PRESETS } from "@/templates/page-presets";
import { countsTowardLimit } from "@/lib/plans";
import { useLocale, useT } from "@/components/i18n";
import { localizeConfig } from "@/lib/puck/localize";
import { DiscardSite } from "@/components/discard-site";
import { PUCK_EL } from "@/lib/puck/dictionary-el";
import { PUCK_RU } from "@/lib/puck/dictionary-ru";

type EditorPage = { id: string; path: string; title: string; titleAlt: string | null; showInNav: boolean; draft: Data; draftAlt: Data | null; updatedAt?: string };
/** Unsaved edits are also kept in this browser until the server has them, so closing the tab can't lose them. */
const unsavedKey = (siteId: string, key: string) => `syr-unsaved:${siteId}:${key}`;
type Lang = "el" | "en";
type SaveState = "saved" | "dirty" | "saving" | "error";

export function Editor(props: {
  site: { id: string; name: string; status: string; liveUrl: string | null; canPublish: boolean; maxPages: number; bilingual: boolean; canDiscard?: boolean };
  posts: SiteMetadata["posts"];
  products: SiteMetadata["products"];
  shop: SiteMetadata["shop"];
  bookingEnabled: boolean;
  reviewUrl?: string;
  features: SiteMetadata["features"];
  theme: SiteTheme;
  pages: EditorPage[];
  initialPageId?: string;
}) {
  const { site } = props;
  const router = useRouter();
  const t = useT();
  const locale = useLocale();
  const config = useMemo(() => (locale === "el" ? puckConfig : localizeConfig(puckConfig, t)), [locale, t]);
  const [pages, setPages] = useState(props.pages);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [publishing, startPublish] = useTransition();
  const [publishMsg, setPublishMsg] = useState<{ ok?: string; error?: string; warn?: string[] } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Latest values kept in refs so the save logic never sees stale state.
  const themeRef = useRef(props.theme);
  // Unsaved changes, one entry per page (and language), so switching pages quickly never drops the previous page's edit.
  const pendingRef = useRef(new Map<string, { pageId: string; data: Data; alt: boolean; at: number }>());
  const inFlightRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Drafts per page and language: "<pageId>" for the main language, "<pageId>:alt" for the second.
  const draftsRef = useRef(
    new Map<string, Data>(props.pages.flatMap((p) => [[p.id, p.draft] as [string, Data], ...(p.draftAlt ? [[`${p.id}:alt`, p.draftAlt] as [string, Data]] : [])])),
  );
  const draftFor = (target: EditorPage, alt: boolean) =>
    alt ? (draftsRef.current.get(`${target.id}:alt`) ?? draftsRef.current.get(target.id) ?? target.draft) : (draftsRef.current.get(target.id) ?? target.draft);

  // The page open in Puck, with the data it was opened with (latest draft + latest site theme).
  const [session, setSession] = useState(() => {
    const first = props.pages.find((p) => p.id === props.initialPageId) ?? props.pages[0];
    return first ? { pageId: first.id, alt: false, data: withTheme(first.draft, props.theme, first.title) } : null;
  });
  const [heroOverlay, setHeroOverlay] = useState(() => (session ? startsWithImageHero(session.data) : false));
  const [siteLang, setSiteLang] = useState<Lang>(props.theme.language);
  const [secondLang, setSecondLang] = useState<Lang | undefined>(props.theme.secondLanguage || undefined);
  const pageId = session?.pageId;
  const alt = session?.alt ?? false;
  const page = pages.find((p) => p.id === pageId);
  const canAlt = site.bilingual && Boolean(secondLang) && secondLang !== siteLang;
  const editLang: Lang = alt && secondLang ? secondLang : siteLang;

  const openPage = useCallback((target: EditorPage, inAlt = false) => {
    const draft = draftFor(target, inAlt);
    setSession({ pageId: target.id, alt: inAlt, data: withTheme(draft, themeRef.current, inAlt ? target.titleAlt || target.title : target.title) });
    setHeroOverlay(startsWithImageHero(draft));
  }, []);

  // Saves run one after another, so an older save can never land after (and overwrite) a newer one.
  const queueRef = useRef<Promise<boolean>>(Promise.resolve(true));
  const saveNow = useCallback(async () => {
    const batch = [...pendingRef.current.entries()];
    if (!batch.length) return true;
    pendingRef.current.clear();
    setSaveState("saving");
    inFlightRef.current += 1;
    let failed: (typeof batch)[number] | null = null;
    try {
      for (const entry of batch) {
        failed = entry;
        const [, pending] = entry;
        const body = JSON.stringify({ data: pending.data, alt: pending.alt });
        const res = await fetch(`/api/sites/${site.id}/pages/${pending.pageId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
          // Lets a small save finish even if the person closes the tab or leaves the editor right now.
          keepalive: body.length < 60_000,
        });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? t("Η αποθήκευση απέτυχε"));
        try {
          const k = unsavedKey(site.id, entry[0]);
          const kept = JSON.parse(localStorage.getItem(k) ?? "null") as { at?: number } | null;
          if (!kept || (kept.at ?? 0) <= pending.at) localStorage.removeItem(k);
        } catch {}
        failed = null;
      }
      setSaveState(pendingRef.current.size ? "dirty" : "saved");
      setSaveError(null);
      return true;
    } catch (e) {
      // Put back whatever wasn't saved, unless a newer change for that page is already waiting.
      for (const [key, value] of batch.slice(failed ? batch.indexOf(failed) : batch.length)) if (!pendingRef.current.has(key)) pendingRef.current.set(key, value);
      setSaveState("error");
      setSaveError(e instanceof Error ? e.message : t("Η αποθήκευση απέτυχε"));
      return false;
    } finally {
      inFlightRef.current -= 1;
    }
  }, [site.id, t]);
  const flush = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const next = queueRef.current.then(saveNow, saveNow);
    queueRef.current = next;
    return next;
  }, [saveNow]);

  const onChange = useCallback(
    (data: Data) => {
      if (!page) return;
      const { page: pageData, theme } = splitTheme(data);
      themeRef.current = theme;
      setSiteLang(theme.language);
      setSecondLang(theme.secondLanguage || undefined);
      draftsRef.current.set(alt ? `${page.id}:alt` : page.id, pageData);
      setHeroOverlay(startsWithImageHero(data));
      const key = `${page.id}:${alt ? "alt" : "main"}`;
      const at = Date.now();
      pendingRef.current.set(key, { pageId: page.id, data, alt, at });
      try {
        localStorage.setItem(unsavedKey(site.id, key), JSON.stringify({ at, pageId: page.id, alt, data }));
      } catch {}
      setSaveState("dirty");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, 1200);
    },
    [page, flush, alt, site.id],
  );

  // Leaving the editor (another page, closing or hiding the tab): send what's waiting right away.
  useEffect(() => {
    const leave = () => {
      if (pendingRef.current.size) void flush();
    };
    const hidden = () => {
      if (document.visibilityState === "hidden") leave();
    };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
      leave();
    };
  }, [flush]);

  // Edits that never reached the server last time (tab closed mid-save) are saved now, unless the page was
  // changed since (for example on another device): then the newer server copy wins.
  useEffect(() => {
    let restored = 0;
    const work: Promise<unknown>[] = [];
    try {
      const prefix = unsavedKey(site.id, "");
      for (const k of Object.keys(localStorage)) {
        if (!k.startsWith(prefix)) continue;
        const item = JSON.parse(localStorage.getItem(k) ?? "null") as { at: number; pageId: string; alt: boolean; data: Data } | null;
        const pg = item && props.pages.find((p) => p.id === item.pageId);
        if (!item || !pg || (pg.updatedAt && Date.parse(pg.updatedAt) >= item.at)) {
          localStorage.removeItem(k);
          continue;
        }
        restored += 1;
        work.push(
          fetch(`/api/sites/${site.id}/pages/${item.pageId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: item.data, alt: item.alt }) }).then((r) => {
            if (r.ok) localStorage.removeItem(k);
          }),
        );
      }
    } catch {}
    if (restored) {
      void Promise.allSettled(work).then(() => {
        try {
          sessionStorage.setItem("syr-restored", "1");
        } catch {}
        window.location.reload();
      });
    } else {
      try {
        if (sessionStorage.getItem("syr-restored")) {
          sessionStorage.removeItem("syr-restored");
          const msg = t("Ανακτήσαμε αλλαγές που δεν είχαν προλάβει να αποθηκευτούν.");
          setTimeout(() => setNotice(msg), 0);
        }
      } catch {}
    }
    // Once, when the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (pendingRef.current.size || inFlightRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const metadata: SiteMetadata = useMemo(
    () => ({
      siteId: site.id,
      basePath: "",
      pages: pages.filter((p) => p.showInNav).map((p) => ({ path: p.path, title: alt ? p.titleAlt || p.title : p.title })),
      currentPath: page?.path ?? "/",
      editing: true,
      heroOverlay,
      features: props.features,
      lang: editLang,
      posts: (props.posts ?? []).filter((p) => !p.lang || p.lang === editLang),
      products: props.products,
      shop: props.shop,
      bookingEnabled: props.bookingEnabled,
      reviewUrl: props.reviewUrl,
      formEndpoint: "#",
    }),
    [site.id, pages, page?.path, heroOverlay, props.features, editLang, alt, props.posts, props.products, props.shop, props.bookingEnabled, props.reviewUrl],
  );

  async function switchPage(id: string) {
    if (id === pageId) return;
    await flush();
    const target = pages.find((p) => p.id === id);
    if (target) openPage(target, alt);
    const url = new URL(window.location.href);
    url.searchParams.set("page", pages.find((p) => p.id === id)?.path ?? "/");
    window.history.replaceState(null, "", url);
  }

  async function addPage(title: string, preset: string) {
    await flush();
    const res = await fetch(`/api/sites/${site.id}/pages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, preset }),
    });
    const json = await res.json();
    if (!res.ok) return alert(json.error ?? t("Δεν ήταν δυνατή η δημιουργία σελίδας"));
    // Fetch the new page's starting content from the preset on the server.
    const created: EditorPage = { titleAlt: null, draftAlt: null, ...json.page, draft: null as unknown as Data };
    const full = await fetch(`/api/sites/${site.id}/pages/${created.id}`).then((r) => r.json());
    created.draft = full.page.draft;
    draftsRef.current.set(created.id, created.draft);
    setPages((ps) => [...ps, created]);
    openPage(created, false);
  }

  async function switchLang(toAlt: boolean) {
    if (toAlt === alt || !page) return;
    await flush();
    openPage(page, toAlt);
  }

  async function renamePage(id: string, title: string) {
    const res = await fetch(`/api/sites/${site.id}/pages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(alt ? { titleAlt: title } : { title, path: pages.find((p) => p.id === id)?.path === "/" ? undefined : title }),
    });
    const json = await res.json();
    if (!res.ok) return alert(json.error ?? t("Η μετονομασία απέτυχε"));
    setPages((ps) => ps.map((p) => (p.id === id ? { ...p, ...json.page } : p)));
  }

  async function deletePage(id: string) {
    const target = pages.find((p) => p.id === id);
    if (!target || target.path === "/") return;
    if (!confirm(t("Διαγραφή της σελίδας «{title}»;", { title: target.title }))) return;
    for (const key of [...pendingRef.current.keys()]) if (key.startsWith(`${id}:`)) pendingRef.current.delete(key);
    const res = await fetch(`/api/sites/${site.id}/pages/${id}`, { method: "DELETE" });
    if (!res.ok) return alert(t("Η διαγραφή απέτυχε"));
    draftsRef.current.delete(id);
    setPages((ps) => ps.filter((p) => p.id !== id));
    openPage(pages[0]);
  }

  async function movePage(id: string, dir: -1 | 1) {
    const i = pages.findIndex((p) => p.id === id);
    const j = i + dir;
    if (i < 1 || j < 1 || j >= pages.length) return; // the home page stays first
    const next = [...pages];
    [next[i], next[j]] = [next[j], next[i]];
    const before = pages;
    setPages(next); // optimistic
    const res = await fetch(`/api/sites/${site.id}/pages`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: next.map((p) => p.id) }),
    }).catch(() => null);
    if (!res?.ok) setPages(before);
  }

  async function toggleNav(id: string, show: boolean) {
    const set = (value: boolean) => setPages((ps) => ps.map((p) => (p.id === id ? { ...p, showInNav: value } : p)));
    set(show); // optimistic
    const res = await fetch(`/api/sites/${site.id}/pages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showInNav: show }),
    }).catch(() => null);
    if (!res?.ok) set(!show);
  }

  function doPublish() {
    startPublish(async () => {
      setPublishMsg(null);
      if (!(await flush())) return;
      if (!site.canPublish) {
        router.push(`/dashboard/sites/${site.id}`);
        return;
      }
      setPublishMsg((await publish(site.id)) ?? null);
    });
  }

  if (!page || !session) return <div className="p-10">{t("Δεν υπάρχουν σελίδες.")}</div>;

  return (
    <div className="syr-editor flex h-screen flex-col bg-snow text-zinc-900">
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={`/dashboard/sites/${site.id}`}
            onClick={async (e) => {
              if (!pendingRef.current.size && !inFlightRef.current) return;
              e.preventDefault();
              await flush();
              router.push(`/dashboard/sites/${site.id}`);
            }}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden max-w-40 truncate sm:inline">{site.name}</span>
          </Link>
          <span className="text-zinc-300">/</span>
          <PageMenu
            pages={pages}
            current={page}
            onSelect={switchPage}
            onAdd={addPage}
            onRename={renamePage}
            onDelete={deletePage}
            onToggleNav={toggleNav}
            onMove={movePage}
            maxPages={site.maxPages}
            alt={alt}
          />
          {canAlt && secondLang ? (
            <div className="ml-1 flex rounded-lg bg-zinc-100 p-0.5 text-xs font-bold" title={t("Γλώσσα που επεξεργάζεστε")}>
              {([false, true] as const).map((isAlt) => (
                <button
                  key={String(isAlt)}
                  onClick={() => void switchLang(isAlt)}
                  className={cn("rounded-md px-2.5 py-1 transition", alt === isAlt ? "bg-snow text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800")}
                >
                  {(isAlt ? secondLang : siteLang).toUpperCase()}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <SaveIndicator state={saveState} error={saveError} onRetry={flush} />
          {site.canDiscard ? <DiscardSite siteId={site.id} tone="light" /> : null}
          <a
            href="/help/edit-text"
            target="_blank"
            rel="noreferrer"
            title={t("Οδηγοί βοήθειας")}
            aria-label={t("Οδηγοί βοήθειας")}
            className="flex items-center rounded-lg p-2 text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50"
          >
            <CircleHelp className="h-4 w-4" />
          </a>
          <a
            href={`/preview/${site.id}${alt && secondLang ? `/${secondLang}` : ""}${page.path === "/" ? "" : page.path}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => void flush()}
            aria-label={t("Προεπισκόπηση")}
            className="flex items-center gap-1.5 rounded-lg p-2 text-sm font-semibold text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 sm:px-3"
          >
            <Eye className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">{t("Προεπισκόπηση")}</span>
          </a>
          <button
            onClick={doPublish}
            disabled={publishing}
            className="flex items-center gap-1.5 rounded-full syr-grad px-4 py-2 text-sm font-semibold text-white shadow-md shadow-purple-500/30 transition hover:shadow-purple-500/50 disabled:opacity-60"
          >
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
            {site.canPublish ? t("Δημοσίευση") : t("Δημοσίευση...")}
          </button>
        </div>
      </div>

      {notice ? (
        <div role="status" className="flex items-center justify-between gap-3 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="font-semibold" aria-label={t("Κλείσιμο")}>
            ✕
          </button>
        </div>
      ) : null}

      {publishMsg ? (
        <div
          className={cn(
            "flex items-center justify-between gap-3 px-4 py-2 text-sm",
            publishMsg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700",
          )}
        >
          {publishMsg.ok ? (
            <span>
              {t("Η σελίδα δημοσιεύτηκε!")}{" "}
              <a href={publishMsg.ok} target="_blank" rel="noreferrer" className="font-semibold underline">
                {publishMsg.ok}
              </a>
            </span>
          ) : (
            <span>{publishMsg.error}</span>
          )}
          <button onClick={() => setPublishMsg(null)} className="font-semibold">
            ✕
          </button>
        </div>
      ) : null}
      {publishMsg?.warn?.length ? (
        <div role="status" className="bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          <p className="font-semibold">{t("Ελέγξτε πριν το δουν πολλοί: αυτά είναι ακόμα δείγματα του template")}</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {publishMsg.warn.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {alt && secondLang ? (
        <div className="bg-blue-50 px-4 py-1.5 text-center text-xs font-medium text-blue-800">
          {t("Επεξεργάζεστε την έκδοση στα {lang}. Οι αλλαγές εδώ δεν επηρεάζουν την κύρια γλώσσα.", { lang: secondLang === "en" ? "English" : "Ελληνικά" })}
        </div>
      ) : null}

      <div className="min-h-0 flex-1">
        <Puck
          key={`${page.id}:${alt ? "alt" : "main"}`}
          config={config}
          dictionary={locale === "el" ? PUCK_EL : locale === "ru" ? PUCK_RU : undefined}
          data={session.data}
          metadata={metadata}
          onChange={onChange}
          onPublish={() => void flush()}
          headerTitle={alt ? page.titleAlt || page.title : page.title}
          headerPath={page.path}
          height="100%"
          overrides={{
            headerActions: () => <></>,
            drawerItem: DrawerItem,
            fields: ({ children, itemSelector }) => (
              <>
                {itemSelector ? <SectionSwitch /> : null}
                {children}
              </>
            ),
            preview: ({ children }) => (
              <>
                <MobileAutoFields />
                {children}
              </>
            ),
          }}
        />
      </div>
    </div>
  );
}

const usePuckStore = createUsePuck();

/**
 * On a phone, tapping a section should show its fields straight away (texts, photos, colours),
 * instead of making people find the "Fields" tab at the bottom.
 */
function MobileAutoFields() {
  const selected = usePuckStore((s) => s.appState.ui.itemSelector);
  const dispatch = usePuckStore((s) => s.dispatch);
  const key = selected ? `${selected.zone ?? ""}:${selected.index}` : null;
  const last = useRef<string | null>(null);
  useEffect(() => {
    const changed = key !== last.current;
    last.current = key;
    if (!key || !changed) return;
    if (window.matchMedia("(max-width: 765px)").matches) {
      dispatch({ type: "setUi", ui: { plugin: { current: "fields" }, leftSideBarVisible: true, mobilePanelExpanded: true } });
    }
  }, [key, dispatch]);
  return null;
}

function SaveIndicator({ state, error, onRetry }: { state: SaveState; error: string | null; onRetry: () => void }) {
  const t = useT();
  if (state === "error") {
    return (
      <button onClick={onRetry} title={error ?? ""} className="flex items-center gap-1.5 text-sm font-medium text-red-600">
        <TriangleAlert className="h-4 w-4" /> {t("Δεν αποθηκεύτηκε · ξανά")}
      </button>
    );
  }
  return (
    <span role="status" className="flex items-center gap-1.5 text-sm text-zinc-500" title={state === "saved" ? t("Αποθηκεύτηκε") : t("Αποθήκευση...")}>
      {state === "saved" ? (
        <>
          <Check className="h-4 w-4 text-emerald-600" aria-hidden /> <span className="sr-only md:not-sr-only">{t("Αποθηκεύτηκε")}</span>
        </>
      ) : (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> <span className="sr-only md:not-sr-only">{t("Αποθήκευση...")}</span>
        </>
      )}
    </span>
  );
}

/**
 * A block in the left list: drag it onto the page, or press + to add it right after the selected
 * section (or at the end of the page).
 */
function DrawerItem({ children, name }: { children: React.ReactNode; name: string }) {
  const t = useT();
  const getPuck = useGetPuck();
  const add = () => {
    const { appState, dispatch } = getPuck();
    const zone = "root:default-zone";
    const sel = appState.ui.itemSelector;
    const index = sel && (!sel.zone || sel.zone === zone) ? sel.index + 1 : appState.data.content.length;
    dispatch({ type: "insert", componentType: name, destinationIndex: index, destinationZone: zone });
    dispatch({ type: "setUi", ui: { itemSelector: { index, zone } } });
  };
  const label = getPuck().config.components[name]?.label ?? name;
  return (
    <div className="group relative">
      {children}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={add}
        aria-label={t("Προσθήκη ενότητας: {name}", { name: String(label) })}
        title={t("Προσθήκη στη σελίδα")}
        className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center syr-grad rounded-md text-white opacity-80 shadow-sm transition hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function PageMenu(props: {
  pages: EditorPage[];
  current: EditorPage;
  onSelect: (id: string) => void;
  onAdd: (title: string, preset: string) => Promise<void>;
  onRename: (id: string, title: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onToggleNav: (id: string, show: boolean) => Promise<void>;
  onMove: (id: string, dir: -1 | 1) => Promise<void>;
  maxPages: number;
  alt: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"list" | "add" | "rename">("list");
  const [title, setTitle] = useState("");
  const [preset, setPreset] = useState("blank");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setMode("list");
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submit = async () => {
    if (!title.trim()) return;
    setBusy(true);
    if (mode === "add") await props.onAdd(title.trim(), preset);
    else await props.onRename(props.current.id, title.trim());
    setBusy(false);
    setOpen(false);
    setMode("list");
    setTitle("");
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold hover:bg-zinc-100"
      >
        <span className="max-w-40 truncate">{props.alt ? props.current.titleAlt || props.current.title : props.current.title}</span>
        <span className="hidden font-mono text-xs font-normal text-zinc-400 sm:inline">{props.current.path}</span>
        <ChevronDown className="h-4 w-4 text-zinc-400" />
      </button>
      {open ? (
        <div className="absolute left-0 top-11 z-50 w-80 rounded-xl border border-zinc-200 bg-snow p-2 shadow-2xl">
          {mode === "list" ? (
            <>
              <div className="px-2 pb-1 pt-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">{t("Σελίδες")} <span className="font-normal normal-case">({props.pages.filter((p) => countsTowardLimit(p.path)).length}/{props.maxPages})</span></div>
              {props.pages.map((p, i) => (
                <div key={p.id} className={cn("group flex items-center rounded-lg hover:bg-zinc-100", p.id === props.current.id && "bg-indigo-50 text-indigo-700")}>
                  <button
                    onClick={() => {
                      props.onSelect(p.id);
                      setOpen(false);
                    }}
                    className="flex min-w-0 flex-1 items-center justify-between px-3 py-2 text-left text-sm"
                  >
                    <span className="truncate font-medium">{props.alt ? p.titleAlt || p.title : p.title}</span>
                    <span className="flex items-center gap-2 font-mono text-xs text-zinc-400">
                      {!p.showInNav ? <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-zinc-500">{t("κρυφή")}</span> : null}
                      {p.path}
                    </span>
                  </button>
                  {i > 0 ? (
                    <span className="flex shrink-0 pr-1 opacity-60 group-hover:opacity-100">
                      <button
                        onClick={() => void props.onMove(p.id, -1)}
                        disabled={i < 2}
                        aria-label={t("Μετακίνηση πάνω στο μενού: {title}", { title: p.title })}
                        title={t("Πάνω")}
                        className="grid h-7 w-7 place-items-center rounded-md hover:bg-snow disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => void props.onMove(p.id, 1)}
                        disabled={i === props.pages.length - 1}
                        aria-label={t("Μετακίνηση κάτω στο μενού: {title}", { title: p.title })}
                        title={t("Κάτω")}
                        className="grid h-7 w-7 place-items-center rounded-md hover:bg-snow disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ) : null}
                </div>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-1 border-t border-zinc-100 pt-2">
                <button onClick={() => setMode("add")} className="flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-zinc-100">
                  <FilePlus2 className="h-4 w-4" /> {t("Νέα σελίδα")}
                </button>
                <button
                  onClick={() => {
                    setTitle(props.alt ? props.current.titleAlt || props.current.title : props.current.title);
                    setMode("rename");
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-zinc-100"
                >
                  {t("Μετονομασία (όνομα στο μενού)")}
                </button>
                <label className="col-span-2 flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-zinc-100">
                  {t("Εμφάνιση στο μενού")}
                  <input
                    type="checkbox"
                    checked={props.current.showInNav}
                    onChange={(e) => void props.onToggleNav(props.current.id, e.target.checked)}
                    className="h-4 w-4 accent-purple-600"
                  />
                </label>
                {props.current.path !== "/" ? (
                  <button
                    onClick={() => {
                      setOpen(false);
                      void props.onDelete(props.current.id);
                    }}
                    className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" /> {t("Διαγραφή «{title}»", { title: props.current.title })}
                  </button>
                ) : null}
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
              className="space-y-3 p-2"
            >
              <div className="text-sm font-semibold">{mode === "add" ? t("Νέα σελίδα") : t("Μετονομασία σελίδας")}</div>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("π.χ. Υπηρεσίες")}
                maxLength={60}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {mode === "add" ? (
                <select
                  value={preset}
                  onChange={(e) => setPreset(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                >
                  {PAGE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {t("Ξεκίνα από: {name}", { name: t(p.name) })}
                    </option>
                  ))}
                </select>
              ) : null}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setMode("list")} className="rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100">
                  {t("Άκυρο")}
                </button>
                <button disabled={busy} className="syr-grad rounded-lg px-3 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">
                  {busy ? "..." : mode === "add" ? t("Δημιουργία") : t("Αποθήκευση")}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </div>
  );
}

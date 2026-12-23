"use client";

import { proxyImage } from "@/lib/img-proxy";

import { shrinkImage } from "@/lib/shrink-image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Lock, X } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

/** Shown on a feature the site's plan doesn't include. */
export function PlanLock({ siteId, title, text }: { siteId: string; title: string; text: string }) {
  const t = useT();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-purple-500/15 text-violet-brand">
        <Lock className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-display text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-white/65">{text}</p>
      <Link href={`/dashboard/sites/${siteId}/settings#plan`} className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white">
        {t("Αναβάθμιση πακέτου")}
      </Link>
    </div>
  );
}

/** Uploads one image through /api/upload and keeps its URL in a hidden input. */
export function ImageField({ name, defaultValue, className }: { name: string; defaultValue?: string | null; className?: string }) {
  const t = useT();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("file", await shrinkImage(file));
    const res = await fetch("/api/upload", { method: "POST", body }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (res?.ok && json.url) setUrl(json.url);
    else setError(json.error || t("Η μεταφόρτωση απέτυχε."));
  }

  return (
    <div className={className}>
      <input type="hidden" name={name} value={url} />
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      {url ? (
        <div className="relative overflow-hidden rounded-xl ring-1 ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={proxyImage(url)} alt="" className="aspect-[16/9] w-full object-cover" />
          <button
            type="button"
            onClick={() => setUrl("")}
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
            aria-label={t("Αφαίρεση")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={cn(
            "flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 text-sm text-white/55 transition hover:border-purple-400/60 hover:text-white",
          )}
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {busy ? t("Ανέβασμα…") : t("Ανεβάστε εικόνα")}
        </button>
      )}
      {error ? <p className="mt-1 text-xs text-red-300">{error}</p> : null}
    </div>
  );
}

/** Multiple images (product gallery), stored as a JSON array in a hidden input. */
export function ImagesField({ name, defaultValue }: { name: string; defaultValue?: string[] }) {
  const t = useT();
  const [urls, setUrls] = useState<string[]>(defaultValue ?? []);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function upload(files: FileList) {
    setBusy(true);
    for (const file of Array.from(files).slice(0, 8)) {
      const body = new FormData();
      body.append("file", await shrinkImage(file));
      const res = await fetch("/api/upload", { method: "POST", body }).catch(() => null);
      const json = res ? await res.json().catch(() => ({})) : {};
      if (res?.ok && json.url) setUrls((u) => [...u, json.url].slice(0, 8));
    }
    setBusy(false);
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
      <div className="grid grid-cols-4 gap-2">
        {urls.map((u, i) => (
          <div key={u + i} className="relative overflow-hidden rounded-lg ring-1 ring-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={proxyImage(u)} alt="" className="aspect-square w-full object-cover" />
            <button
              type="button"
              onClick={() => setUrls(urls.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white"
              aria-label={t("Αφαίρεση")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {urls.length < 8 ? (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="grid aspect-square place-items-center rounded-lg border border-dashed border-white/20 text-white/55 hover:border-purple-400/60 hover:text-white"
            aria-label={t("Ανεβάστε εικόνα")}
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export const fieldClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20";

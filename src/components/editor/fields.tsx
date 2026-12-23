"use client";

import { proxyImage } from "@/lib/img-proxy";

import { shrinkImage } from "@/lib/shrink-image";
import { useRef, useState } from "react";
import { createUsePuck, FieldLabel } from "@puckeditor/core";
import { mixHex, safeHex } from "@/lib/theme";
import { useT } from "@/components/i18n";

type Props = {
  name: string;
  value: string | undefined;
  onChange: (value: string) => void;
  readOnly?: boolean;
  field: { label?: string };
};

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-snow px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

/** URL input plus upload button and thumbnail. */
export function ImageInput({ value, onChange, readOnly, field }: Props) {
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", await shrinkImage(file));
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("Αποτυχία ανεβάσματος"));
      onChange(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Αποτυχία ανεβάσματος"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <FieldLabel label={field.label ?? t("Εικόνα")} el="div">
      <div className="space-y-2">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={proxyImage(value)} alt="" className="h-28 w-full rounded-md border border-zinc-200 object-cover" />
        ) : null}
        <input
          className={inputClass}
          value={value ?? ""}
          placeholder="https://..."
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
        />
        <div className="flex gap-2">
          <button
            type="button"
            disabled={readOnly || busy}
            onClick={() => fileRef.current?.click()}
            className="syr-grad rounded-md px-3 py-1.5 text-xs font-medium text-white hover:brightness-110 disabled:opacity-50"
          >
            {busy ? t("Ανέβασμα...") : t("Ανέβασμα εικόνας")}
          </button>
          {value ? (
            <button
              type="button"
              disabled={readOnly}
              onClick={() => onChange("")}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
            >
              {t("Αφαίρεση")}
            </button>
          ) : null}
        </div>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
        />
      </div>
    </FieldLabel>
  );
}

export function ColorInput({ value, onChange, readOnly, field }: Props) {
  const t = useT();
  return (
    <FieldLabel label={field.label ?? t("Χρώμα")} el="div">
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || "#000000"}
          disabled={readOnly}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded border border-zinc-300 bg-snow p-0.5"
        />
        <input className={inputClass} value={value ?? ""} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
      </div>
    </FieldLabel>
  );
}

/* ---------- Colour swatches for sections (simple choices for non-designers) ---------- */

const usePuckState = createUsePuck();

type Swatch = { value: string; label: string; paint: (c: { brand: string; accent: string; bg: string; text: string }) => string; ink?: (c: { brand: string; bg: string; text: string }) => string };

const BG_SWATCHES: Swatch[] = [
  { value: "default", label: "Κανονικό", paint: (c) => c.bg },
  { value: "surface", label: "Απαλό", paint: (c) => mixHex(c.bg, c.text, 0.05) },
  { value: "soft", label: "Απαλό χρώμα brand", paint: (c) => mixHex(c.bg, c.brand, 0.12) },
  { value: "brand", label: "Χρώμα brand", paint: (c) => c.brand },
  { value: "gradient", label: "Διαβάθμιση", paint: (c) => `linear-gradient(135deg, ${c.brand}, ${mixHex(c.brand, c.accent, 0.55)})` },
  { value: "dark", label: "Σκούρο", paint: () => "#0c0c0e" },
  { value: "custom", label: "Δικό μου χρώμα", paint: () => "conic-gradient(#ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7, #ef4444)" },
];

const TEXT_SWATCHES: Swatch[] = [
  { value: "auto", label: "Αυτόματο", paint: () => "linear-gradient(135deg, #ffffff 50%, #111827 50%)" },
  { value: "dark", label: "Σκούρο", paint: () => "#111827" },
  { value: "light", label: "Λευκό", paint: () => "#ffffff" },
  { value: "brand", label: "Χρώμα brand", paint: (c) => c.brand },
  { value: "custom", label: "Δικό μου χρώμα", paint: () => "conic-gradient(#ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7, #ef4444)" },
];

function Swatches({ swatches, value, fallback, onChange, readOnly, field, hint }: Props & { swatches: Swatch[]; fallback: string; hint?: string }) {
  const t = useT();
  const root = usePuckState((s) => s.appState.data.root?.props as { brand?: string; accent?: string; mode?: string } | undefined);
  const dark = root?.mode === "dark";
  const c = {
    brand: safeHex(root?.brand, "#4f46e5"),
    accent: safeHex(root?.accent, "#f59e0b"),
    bg: dark ? "#0f1115" : root?.mode === "warm" ? "#fbf8f3" : "#ffffff",
    text: dark ? "#f4f4f5" : "#111827",
  };
  const current = value || fallback;
  const picked = swatches.find((s) => s.value === current);
  return (
    <FieldLabel label={field.label ?? ""} el="div">
      <div role="group" aria-label={field.label} className="flex flex-wrap gap-2">
        {swatches.map((s) => {
          const on = s.value === current;
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={on}
              aria-label={t(s.label)}
              title={t(s.label)}
              disabled={readOnly}
              onClick={() => onChange(s.value)}
              className={`grid h-9 w-9 place-items-center rounded-full border transition ${on ? "border-indigo-600 ring-2 ring-indigo-500 ring-offset-2" : "border-zinc-300 hover:scale-110"}`}
              style={{ background: s.paint(c) }}
            >
              {on ? <span className="h-2.5 w-2.5 rounded-full border border-white bg-zinc-900 shadow" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-xs text-zinc-600">
        {picked ? t(picked.label) : ""}
        {hint ? ` · ${t(hint)}` : ""}
      </p>
    </FieldLabel>
  );
}

export function BackgroundSwatches(props: Props) {
  return <Swatches {...props} swatches={BG_SWATCHES} fallback="default" />;
}

export function TextColorSwatches(props: Props) {
  return <Swatches {...props} swatches={TEXT_SWATCHES} fallback="auto" hint="Αν κάτι δεν διαβάζεται, διαλέξτε «Αυτόματο»." />;
}

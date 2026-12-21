"use client";

import { shrinkImage } from "@/lib/shrink-image";
import { useRef, useState } from "react";
import { FieldLabel } from "@puckeditor/core";
import { useT } from "@/components/i18n";

type Props = {
  name: string;
  value: string | undefined;
  onChange: (value: string) => void;
  readOnly?: boolean;
  field: { label?: string };
};

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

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
          <img src={value} alt="" className="h-28 w-full rounded-md border border-zinc-200 object-cover" />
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
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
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
          className="h-9 w-12 cursor-pointer rounded border border-zinc-300 bg-white p-0.5"
        />
        <input className={inputClass} value={value ?? ""} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
      </div>
    </FieldLabel>
  );
}

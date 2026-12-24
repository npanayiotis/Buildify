"use client";

import { useActionState, useRef, useState } from "react";
import { ArrowLeft, Check, ImagePlus, Loader2, X } from "lucide-react";
import { Button, Card, Input, Label, PagePreview } from "@/components/ui";
import { cn } from "@/lib/utils";
import { createSite, type ActionState } from "../actions";
import { useT } from "@/components/i18n";

type T = { id: string; name: string; category: string; description: string; plan: string | null; brand: string };

const SWATCHES = ["#4f46e5", "#2563eb", "#0d9488", "#16a34a", "#b45309", "#dc2626", "#db2777", "#7c3aed", "#111827"];

/**
 * Two short steps: pick a template, then tell us about the business. The details are written into
 * the template (header, footer, contact sections, buttons), so the site is mostly ready when the editor opens.
 */
export function NewSiteForm({ templates, initialTemplate, plan, interval, accountEmail }: { templates: T[]; initialTemplate: string; plan?: string; interval?: string; accountEmail: string }) {
  const tr = useT();
  const [selected, setSelected] = useState(initialTemplate);
  const [step, setStep] = useState<1 | 2>(1);
  const [state, action, pending] = useActionState<ActionState, FormData>(createSite, undefined);
  const chosen = templates.find((t) => t.id === selected) ?? templates[0];
  const [brand, setBrand] = useState(chosen.brand);
  const [logo, setLogo] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const top = useRef<HTMLDivElement>(null);

  const pick = (id: string) => {
    setSelected(id);
    setBrand(templates.find((t) => t.id === id)?.brand ?? brand);
  };
  const next = () => {
    setStep(2);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  async function upload(file: File) {
    setUploading(true);
    setUploadError("");
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body }).catch(() => null);
    const json = res ? await res.json().catch(() => null) : null;
    if (json?.url) setLogo(json.url);
    else setUploadError(json?.error ?? tr("Το ανέβασμα απέτυχε. Δοκιμάστε ξανά."));
    setUploading(false);
  }

  return (
    <form action={action} className="mt-8">
      <div ref={top} className="scroll-mt-24" />
      <input type="hidden" name="templateId" value={selected} />
      <input type="hidden" name="brand" value={brand} />
      <input type="hidden" name="logoUrl" value={logo} />
      {plan ? <input type="hidden" name="plan" value={plan} /> : null}
      {interval ? <input type="hidden" name="interval" value={interval} /> : null}

      <ol className="mb-6 flex items-center gap-3 text-sm" aria-label={tr("Βήματα")}>
        {[tr("Template"), tr("Στοιχεία επιχείρησης")].map((label, i) => (
          <li key={label} className={cn("flex items-center gap-2", step === i + 1 ? "font-semibold text-white" : "text-white/55")} aria-current={step === i + 1 ? "step" : undefined}>
            <span className={cn("grid h-6 w-6 place-items-center rounded-full text-xs font-bold", step > i + 1 ? "bg-emerald-500 text-white" : step === i + 1 ? "bg-purple-600 text-white" : "bg-white/10")}>
              {step > i + 1 ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
            </span>
            {label}
            {i === 0 ? <span className="mx-1 h-px w-8 bg-white/20" aria-hidden /> : null}
          </li>
        ))}
      </ol>

      <div hidden={step !== 1}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => pick(t.id)}
              aria-pressed={selected === t.id}
              className={cn(
                "relative overflow-hidden rounded-2xl border-2 bg-white/[0.06] text-left transition",
                selected === t.id ? "border-purple-500 shadow-lg shadow-purple-900/40" : "border-transparent ring-1 ring-white/15 hover:ring-white/30",
              )}
            >
              <PagePreview src={`/templates/${t.id}/view`} />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-violet-brand">{t.category}</span>
                  {t.plan ? <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/70">{t.plan}</span> : null}
                </div>
                <div className="mt-0.5 font-semibold">{t.name}</div>
              </div>
              {selected === t.id ? (
                <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                  <Check className="h-4 w-4" />
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <Card className="sticky bottom-4 mt-8 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/70">
            {tr("Επιλέξατε:")} <span className="font-semibold text-white">{chosen.name}</span>
          </p>
          <Button type="button" onClick={next} className="py-3 sm:w-auto">
            {tr("Συνέχεια")}
          </Button>
        </Card>
      </div>

      <div hidden={step !== 2}>
        <Card className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-[280px_1fr]">
          <div className="hidden lg:block">
            <div className="overflow-hidden rounded-xl ring-1 ring-white/15">
              <PagePreview src={`/templates/${chosen.id}/view`} />
            </div>
            <p className="mt-3 text-sm font-semibold">{chosen.name}</p>
            <button type="button" onClick={() => setStep(1)} className="mt-1 inline-flex items-center gap-1 text-sm text-violet-brand hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> {tr("Αλλαγή template")}
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold">{tr("Πείτε μας για την επιχείρησή σας")}</h2>
              <p className="mt-1 text-sm text-white/60">{tr("Τα βάζουμε αμέσως στη σελίδα: στην κεφαλίδα, στο τέλος, στην επικοινωνία και στα κουμπιά. Μόνο το όνομα είναι υποχρεωτικό, τα υπόλοιπα αλλάζουν όποτε θέλετε.")}</p>
            </div>

            <div>
              <Label htmlFor="name">{tr("Όνομα επιχείρησης")}</Label>
              <Input id="name" name="name" required minLength={2} maxLength={80} placeholder={tr("π.χ. Καφέ Λεμόνι")} autoComplete="organization" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="phone">{tr("Τηλέφωνο")}</Label>
                <Input id="phone" name="phone" type="tel" inputMode="tel" maxLength={40} placeholder="+357 99 123456" autoComplete="tel" />
              </div>
              <div>
                <Label htmlFor="email">{tr("Email επικοινωνίας")}</Label>
                <Input id="email" name="email" type="email" maxLength={200} defaultValue={accountEmail} autoComplete="email" />
              </div>
            </div>
            <div>
              <Label htmlFor="address">{tr("Διεύθυνση")}</Label>
              <Input id="address" name="address" maxLength={200} placeholder={tr("π.χ. Λήδρας 20, Λευκωσία")} autoComplete="street-address" />
            </div>
            <div>
              <Label htmlFor="hours">{tr("Ωράριο")}</Label>
              <textarea
                id="hours"
                name="hours"
                rows={3}
                maxLength={300}
                placeholder={tr("π.χ. Δευ - Παρ: 09:00 - 18:00\nΣάβ: 09:00 - 14:00")}
                className="w-full rounded-xl bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-white/40 ring-1 ring-white/15 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">{tr("Χρώμα της επιχείρησης")}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {[chosen.brand, ...SWATCHES.filter((c) => c.toLowerCase() !== chosen.brand.toLowerCase())].map((c, i) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBrand(c)}
                    aria-label={i === 0 ? `${tr("Χρώμα του template")} ${c}` : c}
                    aria-pressed={brand.toLowerCase() === c.toLowerCase()}
                    className={cn("h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-[#1a1033] transition", brand.toLowerCase() === c.toLowerCase() ? "ring-white" : "ring-transparent hover:ring-white/40")}
                    style={{ background: c }}
                  />
                ))}
                <label className="ml-1 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15">
                  <input type="color" value={brand} onChange={(e) => setBrand(e.target.value)} className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0" aria-label={tr("Δικό μου χρώμα")} />
                  {tr("Δικό μου χρώμα")}
                </label>
              </div>
            </fieldset>

            <div>
              <p className="mb-2 text-sm font-medium">{tr("Λογότυπο (προαιρετικό)")}</p>
              {logo ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo} alt={tr("Το λογότυπό σας")} className="h-12 max-w-[160px] rounded-lg bg-snow object-contain p-1" />
                  <button type="button" onClick={() => setLogo("")} className="inline-flex items-center gap-1 text-sm text-red-300 hover:underline">
                    <X className="h-3.5 w-3.5" aria-hidden /> {tr("Αφαίρεση")}
                  </button>
                </div>
              ) : (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium ring-1 ring-white/15 hover:bg-white/15">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ImagePlus className="h-4 w-4" aria-hidden />}
                  {uploading ? tr("Ανέβασμα...") : tr("Ανέβασμα λογότυπου")}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                </label>
              )}
              {uploadError ? <p className="mt-2 text-sm text-red-300">{uploadError}</p> : null}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-white lg:hidden">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> {tr("Αλλαγή template")}
              </button>
              <p className="hidden text-xs text-white/55 sm:block">{tr("Δωρεάν μέχρι να βγει online. Δεν χρειάζεται κάρτα.")}</p>
              <Button type="submit" disabled={pending || uploading} className="py-3 sm:w-auto">
                {pending ? tr("Δημιουργία...") : tr("Δημιουργία της σελίδας μου")}
              </Button>
            </div>
            {state?.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
          </div>
        </Card>
      </div>
    </form>
  );
}

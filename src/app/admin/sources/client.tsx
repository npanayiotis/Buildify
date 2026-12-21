"use client";

import { useActionState, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { addAdSpend } from "../actions";

const field = "w-full rounded-xl bg-white/[0.06] px-3 py-2.5 text-sm text-white ring-1 ring-inset ring-white/15 placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400";

export function SpendForm({ channels, month }: { channels: { id: string; label: string }[]; month: string }) {
  const [state, action, pending] = useActionState(addAdSpend, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2 sm:items-end">
      <label className="text-sm">
        <span className="mb-1 block text-white/70">Μήνας</span>
        <input type="month" name="month" defaultValue={month} required className={field} />
      </label>
      <label className="text-sm">
        <span className="mb-1 block text-white/70">Κανάλι</span>
        <select name="channel" required className={field} defaultValue={channels[0]?.id}>
          {channels.map((c) => (
            <option key={c.id} value={c.id} className="bg-[#1b1236]">
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        <span className="mb-1 block text-white/70">Ποσό (€)</span>
        <input name="amount" inputMode="decimal" placeholder="150" required className={field} />
      </label>
      <label className="text-sm">
        <span className="mb-1 block text-white/70">Σημείωση (προαιρετικά)</span>
        <input name="note" placeholder="π.χ. καμπάνια ταβέρνες" className={field} />
      </label>
      <button disabled={pending} className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-white/90 disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
        {pending ? "Αποθήκευση..." : "Προσθήκη"}
      </button>
      <p role="status" className={`text-sm sm:col-span-2 ${state?.error ? "text-red-300" : "text-emerald-300"}`}>
        {state?.ok ?? state?.error ?? ""}
      </p>
    </form>
  );
}

const GREEK: Record<string, string> = {
  α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p",
  ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o", ά: "a", έ: "e", ή: "i", ί: "i", ό: "o", ύ: "y", ώ: "o", ϊ: "i", ϋ: "y", ΐ: "i", ΰ: "y",
};
/** "Κομμωτήρια Ιαν" -> "kommotiria-ian": readable in reports and safe in links. */
const slugify = (v: string) =>
  [...v.trim().toLowerCase()]
    .map((ch) => GREEK[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

const PRESETS = [
  { id: "meta", label: "Διαφήμιση Facebook / Instagram", source: "facebook", medium: "paid_social" },
  { id: "google", label: "Διαφήμιση Google", source: "google", medium: "cpc" },
  { id: "email", label: "Email / newsletter", source: "newsletter", medium: "email" },
  { id: "partner", label: "Συνεργάτης (λογιστής κ.λπ.)", source: "partner", medium: "referral" },
];

/** Builds the tagged link to put in an ad or give to a partner, so sign-ups land in the right channel. */
export function LinkBuilder({ appUrl, templates }: { appUrl: string; templates: { id: string; name: string }[] }) {
  const [preset, setPreset] = useState(PRESETS[0].id);
  const [page, setPage] = useState("/");
  const [campaign, setCampaign] = useState("");
  const [copied, setCopied] = useState(false);
  const p = PRESETS.find((x) => x.id === preset)!;
  const slug = slugify(campaign);
  const link = useMemo(() => {
    const u = new URL(page, appUrl);
    if (p.id === "partner") u.searchParams.set("ref", slug || "kodikos");
    else {
      u.searchParams.set("utm_source", p.source);
      u.searchParams.set("utm_medium", p.medium);
      if (slug) u.searchParams.set("utm_campaign", slug);
    }
    return u.toString();
  }, [appUrl, page, p, slug]);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1 block text-white/70">Πού θα μπει ο σύνδεσμος</span>
          <select value={preset} onChange={(e) => setPreset(e.target.value)} className={field}>
            {PRESETS.map((x) => (
              <option key={x.id} value={x.id} className="bg-[#1b1236]">
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-white/70">Σελίδα προορισμού</span>
          <select value={page} onChange={(e) => setPage(e.target.value)} className={field}>
            <option value="/" className="bg-[#1b1236]">
              Αρχική
            </option>
            <option value="/templates" className="bg-[#1b1236]">
              Όλα τα templates
            </option>
            {templates.map((t) => (
              <option key={t.id} value={`/templates/${t.id}`} className="bg-[#1b1236]">
                Template: {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-white/70">{p.id === "partner" ? "Κωδικός συνεργάτη" : "Όνομα καμπάνιας"}</span>
          <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder={p.id === "partner" ? "π.χ. logistis-georgiou" : "π.χ. taverna-dekemvrios"} className={field} />
        </label>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <code className="min-w-0 flex-1 break-all rounded-xl bg-black/30 px-3 py-2.5 text-sm text-purple-100 ring-1 ring-white/10">{link}</code>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(link).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {copied ? "Αντιγράφηκε" : "Αντιγραφή"}
        </button>
      </div>
    </div>
  );
}

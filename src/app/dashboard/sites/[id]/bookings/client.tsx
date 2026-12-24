"use client";

import { intlLocale } from "@/lib/i18n";
import { useState, useTransition } from "react";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useLocale, useT } from "@/components/i18n";
import { Button, Card, Label } from "@/components/ui";
import type { BookingSettings } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { addManualBooking, saveBookingSettings, setBookingStatus } from "./actions";

export function BookingActions({ siteId, bookingId, status }: { siteId: string; bookingId: string; status: string }) {
  const t = useT();
  const [pending, start] = useTransition();
  if (status === "cancelled") return null;
  return (
    <div className="flex gap-1">
      {status === "pending" ? (
        <button
          disabled={pending}
          onClick={() => start(() => setBookingStatus(siteId, bookingId, "confirmed"))}
          className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
        >
          <Check className="h-3.5 w-3.5" /> {t("Επιβεβαίωση")}
        </button>
      ) : null}
      <button
        disabled={pending}
        onClick={() => confirm(t("Ακύρωση της κράτησης; Ο πελάτης θα ενημερωθεί με email.")) && start(() => setBookingStatus(siteId, bookingId, "cancelled"))}
        className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} {t("Ακύρωση")}
      </button>
    </div>
  );
}

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function BookingSettingsForm({ siteId, initial }: { siteId: string; initial: BookingSettings }) {
  const t = useT();
  const locale = useLocale();
  const [s, setS] = useState(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: boolean; error?: string } | null>(null);
  const dayName = (d: number) => new Intl.DateTimeFormat(intlLocale(locale), { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + d)));
  const set = <K extends keyof BookingSettings>(k: K, v: BookingSettings[K]) => setS((x) => ({ ...x, [k]: v }));
  const setRange = (d: number, i: number, j: 0 | 1, v: string) =>
    set("hours", { ...s.hours, [d]: (s.hours[d] ?? []).map((r, k) => (k === i ? ((j === 0 ? [v, r[1]] : [r[0], v]) as [string, string]) : r)) });

  return (
    <Card className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">{t("Ρυθμίσεις κρατήσεων")}</h2>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={s.enabled} onChange={(e) => set("enabled", e.target.checked)} className="h-4 w-4 accent-purple-500" />
          {t("Δέχομαι κρατήσεις online")}
        </label>
      </div>

      <div>
        <Label>{t("Υπηρεσίες")}</Label>
        <div className="space-y-2">
          {s.services.map((svc, i) => (
            <div key={svc.id} className="grid grid-cols-[1fr_110px_110px_36px] gap-2">
              <input value={svc.name} onChange={(e) => set("services", s.services.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} placeholder={t("π.χ. Κούρεμα")} className={fieldClass} />
              <div className="relative">
                <input type="number" min={5} step={5} value={svc.duration} onChange={(e) => set("services", s.services.map((x, k) => (k === i ? { ...x, duration: Number(e.target.value) } : x)))} className={cn(fieldClass, "pr-10")} />
                <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-white/40">{t("λεπ.")}</span>
              </div>
              <input value={svc.price} onChange={(e) => set("services", s.services.map((x, k) => (k === i ? { ...x, price: e.target.value } : x)))} placeholder={t("Τιμή")} className={fieldClass} />
              <button type="button" onClick={() => s.services.length > 1 && set("services", s.services.filter((_, k) => k !== i))} className="grid place-items-center rounded-lg text-white/40 hover:bg-white/5 hover:text-red-300" aria-label={t("Αφαίρεση")}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => set("services", [...s.services, { id: `s${Date.now().toString(36)}`, name: "", duration: 30, price: "" }])} className="flex items-center gap-1.5 text-sm font-semibold text-violet-brand hover:text-violet-deep">
            <Plus className="h-4 w-4" /> {t("Προσθήκη υπηρεσίας")}
          </button>
        </div>
      </div>

      <div>
        <Label>{t("Ωράριο")}</Label>
        <div className="divide-y divide-white/5 rounded-xl border border-white/10">
          {DAY_ORDER.map((d) => {
            const ranges = s.hours[d] ?? [];
            return (
              <div key={d} className="flex flex-wrap items-center gap-3 px-3 py-2">
                <span className="w-28 text-sm font-medium capitalize">{dayName(d)}</span>
                {ranges.length === 0 ? <span className="text-sm text-white/40">{t("Κλειστά")}</span> : null}
                {ranges.map((r, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <input type="time" value={r[0]} onChange={(e) => setRange(d, i, 0, e.target.value)} className={cn(fieldClass, "w-28 py-1.5")} />
                    –
                    <input type="time" value={r[1]} onChange={(e) => setRange(d, i, 1, e.target.value)} className={cn(fieldClass, "w-28 py-1.5")} />
                    <button type="button" onClick={() => set("hours", { ...s.hours, [d]: ranges.filter((_, k) => k !== i) })} className="p-1 text-white/40 hover:text-red-300" aria-label={t("Αφαίρεση")}>
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                ))}
                {ranges.length < 3 ? (
                  <button type="button" onClick={() => set("hours", { ...s.hours, [d]: [...ranges, ["09:00", "17:00"]] })} className="text-xs font-semibold text-violet-brand hover:text-violet-deep">
                    + {t("ώρες")}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <Label>{t("Κλειστές μέρες (αργίες, άδειες)")}</Label>
        <div className="space-y-2">
          {(s.closures ?? []).map((c, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input type="date" value={c.from} aria-label={t("Από")} onChange={(e) => set("closures", (s.closures ?? []).map((x, k) => (k === i ? { ...x, from: e.target.value, to: x.to < e.target.value ? e.target.value : x.to } : x)))} className={cn(fieldClass, "w-40 py-1.5")} />
              –
              <input type="date" value={c.to} min={c.from} aria-label={t("Έως")} onChange={(e) => set("closures", (s.closures ?? []).map((x, k) => (k === i ? { ...x, to: e.target.value } : x)))} className={cn(fieldClass, "w-40 py-1.5")} />
              <input value={c.label} placeholder={t("π.χ. Χριστούγεννα")} onChange={(e) => set("closures", (s.closures ?? []).map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} className={cn(fieldClass, "min-w-40 flex-1 py-1.5")} />
              <button type="button" onClick={() => set("closures", (s.closures ?? []).filter((_, k) => k !== i))} className="p-1 text-white/40 hover:text-red-300" aria-label={t("Αφαίρεση")}>
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const today = new Date().toISOString().slice(0, 10);
              set("closures", [...(s.closures ?? []), { from: today, to: today, label: "" }]);
            }}
            className="flex items-center gap-1.5 text-sm font-semibold text-violet-brand hover:text-violet-deep"
          >
            <Plus className="h-4 w-4" /> {t("Προσθήκη κλειστών ημερών")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label>{t("Κάθε πόσα λεπτά ξεκινά ραντεβού")}</Label>
          <input type="number" min={5} step={5} value={s.interval} onChange={(e) => set("interval", Number(e.target.value))} className={fieldClass} />
        </div>
        <div>
          <Label>{t("Ταυτόχρονες κρατήσεις")}</Label>
          <input type="number" min={1} value={s.capacity} onChange={(e) => set("capacity", Number(e.target.value))} className={fieldClass} />
          <p className="mt-1 text-xs text-white/45">{t("π.χ. αριθμός τραπεζιών ή προσωπικού")}</p>
        </div>
        <div>
          <Label>{t("Μέγιστα άτομα ανά κράτηση")}</Label>
          <input type="number" min={1} value={s.maxPeople} onChange={(e) => set("maxPeople", Number(e.target.value))} className={fieldClass} />
        </div>
        <div>
          <Label>{t("Ελάχιστος χρόνος πριν (λεπτά)")}</Label>
          <input type="number" min={0} step={15} value={s.leadMinutes} onChange={(e) => set("leadMinutes", Number(e.target.value))} className={fieldClass} />
        </div>
        <div>
          <Label>{t("Κρατήσεις έως (ημέρες μπροστά)")}</Label>
          <input type="number" min={1} value={s.daysAhead} onChange={(e) => set("daysAhead", Number(e.target.value))} className={fieldClass} />
        </div>
        <div className="flex items-end">
          <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm">
            <input type="checkbox" checked={s.autoConfirm} onChange={(e) => set("autoConfirm", e.target.checked)} className="h-4 w-4 accent-purple-500" />
            {t("Αυτόματη επιβεβαίωση")}
          </label>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await saveBookingSettings(siteId, s);
              setMsg(res);
              if (res.settings) setS(res.settings);
            })
          }
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Αποθήκευση")}
        </Button>
        {msg?.ok ? <span className="text-sm text-emerald-300">{t("Αποθηκεύτηκε.")}</span> : null}
        {msg?.error ? <span className="text-sm text-red-300">{msg.error}</span> : null}
      </div>
    </Card>
  );
}

export function ManualBooking({ siteId, services }: { siteId: string; services: { id: string; name: string }[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: boolean; error?: string; taken?: boolean } | null>(null);
  const [v, setV] = useState({ serviceId: services[0]?.id ?? "", date: new Date().toISOString().slice(0, 10), time: "12:00", people: 2, name: "", phone: "", email: "", notes: "" });
  const submit = (force: boolean) =>
    start(async () => {
      const res = await addManualBooking(siteId, { ...v, force });
      setMsg(res);
      if (res.ok) {
        setV((x) => ({ ...x, name: "", phone: "", email: "", notes: "" }));
        setOpen(false);
      }
    });
  if (!open)
    return (
      <div className="flex items-center gap-3">
        <Button onClick={() => { setOpen(true); setMsg(null); }}>
          <Plus className="h-4 w-4" /> {t("Νέα κράτηση")}
        </Button>
        {msg?.ok ? <span className="text-sm text-emerald-300">{t("Η κράτηση προστέθηκε.")}</span> : null}
      </div>
    );
  return (
    <Card className="space-y-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">{t("Νέα κράτηση")}</h2>
        <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white" aria-label={t("Κλείσιμο")}>
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="text-sm text-white/60">{t("Για κρατήσεις από τηλέφωνο ή από κοντά. Η ώρα κλείνει και στο site.")}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <Label htmlFor="mb-service">{t("Υπηρεσία")}</Label>
          <select id="mb-service" value={v.serviceId} onChange={(e) => setV({ ...v, serviceId: e.target.value })} className={fieldClass}>
            {services.map((s) => (
              <option key={s.id} value={s.id} className="bg-neutral-900">{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="mb-date">{t("Ημερομηνία")}</Label>
          <input id="mb-date" type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="mb-time">{t("Ώρα")}</Label>
          <input id="mb-time" type="time" step={300} value={v.time} onChange={(e) => setV({ ...v, time: e.target.value })} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="mb-name">{t("Όνομα πελάτη")}</Label>
          <input id="mb-name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="mb-phone">{t("Τηλέφωνο")}</Label>
          <input id="mb-phone" type="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="mb-people">{t("Άτομα")}</Label>
          <input id="mb-people" type="number" min={1} value={v.people} onChange={(e) => setV({ ...v, people: Number(e.target.value) })} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="mb-email">{t("Email (προαιρετικό)")}</Label>
          <input id="mb-email" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="mb-notes">{t("Σημειώσεις")}</Label>
          <input id="mb-notes" value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} className={fieldClass} />
        </div>
      </div>
      {msg?.error ? <p className="text-sm text-red-300">{msg.error}</p> : null}
      {msg?.taken ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-200 ring-1 ring-amber-400/30">
          {t("Αυτή η ώρα είναι ήδη γεμάτη. Να προστεθεί παρόλα αυτά;")}
          <Button disabled={pending} onClick={() => submit(true)}>{t("Ναι, προσθήκη")}</Button>
        </div>
      ) : null}
      <Button disabled={pending} onClick={() => submit(false)}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Αποθήκευση κράτησης")}
      </Button>
    </Card>
  );
}

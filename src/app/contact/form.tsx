"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui";
import { submitLead } from "@/lib/leads";

const field = "w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-[15px] text-white placeholder:text-white/40 outline-none focus:border-purple-300";

/** One form for: "build it for me", several sites, or a question. */
export function ContactForm({ topic, templates, plans }: { topic: string; templates: { id: string; name: string }[]; plans: { id: string; name: string }[] }) {
  const t = useT();
  const [kind, setKind] = useState(["setup", "multisite", "contact", "report"].includes(topic) ? topic : "setup");
  const [state, action, pending] = useActionState(submitLead, undefined);
  // When the form appeared: bots send it within a second, people take longer.
  const startedRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);
  if (state?.ok)
    return (
      <div role="status" className="rounded-2xl border border-emerald-300/30 bg-emerald-400/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" aria-hidden />
        <h2 className="mt-3 font-display text-2xl font-bold">{t("Λάβαμε το αίτημά σας")}</h2>
        <p className="mt-2 text-white/75">
          {kind === "setup"
            ? t("Θα σας καλέσουμε μέσα σε μία εργάσιμη μέρα. Σας στείλαμε και επιβεβαίωση στο email σας.")
            : t("Θα σας απαντήσουμε μέσα σε μία εργάσιμη μέρα. Σας στείλαμε και επιβεβαίωση στο email σας.")}
        </p>
      </div>
    );
  const kinds = [
    { id: "setup", label: t("Φτιάξτε τη σελίδα για μένα") },
    { id: "multisite", label: t("Χρειάζομαι πολλές σελίδες") },
    { id: "contact", label: t("Έχω μια ερώτηση") },
    { id: "report", label: t("Αναφορά παράνομου περιεχομένου") },
  ];
  return (
    <form action={action} className="space-y-5 rounded-2xl border border-white/12 bg-white/[0.05] p-6 md:p-8">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-white/80">{t("Πώς μπορούμε να βοηθήσουμε;")}</legend>
        <div className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <label key={k.id} className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${kind === k.id ? "bg-navy text-snow ring-white" : "text-white/80 ring-white/20 hover:bg-white/10"}`}>
              <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="sr-only" />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <input ref={startedRef} type="hidden" name="started" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-white/80">
          {t("Ονοματεπώνυμο")}
          <input name="name" required autoComplete="name" className={`mt-1.5 ${field}`} />
        </label>
        <label className="block text-sm font-medium text-white/80">
          {t("Όνομα επιχείρησης")}
          <input name="business" autoComplete="organization" className={`mt-1.5 ${field}`} />
        </label>
        <label className="block text-sm font-medium text-white/80">
          Email
          <input name="email" type="email" required autoComplete="email" className={`mt-1.5 ${field}`} />
        </label>
        <label className="block text-sm font-medium text-white/80">
          {t("Τηλέφωνο")}
          <input name="phone" type="tel" required={kind === "setup"} autoComplete="tel" className={`mt-1.5 ${field}`} />
        </label>
        {kind === "setup" ? (
          <>
            <label className="block text-sm font-medium text-white/80">
              {t("Template που σας αρέσει")}
              <select name="template" defaultValue="" className={`mt-1.5 ${field}`}>
                <option value="" className="bg-neutral-900">{t("Δεν ξέρω ακόμα")}</option>
                {templates.map((x) => (
                  <option key={x.id} value={x.id} className="bg-neutral-900">{x.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-white/80">
              {t("Πακέτο")}
              <select name="plan" defaultValue="" className={`mt-1.5 ${field}`}>
                <option value="" className="bg-neutral-900">{t("Θα με συμβουλέψετε")}</option>
                {plans.map((x) => (
                  <option key={x.id} value={x.id} className="bg-neutral-900">{x.name}</option>
                ))}
              </select>
            </label>
          </>
        ) : null}
      </div>
      <label className="block text-sm font-medium text-white/80">
        {kind === "setup" ? t("Πείτε μας λίγα για την επιχείρησή σας (προαιρετικό)") : kind === "multisite" ? t("Πόσες σελίδες χρειάζεστε και για τι;") : kind === "report" ? t("Η διεύθυνση (URL) της σελίδας, τι ακριβώς είναι παράνομο και γιατί. Με την αποστολή δηλώνετε ότι οι πληροφορίες είναι ακριβείς και καλόπιστες.") : t("Μήνυμα")}
        <textarea name="message" rows={4} required={kind !== "setup"} className={`mt-1.5 ${field}`} />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <Button disabled={pending} className="px-6 py-3">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {kind === "setup" ? t("Ζητήστε να σας καλέσουμε") : t("Αποστολή")}
        </Button>
        {state?.error ? (
          <p role="alert" className="text-sm text-red-300">
            {state.error}
          </p>
        ) : null}
      </div>
      <p className="text-xs text-white/50">{t("Χρησιμοποιούμε τα στοιχεία σας μόνο για να σας απαντήσουμε.")}</p>
    </form>
  );
}

"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Send } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Button, Card, Label } from "@/components/ui";
import { createTicket, replyTicket } from "@/lib/support";

export function NewTicketForm({ sites }: { sites: { id: string; name: string }[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(createTicket, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-lg font-bold">{t("Νέο αίτημα")}</h2>
      <form ref={form} action={action} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Label htmlFor="subject">{t("Θέμα")}</Label>
            <input id="subject" name="subject" required minLength={3} maxLength={140} className={fieldClass} placeholder={t("π.χ. Θέλω να συνδέσω το domain μου")} />
          </div>
          <div>
            <Label htmlFor="siteId">{t("Για τη σελίδα")}</Label>
            <select id="siteId" name="siteId" className={fieldClass} defaultValue="">
              <option value="" className="bg-neutral-900">{t("Γενικό")}</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id} className="bg-neutral-900">{s.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <Label htmlFor="message">{t("Μήνυμα")}</Label>
          <textarea id="message" name="message" required minLength={5} rows={5} className={fieldClass} />
        </div>
        <div className="flex items-center gap-3">
          <Button disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t("Αποστολή")}
          </Button>
          <p role="status" aria-live="polite" className="text-sm">
            {state?.ok ? <span className="text-emerald-300">{t("Λάβαμε το αίτημά σας. Θα σας απαντήσουμε σύντομα.")}</span> : null}
            {state?.error ? <span className="text-red-300">{state.error}</span> : null}
          </p>
        </div>
      </form>
    </Card>
  );
}

export function TicketReplyForm({ ticketId }: { ticketId: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(replyTicket.bind(null, ticketId), undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="mt-4 flex flex-col gap-2 sm:flex-row">
      <label htmlFor={`reply-${ticketId}`} className="sr-only">{t("Απάντηση")}</label>
      <textarea id={`reply-${ticketId}`} name="message" rows={2} required className={fieldClass} placeholder={t("Γράψτε μια απάντηση…")} />
      <Button disabled={pending} variant="secondary" className="shrink-0">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("Αποστολή")}
      </Button>
      {state?.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
    </form>
  );
}

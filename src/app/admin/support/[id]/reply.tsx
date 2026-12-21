"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Send } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { Button, Card } from "@/components/ui";
import { adminReplyTicket } from "@/lib/support";

export function AdminReplyForm({ ticketId, closed }: { ticketId: string; closed: boolean }) {
  const [state, action, pending] = useActionState(adminReplyTicket.bind(null, ticketId), undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <Card className="p-5">
      <form ref={form} action={action} className="space-y-3">
        <label htmlFor="admin-reply" className="block text-sm font-semibold">
          Απάντηση {closed ? "(το αίτημα είναι κλειστό, η απάντηση θα το ξανανοίξει)" : ""}
        </label>
        <textarea id="admin-reply" name="message" rows={5} className={fieldClass} placeholder="Ο πελάτης θα λάβει email με την απάντηση." />
        <div className="flex flex-wrap items-center gap-4">
          <Button disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Αποστολή
          </Button>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="close" className="h-4 w-4 accent-amber-400" /> Κλείσιμο αιτήματος
          </label>
          <p role="status" aria-live="polite" className="text-sm">
            {state?.ok ? <span className="text-emerald-300">Στάλθηκε.</span> : null}
            {state?.error ? <span className="text-red-300">{state.error}</span> : null}
          </p>
        </div>
      </form>
    </Card>
  );
}

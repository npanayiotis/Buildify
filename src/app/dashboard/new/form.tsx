"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { Button, Card, Input, Label, PagePreview } from "@/components/ui";
import { cn } from "@/lib/utils";
import { createSite, type ActionState } from "../actions";
import { useT } from "@/components/i18n";

type T = { id: string; name: string; category: string; description: string; plan: string | null };

export function NewSiteForm({ templates, initialTemplate, plan, interval }: { templates: T[]; initialTemplate: string; plan?: string; interval?: string }) {
  const tr = useT();
  const [selected, setSelected] = useState(initialTemplate);
  const [state, action, pending] = useActionState<ActionState, FormData>(createSite, undefined);

  return (
    <form action={action} className="mt-8">
      <input type="hidden" name="templateId" value={selected} />
      {plan ? <input type="hidden" name="plan" value={plan} /> : null}
      {interval ? <input type="hidden" name="interval" value={interval} /> : null}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setSelected(t.id)}
            className={cn(
              "relative overflow-hidden rounded-2xl border-2 bg-white/[0.06] text-left transition",
              selected === t.id ? "border-purple-500 shadow-lg shadow-purple-900/40" : "border-transparent ring-1 ring-white/15 hover:ring-white/15",
            )}
          >
            <PagePreview src={`/templates/${t.id}/view`} />
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-300">{t.category}</span>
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

      <Card className="sticky bottom-4 mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label htmlFor="name">{tr("Όνομα επιχείρησης")}</Label>
          <Input id="name" name="name" required minLength={2} maxLength={80} placeholder={tr("π.χ. Καφέ Λεμόνι")} />
        </div>
        <Button type="submit" disabled={pending} className="py-3 sm:w-auto">
          {pending ? tr("Δημιουργία...") : tr("Δημιουργία & επεξεργασία")}
        </Button>
      </Card>
      {state?.error ? <p className="mt-3 text-sm text-red-300">{state.error}</p> : null}
    </form>
  );
}

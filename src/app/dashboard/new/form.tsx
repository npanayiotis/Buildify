"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { Button, Card, Input, Label, PagePreview } from "@/components/ui";
import { cn } from "@/lib/utils";
import { createSite, type ActionState } from "../actions";

type T = { id: string; name: string; category: string; description: string };

export function NewSiteForm({ templates, initialTemplate }: { templates: T[]; initialTemplate: string }) {
  const [selected, setSelected] = useState(initialTemplate);
  const [state, action, pending] = useActionState<ActionState, FormData>(createSite, undefined);

  return (
    <form action={action} className="mt-8">
      <input type="hidden" name="templateId" value={selected} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setSelected(t.id)}
            className={cn(
              "relative overflow-hidden rounded-2xl border-2 bg-white text-left transition",
              selected === t.id ? "border-indigo-600 shadow-lg shadow-indigo-100" : "border-transparent ring-1 ring-zinc-200 hover:ring-zinc-300",
            )}
          >
            <PagePreview src={`/templates/${t.id}/view`} />
            <div className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">{t.category}</div>
              <div className="mt-0.5 font-semibold">{t.name}</div>
            </div>
            {selected === t.id ? (
              <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-indigo-600 text-white">
                <Check className="h-4 w-4" />
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <Card className="sticky bottom-4 mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label htmlFor="name">Όνομα επιχείρησης</Label>
          <Input id="name" name="name" required minLength={2} maxLength={80} placeholder="π.χ. Καφέ Λεμόνι" />
        </div>
        <Button type="submit" disabled={pending} className="py-3 sm:w-auto">
          {pending ? "Δημιουργία..." : "Δημιουργία & επεξεργασία"}
        </Button>
      </Card>
      {state?.error ? <p className="mt-3 text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}

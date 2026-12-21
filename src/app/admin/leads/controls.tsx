"use client";

import { useState, useTransition } from "react";
import { setLeadStatus } from "@/lib/leads";

const STATUSES = [
  { id: "new", label: "Νέο" },
  { id: "contacted", label: "Επικοινωνήσαμε" },
  { id: "won", label: "Έγινε πελάτης" },
  { id: "lost", label: "Δεν προχώρησε" },
] as const;

export function LeadControls({ id, status, note }: { id: string; status: string; note: string }) {
  const [pending, start] = useTransition();
  const [text, setText] = useState(note);
  return (
    <div className="w-full space-y-2 sm:w-64">
      <label className="block text-xs text-white/55">
        Κατάσταση
        <select
          defaultValue={status}
          disabled={pending}
          onChange={(e) => start(() => setLeadStatus(id, e.target.value as (typeof STATUSES)[number]["id"]))}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s.id} value={s.id} className="bg-neutral-900">
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs text-white/55">
        Σημείωση
        <textarea
          value={text}
          rows={2}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => text !== note && start(() => setLeadStatus(id, status as (typeof STATUSES)[number]["id"], text))}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
        />
      </label>
    </div>
  );
}

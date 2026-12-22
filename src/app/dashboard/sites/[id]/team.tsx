"use client";

import { useActionState, useTransition } from "react";
import { Loader2, Trash2, UserPlus } from "lucide-react";
import { fieldClass } from "@/components/dashboard-bits";
import { useT } from "@/components/i18n";
import { Badge, Button } from "@/components/ui";
import { changeMemberRole, inviteMember, removeMember } from "./team-actions";

type Member = { id: string; email: string; role: "manager" | "staff"; accepted: boolean };

export function TeamManager({ siteId, members }: { siteId: string; members: Member[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(inviteMember.bind(null, siteId), undefined);
  const [busy, start] = useTransition();
  return (
    <div className="space-y-5">
      {members.length ? (
        <ul className="divide-y divide-white/10">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="min-w-0 flex-1 truncate font-medium">{m.email}</span>
              {m.accepted ? <Badge color="green">{t("Ενεργό")}</Badge> : <Badge color="yellow">{t("Σε αναμονή")}</Badge>}
              <label className="sr-only" htmlFor={`role-${m.id}`}>{t("Ρόλος")}</label>
              <select
                id={`role-${m.id}`}
                value={m.role}
                disabled={busy}
                onChange={(e) => start(() => changeMemberRole(siteId, m.id, e.target.value as Member["role"]))}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-sm"
              >
                <option value="manager" className="bg-neutral-900">{t("Διαχειριστής")}</option>
                <option value="staff" className="bg-neutral-900">{t("Προσωπικό")}</option>
              </select>
              <button
                onClick={() => confirm(t("Αφαίρεση του {email};", { email: m.email })) && start(() => removeMember(siteId, m.id))}
                className="rounded-lg p-2 text-white/50 hover:bg-red-500/10 hover:text-red-300"
                aria-label={t("Αφαίρεση του {email}", { email: m.email })}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <form action={action} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="invite-email" className="sr-only">{t("Email μέλους της ομάδας")}</label>
        <input id="invite-email" name="email" type="email" required placeholder={t("Email μέλους της ομάδας")} className={fieldClass} />
        <label htmlFor="invite-role" className="sr-only">{t("Ρόλος")}</label>
        <select id="invite-role" name="role" defaultValue="staff" className={`${fieldClass} sm:w-44`}>
          <option value="staff" className="bg-neutral-900">{t("Προσωπικό")}</option>
          <option value="manager" className="bg-neutral-900">{t("Διαχειριστής")}</option>
        </select>
        <Button disabled={pending} className="shrink-0">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} {t("Πρόσκληση")}
        </Button>
      </form>
      <div role="status" aria-live="polite" className="text-sm">
        {state?.error ? <p className="text-red-300">{state.error}</p> : null}
        {state?.ok ? (
          <p className="text-emerald-300">
            {t("Η πρόσκληση στάλθηκε. Μπορείτε επίσης να στείλετε αυτόν τον σύνδεσμο:")}{" "}
            <span className="break-all font-mono text-xs text-white/80">{state.link}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

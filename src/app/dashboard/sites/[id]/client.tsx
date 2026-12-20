"use client";

import { useActionState, useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Rocket } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { connectDomain, publish, renameSite, type ActionState } from "../../actions";

export function PublishButton({ siteId, label }: { siteId: string; label: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>();
  const router = useRouter();
  return (
    <div>
      <Button
        disabled={pending}
        onClick={() =>
          start(async () => {
            setResult(await publish(siteId));
            router.refresh();
          })
        }
        className="py-3"
      >
        <Rocket className="h-4 w-4" /> {pending ? "Δημοσίευση... (έως 1 λεπτό)" : label}
      </Button>
      {result?.ok ? (
        <p className="mt-3 text-sm text-emerald-700">
          Η σελίδα είναι online:{" "}
          <a href={result.ok} target="_blank" rel="noreferrer" className="font-semibold underline">
            {result.ok}
          </a>
        </p>
      ) : null}
      {result?.error ? <p className="mt-3 text-sm text-red-600">{result.error}</p> : null}
    </div>
  );
}

export function DomainForm({ siteId, current }: { siteId: string; current: string | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(connectDomain.bind(null, siteId), undefined);
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row">
      <Input name="domain" defaultValue={current ?? ""} placeholder="www.epixeirisi.com" required />
      <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
        {pending ? "Σύνδεση..." : current ? "Αλλαγή" : "Σύνδεση domain"}
      </Button>
      {state?.error ? <p className="text-sm text-red-600 sm:hidden">{state.error}</p> : null}
      {state?.error ? <p className="hidden text-sm text-red-600 sm:block sm:self-center">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-emerald-700 sm:self-center">{state.ok}</p> : null}
    </form>
  );
}

export function RenameForm({ siteId, name }: { siteId: string; name: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(renameSite.bind(null, siteId), undefined);
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
        Αποθήκευση
      </Button>
      {state?.ok ? <span className="text-sm text-emerald-700">{state.ok}</span> : null}
      {state?.error ? <span className="text-sm text-red-600">{state.error}</span> : null}
    </form>
  );
}

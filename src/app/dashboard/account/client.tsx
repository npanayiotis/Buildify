"use client";

import { useActionState, useState } from "react";
import { Button, Input, Label } from "@/components/ui";
import { useT } from "@/components/i18n";
import { closeMyAccount, type CloseState } from "./actions";

export function CloseAccountForm({ word }: { word: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<CloseState, FormData>(closeMyAccount, undefined);
  if (!open) {
    return (
      <Button type="button" variant="danger" onClick={() => setOpen(true)}>
        {t("Κλείσιμο λογαριασμού")}
      </Button>
    );
  }
  return (
    <form action={action} className="max-w-md space-y-4">
      <div>
        <Label htmlFor="confirm">{t("Γράψτε {word} για επιβεβαίωση", { word })}</Label>
        <Input id="confirm" name="confirm" autoComplete="off" required />
      </div>
      <div>
        <Label htmlFor="password">{t("Ο κωδικός σας")}</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="danger" disabled={pending}>
          {pending ? t("Μισό λεπτό...") : t("Κλείσιμο λογαριασμού οριστικά")}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          {t("Άκυρο")}
        </Button>
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-red-300">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

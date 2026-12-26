"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, CreditCard, LifeBuoy, Link2, Lock, MailCheck, RefreshCw, Rocket, Share2 } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button, Input, Label } from "@/components/ui";
import type { PlanId } from "@/lib/plans";
import { changePlan, claimDomain, connectDomain, createPreviewLink, publish, removePreviewLink, renameSite, saveIntegrations, saveReviews, startCheckout, startTrial, type ActionState } from "../../actions";
import { createTicket, type TicketState } from "@/lib/support";
import { resendVerification } from "../../verify-actions";

function Result({ state }: { state: ActionState }) {
  if (state?.ok && !state.ok.startsWith("http")) return <p className="text-sm text-emerald-300">{state.ok}</p>;
  if (state?.error) return <p className="text-sm text-red-300">{state.error}</p>;
  return null;
}

/** Sends the email confirmation link again, next to the free-week button. */
function ResendLink() {
  const t = useT();
  const [state, action, pending] = useActionState(resendVerification, undefined);
  return (
    <form action={action} className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button disabled={pending} className="rounded-lg border border-hair px-3 py-1.5 text-sm font-semibold hover:bg-white/5 disabled:opacity-60">
        <MailCheck className="mr-1.5 inline h-4 w-4 align-[-3px]" aria-hidden />
        {pending ? t("Αποστολή...") : t("Στείλτε ξανά το email")}
      </button>
      {state?.ok ? <span className="text-sm text-emerald-300">{state.ok}</span> : null}
      {state?.error ? <span className="text-sm text-red-300">{state.error}</span> : null}
    </form>
  );
}

/** Puts the site online for a free week, once per account, after the owner has confirmed their email. */
export function TrialButton({ siteId, label, variant = "primary", needsEmail = false }: { siteId: string; label?: string; variant?: "primary" | "secondary"; needsEmail?: boolean }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>();
  const showResend = result?.verify || (needsEmail && !result);
  return (
    <div className="flex max-w-md flex-col items-start gap-1.5">
      <Button
        type="button"
        variant={variant}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await startTrial(siteId);
            setResult(res);
            router.refresh();
          })
        }
      >
        <Rocket className="h-4 w-4" aria-hidden /> {pending ? t("Δημοσίευση...") : (label ?? t("Online δωρεάν για 7 μέρες"))}
      </Button>
      {result?.error ? <p className="text-sm text-red-300">{result.error}</p> : null}
      {needsEmail && !result ? <p className="text-sm text-white/65">{t("Πρώτα επιβεβαιώστε το email σας από τον σύνδεσμο που σας στείλαμε.")}</p> : null}
      {showResend ? <ResendLink /> : null}
    </div>
  );
}

export function PublishButton({ siteId, label }: { siteId: string; label: string }) {
  const t = useT();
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
        <Rocket className="h-4 w-4" /> {pending ? t("Δημοσίευση... (έως 1 λεπτό)") : label}
      </Button>
      {result?.ok ? (
        <p className="mt-3 text-sm text-emerald-300">
          {t("Η σελίδα είναι online:")}{" "}
          <a href={result.ok} target="_blank" rel="noreferrer" className="font-semibold underline">
            {result.ok}
          </a>
        </p>
      ) : null}
      {result?.error ? <p className="mt-3 text-sm text-red-300">{result.error}</p> : null}
    </div>
  );
}

export function ChangePlanButton({ siteId, plan, interval, label }: { siteId: string; plan: PlanId; interval?: "month" | "year"; label: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>();
  const router = useRouter();
  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        className="w-full"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await changePlan(siteId, plan, interval);
            setResult(res);
            if (res?.ok) router.push(`/dashboard/sites/${siteId}/settings?plan=${plan}#plan`);
            else router.refresh();
          })
        }
      >
        {pending ? "..." : label}
      </Button>
      <Result state={result} />
    </div>
  );
}

export function DomainForm({ siteId, current }: { siteId: string; current: string | null }) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(connectDomain.bind(null, siteId), undefined);
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input name="domain" defaultValue={current ?? ""} placeholder="www.epixeirisi.com" required aria-label={t("Το domain σας")} autoCapitalize="none" spellCheck={false} />
        <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
          {pending ? t("Σύνδεση...") : current ? t("Αλλαγή") : t("Σύνδεση domain")}
        </Button>
      </div>
      {state?.claim ? null : <Result state={state} />}
      {state?.claim ? <ClaimDomain key={state.claim.value} siteId={siteId} first={state} /> : null}
    </form>
  );
}

/** The domain is on another Syrvane site: a TXT record that only the domain's controller can add moves it here. */
function ClaimDomain({ siteId, first }: { siteId: string; first: NonNullable<ActionState> }) {
  const t = useT();
  const [state, setState] = useState<ActionState>(first);
  const [pending, start] = useTransition();
  const claim = state?.claim ?? first.claim!;
  if (state?.ok) return <Result state={state} />;
  return (
    <div className="space-y-3 rounded-xl bg-white/5 p-4 text-sm ring-1 ring-amber-300/40">
      <p className="text-amber-100">{state?.error}</p>
      <p className="text-white/75">
        {t("Εκεί που αγοράσατε το {domain}, στις ρυθμίσεις DNS, προσθέστε αυτή την εγγραφή. Δεν αλλάζει τίποτα στη σελίδα σας, απλώς δείχνει ότι το domain το ελέγχετε εσείς.", { domain: claim.domain })}
      </p>
      <table className="w-full text-left font-mono text-xs">
        <thead className="text-white/60">
          <tr>
            <th className="py-1">{t("Τύπος")}</th>
            <th className="py-1">{t("Όνομα")}</th>
            <th className="py-1">{t("Τιμή")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="py-1">TXT</td>
            <td className="py-1">
              {claim.name} <CopyValue value={claim.name} />
            </td>
            <td className="break-all py-1">
              {claim.value} <CopyValue value={claim.value} />
            </td>
          </tr>
        </tbody>
      </table>
      <p className="text-xs text-white/60">{t("Μόλις το επιβεβαιώσουμε, το domain περνά στη σελίδα σας και ενημερώνουμε την άλλη σελίδα. Μετά μπορείτε να σβήσετε την εγγραφή.")}</p>
      <Button type="button" variant="secondary" disabled={pending} onClick={() => start(async () => setState(await claimDomain(siteId, claim.domain)))}>
        {pending ? t("Έλεγχος...") : t("Την πρόσθεσα, ελέγξτε")}
      </Button>
    </div>
  );
}

/**
 * "We'll do it with you": the owner asks Syrvane support for help connecting their domain.
 * The domain stays theirs; we never ask for passwords, we guide them or use the access their provider lets them share.
 */
export function DomainHelp({ siteId, domain }: { siteId: string; domain: string | null }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<TicketState, FormData>(async (prev, form) => {
    const provider = String(form.get("provider") ?? "");
    const lines = [
      `${t("Domain")}: ${String(form.get("domain") ?? "").trim() || t("δεν έχω ακόμα")}`,
      `${t("Πάροχος")}: ${provider}`,
      `${t("Τηλέφωνο για να με πάρετε")}: ${String(form.get("phone") ?? "").trim() || "-"}`,
      "",
      String(form.get("note") ?? "").trim(),
    ];
    const data = new FormData();
    data.set("siteId", siteId);
    data.set("subject", `${t("Βοήθεια με domain")}: ${String(form.get("domain") ?? "").trim() || t("νέο domain")}`);
    data.set("message", lines.join("\n").trim());
    return createTicket(prev, data);
  }, undefined);

  if (state?.ok)
    return (
      <p className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-500/30">
        {t("Λάβαμε το αίτημά σας. Θα σας απαντήσουμε μέσα σε μία εργάσιμη. Θα το βρείτε και στην Υποστήριξη.")}
      </p>
    );
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-sm font-medium text-violet-brand hover:underline">
        <LifeBuoy className="h-4 w-4" aria-hidden /> {t("Χρειάζεστε βοήθεια; Το κάνουμε μαζί σας")}
      </button>
    );
  return (
    <form action={action} className="space-y-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/15">
      <p className="text-sm font-semibold">{t("Βοήθεια με το domain σας")}</p>
      <p className="text-xs text-white/60">{t("Το domain μένει δικό σας. Σας καθοδηγούμε βήμα-βήμα στο τηλέφωνο ή με μήνυμα. Δεν θα σας ζητήσουμε ποτέ κωδικούς.")}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="help-domain">{t("Το domain σας (αν το έχετε)")}</Label>
          <Input id="help-domain" name="domain" defaultValue={domain ?? ""} placeholder="www.epixeirisi.com" autoCapitalize="none" spellCheck={false} />
        </div>
        <div>
          <Label htmlFor="help-provider">{t("Πού το αγοράσατε;")}</Label>
          <Input id="help-provider" name="provider" maxLength={80} placeholder={t("Το όνομα της εταιρείας, ή «δεν έχω αγοράσει ακόμα»")} />
        </div>
      </div>
      <div>
        <Label htmlFor="help-phone">{t("Τηλέφωνο για να σας πάρουμε (προαιρετικό)")}</Label>
        <Input id="help-phone" name="phone" type="tel" inputMode="tel" maxLength={40} />
      </div>
      <div>
        <Label htmlFor="help-note">{t("Τι χρειάζεστε;")}</Label>
        <textarea
          id="help-note"
          name="note"
          rows={3}
          maxLength={2000}
          defaultValue={t("Θέλω βοήθεια να συνδέσω το domain μου με τη σελίδα.")}
          className="w-full rounded-xl bg-white/[0.06] px-4 py-3 text-sm text-white ring-1 ring-white/15 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      {state?.error ? <p className="text-sm text-red-300">{state.error}</p> : null}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending} variant="secondary">
          {pending ? t("Αποστολή...") : t("Στείλτε μου βοήθεια")}
        </Button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-white/60 hover:text-white">
          {t("Άκυρο")}
        </button>
      </div>
    </form>
  );
}

/** A private link to show the unpublished site to someone (a partner, a friend) before paying. */
export function SharePreview({ siteId, initialUrl, siteName }: { siteId: string; initialUrl: string | null; siteName: string }) {
  const t = useT();
  const [url, setUrl] = useState(initialUrl);
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const copy = async (value: string) => {
    await navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  if (!url)
    return (
      <div>
        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res: { url?: string; error?: string } = await createPreviewLink(siteId).catch(() => ({ error: t("Κάτι πήγε στραβά. Δοκιμάστε ξανά.") }));
              if (res.url) setUrl(res.url);
              else setError(res.error ?? "");
            })
          }
        >
          <Link2 className="h-4 w-4" aria-hidden /> {pending ? t("Δημιουργία...") : t("Φτιάξτε σύνδεσμο προεπισκόπησης")}
        </Button>
        {error ? <p className="mt-2 text-sm text-red-300">{error}</p> : null}
      </div>
    );
  const text = t("Ρίξε μια ματιά στη νέα μας σελίδα, {name}:", { name: siteName });
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label={t("Σύνδεσμος προεπισκόπησης")} className="font-mono text-xs" />
        <Button type="button" variant="secondary" onClick={() => copy(url)} className="shrink-0">
          {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {copied ? t("Αντιγράφηκε") : t("Αντιγραφή")}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-violet-brand hover:underline">
          <Share2 className="h-4 w-4" aria-hidden /> {t("Αποστολή με WhatsApp")}
        </a>
        <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-violet-brand hover:underline">
          {t("Άνοιγμα")}
        </a>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await removePreviewLink(siteId);
              setUrl(null);
            })
          }
          className="text-white/55 hover:text-red-300"
        >
          {t("Απενεργοποίηση συνδέσμου")}
        </button>
      </div>
    </div>
  );
}

/** Copies one DNS value, so nobody has to retype it at their domain provider. */
export function CopyValue({ value }: { value: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard?.writeText(value).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-sans font-medium text-violet-brand hover:bg-white/10"
      aria-label={`${t("Αντιγραφή")} ${value}`}
    >
      {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {done ? t("Αντιγράφηκε") : t("Αντιγραφή")}
    </button>
  );
}

/** Asks the server again whether the DNS records are in place. */
export function RecheckDomain() {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(() => router.refresh())}
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/15 disabled:opacity-60"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} aria-hidden />
      {pending ? t("Έλεγχος...") : t("Έλεγχος ξανά")}
    </button>
  );
}

export function RenameForm({ siteId, name }: { siteId: string; name: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(renameSite.bind(null, siteId), undefined);
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input name="name" defaultValue={name} required minLength={2} maxLength={80} aria-label={t("Όνομα site")} />
        <Button type="submit" disabled={pending} variant="secondary" className="shrink-0">
          {t("Αποθήκευση")}
        </Button>
      </div>
      <Result state={state} />
    </form>
  );
}

export function IntegrationsForm(props: {
  siteId: string;
  gaId: string;
  metaPixelId: string;
  notifyEmail: string;
  googleVerification: string;
  accountEmail: string;
  analytics: boolean;
  emailNotifications: boolean;
}) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(saveIntegrations.bind(null, props.siteId), undefined);
  const locked = (plan: string) => (
    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/60">
      <Lock className="h-3 w-3" /> {plan}
    </span>
  );
  return (
    <form action={action} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <Label htmlFor="gaId">
            Google Analytics (Measurement ID){!props.analytics ? locked(t("Επιχείρηση")) : null}
          </Label>
          <Input id="gaId" name="gaId" defaultValue={props.gaId} placeholder="G-XXXXXXXXXX" disabled={!props.analytics} />
          <p className="mt-1 text-xs text-white/45">{t("Δείτε πόσοι επισκέπτονται τη σελίδα σας, από πού και τι διαβάζουν.")}</p>
        </div>
        <div>
          <Label htmlFor="metaPixelId">
            Meta Pixel ID{!props.analytics ? locked(t("Επιχείρηση")) : null}
          </Label>
          <Input id="metaPixelId" name="metaPixelId" defaultValue={props.metaPixelId} placeholder="123456789012345" disabled={!props.analytics} />
          <p className="mt-1 text-xs text-white/45">{t("Για διαφημίσεις σε Facebook και Instagram.")}</p>
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="googleVerification">Google Search Console</Label>
          <Input id="googleVerification" name="googleVerification" defaultValue={props.googleVerification} placeholder={t("Κωδικός επιβεβαίωσης (ετικέτα HTML)")} />
          <p className="mt-1 text-xs text-white/45">
            {t("Για να εμφανίζεται η σελίδα σας στο Google πιο γρήγορα και να βλέπετε τι ψάχνουν οι πελάτες σας.")}{" "}
            <a href="/help/google" target="_blank" className="font-semibold text-violet-brand hover:underline">
              {t("Οδηγός")}
            </a>
          </p>
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="notifyEmail">
            {t("Email της επιχείρησης")}
            {!props.emailNotifications ? locked(t("E-shop")) : null}
          </Label>
          <Input
            id="notifyEmail"
            name="notifyEmail"
            type="email"
            defaultValue={props.notifyEmail}
            placeholder={props.accountEmail}
            disabled={!props.emailNotifications}
          />
          <p className="mt-1 text-xs text-white/45">
            {t("Εδώ έρχονται οι ειδοποιήσεις για μηνύματα, κρατήσεις και παραγγελίες. Όταν οι πελάτες σας απαντούν στα email τους, η απάντηση έρχεται σε αυτό το email. Κενό = το email του λογαριασμού σας.")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit" variant="secondary" disabled={pending}>
          {t("Αποθήκευση")}
        </Button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** Google reviews: the review link (shown as a button in the reviews section) and the automatic request emails. */
export function ReviewsForm({ siteId, reviewUrl, reviewAsk, booking, shop }: { siteId: string; reviewUrl: string; reviewAsk: boolean; booking: boolean; shop: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(saveReviews.bind(null, siteId), undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="reviewUrl">{t("Σύνδεσμος για κριτικές Google")}</Label>
        <Input id="reviewUrl" name="reviewUrl" type="url" defaultValue={reviewUrl} placeholder="https://g.page/r/..." />
        <p className="mt-1 text-xs text-white/45">
          {t("Στο προφίλ της επιχείρησής σας στο Google πατήστε «Ζητήστε κριτικές» και αντιγράψτε τον σύνδεσμο. Θα εμφανίζεται κουμπί «Αφήστε μας κριτική» στην ενότητα με τις κριτικές της σελίδας σας.")}
        </p>
      </div>
      {booking || shop ? (
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="reviewAsk" defaultChecked={reviewAsk} className="mt-1 h-4 w-4 accent-violet-500" />
          <span>
            <span className="font-semibold">{t("Ζητήστε κριτική με email")}</span>
            <span className="block text-white/55">
              {booking && shop
                ? t("Ένα email στον πελάτη την επόμενη μέρα του ραντεβού του, ή όταν η παραγγελία του ολοκληρωθεί. Μόνο μία φορά, με το όνομα της επιχείρησής σας.")
                : booking
                  ? t("Ένα email στον πελάτη την επόμενη μέρα του ραντεβού του. Μόνο μία φορά, με το όνομα της επιχείρησής σας.")
                  : t("Ένα email στον πελάτη όταν η παραγγελία του ολοκληρωθεί. Μόνο μία φορά, με το όνομα της επιχείρησής σας.")}
            </span>
            <span className="mt-1 block text-white/55">
              {t("Μόνο μία φορά για κάθε πελάτη. Οι φόρμες κράτησης και παραγγελίας τούς ενημερώνουν από πριν και τους αφήνουν να το αρνηθούν, και δεν ζητάμε κριτική μόνο από ικανοποιημένους, όπως ορίζει η Google.")}
            </span>
          </span>
        </label>
      ) : null}
      <div className="flex items-center gap-4">
        <Button type="submit" variant="secondary" disabled={pending}>
          {t("Αποθήκευση")}
        </Button>
        <Result state={state} />
      </div>
    </form>
  );
}

export type PlanCard = { id: PlanId; name: string; tagline: string; monthly: string; yearlyPerMonth: string; yearly: string; features: string[] };

/**
 * Plan picker in the site's dashboard: monthly or yearly, then either Stripe checkout (first time)
 * or a direct switch of the existing subscription (prorated by Stripe).
 */
export function PlanChooser(props: {
  siteId: string;
  plans: PlanCard[];
  current: PlanId | null;
  currentInterval: "month" | "year";
  needsCheckout: boolean;
  suggested?: PlanId | null;
}) {
  const t = useT();
  const [interval, setInterval] = useState<"month" | "year">(props.currentInterval);
  return (
    <div>
      <div role="group" aria-label={t("Περίοδος χρέωσης")} className="mb-5 inline-flex rounded-xl bg-white/[0.06] p-1 ring-1 ring-white/10">
        {(["month", "year"] as const).map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={interval === i}
            onClick={() => setInterval(i)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${interval === i ? "bg-navy text-snow" : "text-white/75 hover:text-white"}`}
          >
            {i === "month" ? t("Μηνιαία") : t("Ετήσια")}
            {i === "year" ? <span className={`ml-2 text-xs ${interval === i ? "text-emerald-700" : "text-emerald-300"}`}>{t("2 μήνες δώρο")}</span> : null}
          </button>
        ))}
      </div>
      {props.needsCheckout ? (
        <p className="mb-5 flex items-start gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 ring-1 ring-emerald-400/30">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
          <span>
            <strong>{t("Εγγύηση 14 ημερών.")}</strong> {t("Αν δεν σας αρέσει, ακυρώνετε μέσα σε 14 μέρες και παίρνετε πίσω όλα τα χρήματα, χωρίς ερωτήσεις.")}
          </span>
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {props.plans.map((p) => {
          const current = p.id === props.current && interval === props.currentInterval;
          const suggested = !props.current && p.id === props.suggested;
          return (
            <div
              key={p.id}
              className={
                current || suggested
                  ? "flex flex-col rounded-2xl bg-snow p-5 ring-2 ring-violet-brand shadow-[0_8px_24px_-12px_rgba(91,61,245,0.35)]"
                  : "flex flex-col rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-lg font-bold">{p.name}</div>
                {current ? (
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">{t("Τρέχον")}</span>
                ) : suggested ? (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">{t("Για το template σας")}</span>
                ) : null}
              </div>
              <p className="text-sm text-white/60">{p.tagline}</p>
              <div className="mt-3">
                <span className="font-display text-3xl font-extrabold">{interval === "year" ? p.yearlyPerMonth : p.monthly}</span>
                <span className="text-sm text-white/55"> {t("/ μήνα")}</span>
                {interval === "year" ? <p className="text-xs text-white/50">{t("{amount} τον χρόνο", { amount: p.yearly })}</p> : null}
              </div>
              <ul className="mt-4 flex-1 space-y-1.5 text-sm text-white/75">
                {p.features.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
              <div className="mt-5">
                {current ? null : props.needsCheckout ? (
                  <form action={startCheckout.bind(null, props.siteId, p.id, interval)}>
                    <Button className="w-full">
                      <CreditCard className="h-4 w-4" /> {t("Επιλογή & πληρωμή")}
                    </Button>
                  </form>
                ) : (
                  <ChangePlanButton siteId={props.siteId} plan={p.id} interval={interval} label={t("Αλλαγή σε {plan}", { plan: p.name })} />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-white/50">
        {t("Τελικές τιμές, χωρίς επιπλέον χρεώσεις. Η πληρωμή γίνεται με ασφάλεια μέσω Stripe και η κάρτα χρεώνεται αυτόματα κάθε μήνα (ή χρόνο). Το τιμολόγιο έρχεται στο email σας. Αλλαγή ή ακύρωση όποτε θέλετε.")}{" "}
        {t("Με την πληρωμή αποδέχεστε τους")}{" "}
        <a href="/legal/terms" target="_blank" className="underline underline-offset-2 hover:text-white">
          {t("Όρους χρήσης")}
        </a>
        . {t("Μέσα σε 14 ημέρες από την πρώτη πληρωμή μπορείτε να ακυρώσετε με πλήρη επιστροφή χρημάτων.")}
      </p>
    </div>
  );
}

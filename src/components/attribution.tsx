"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useT } from "@/components/i18n";
import { ATTRIBUTION_COOKIE, CONSENT_COOKIE, type Attribution } from "@/lib/attribution";

/**
 * Where a visitor came from (UTM tags, ?ref= partner code, referring site), so a sign-up can be credited to the
 * partner or campaign that brought them.
 *
 * - The source is always kept in memory for the current visit (nothing is stored on the device), and the sign-up
 *   form sends it along: someone who signs up straight away counts for the partner without any cookie.
 * - Remembering it for 90 days needs a cookie, so it is written only after the visitor says yes (ePrivacy Art. 5(3)).
 *   The answer itself is kept in `syr_consent`, which only records that choice.
 */

const DAYS_SOURCE = 90;
const DAYS_CHOICE = 180;
/** Pages where the question would be out of place: the signed-in app, customers' sites, previews. */
const PRIVATE = ["/dashboard", "/admin", "/s/", "/share", "/editor", "/api", "/account-closed", "/preview"];
export const OPEN_EVENT = "syr-consent-open";

let visitSource: Attribution | null = null;

const readCookie = (name: string) => {
  try {
    const raw = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
    return raw ? decodeURIComponent(raw.slice(name.length + 1)) : null;
  } catch {
    return null;
  }
};
const secure = () => (location.protocol === "https:" ? "; Secure" : "");
const writeCookie = (name: string, value: string, days: number) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${days * 86400}; Path=/; SameSite=Lax${secure()}`;
};

/** This visit's source, encoded like the cookie, for the sign-up form (the cookie wins on the server). */
export function visitSourceValue() {
  return visitSource ? encodeURIComponent(JSON.stringify(visitSource)) : "";
}

/** The visitor's choice: "yes", "no", or null if not asked yet. */
export function consentChoice(): "yes" | "no" | null {
  const v = readCookie(CONSENT_COOKIE);
  return v === "yes" || v === "no" ? v : null;
}

/** Saves the choice. Yes writes this visit's source (if any); no removes any source already kept. */
export function setConsent(yes: boolean) {
  try {
    writeCookie(CONSENT_COOKIE, yes ? "yes" : "no", DAYS_CHOICE);
    if (yes && visitSource) writeCookie(ATTRIBUTION_COOKIE, JSON.stringify(visitSource), DAYS_SOURCE);
    if (!yes) document.cookie = `${ATTRIBUTION_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax${secure()}`;
    window.dispatchEvent(new Event("syr-consent-changed"));
  } catch {
    /* never block the page */
  }
}

function sourceFromPage(): { value: Attribution; tagged: boolean } | null {
  const url = new URL(window.location.href);
  const q = url.searchParams;
  const tagged = q.has("utm_source") || q.has("ref");
  let referrer = "";
  if (document.referrer) {
    const r = new URL(document.referrer);
    if (r.host !== url.host) referrer = r.host;
  }
  if (!tagged && !referrer) return null;
  return {
    tagged,
    value: {
      utmSource: q.get("utm_source") ?? undefined,
      utmMedium: q.get("utm_medium") ?? undefined,
      utmCampaign: q.get("utm_campaign") ?? undefined,
      ref: q.get("ref") ?? undefined,
      referrer: referrer || undefined,
      landing: url.pathname.slice(0, 200),
    },
  };
}

export function AttributionCapture() {
  const t = useT();
  const path = usePathname() ?? "/";
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    try {
      const found = sourceFromPage();
      // First touch for the visit; a new campaign or partner link replaces it.
      if (found && (!visitSource || found.tagged)) visitSource = found.value;
      const choice = consentChoice();
      if (choice === "yes" && found && (found.tagged || !readCookie(ATTRIBUTION_COOKIE))) {
        writeCookie(ATTRIBUTION_COOKIE, JSON.stringify(found.value), DAYS_SOURCE);
      }
      // Only ask when there is something worth keeping for later: a partner or campaign link.
      if (choice === null && visitSource && (visitSource.ref || visitSource.utmSource)) queueMicrotask(() => setAsk(true));
    } catch {
      /* never block the page */
    }
  }, [path]);

  useEffect(() => {
    const open = () => setAsk(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  if (!ask || PRIVATE.some((p) => path.startsWith(p))) return null;
  const answer = (yes: boolean) => {
    setConsent(yes);
    setAsk(false);
  };
  return (
    <aside
      role="dialog"
      aria-labelledby="syr-consent-title"
      className="fixed inset-x-3 bottom-3 z-[95] mx-auto max-w-xl rounded-2xl border border-hair bg-snow p-5 text-navy shadow-2xl shadow-black/30 sm:bottom-5"
    >
      <h2 id="syr-consent-title" className="font-display text-base font-bold">
        {t("Να θυμόμαστε ποιος σας σύστησε;")}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-ink">
        {t("Ήρθατε από σύνδεσμο συνεργάτη ή διαφήμισης. Αν το επιτρέψετε, το κρατάμε σε ένα cookie για 90 μέρες, ώστε αν φτιάξετε λογαριασμό αργότερα να πάρει την αμοιβή του αυτός που σας σύστησε. Δεν σας ακολουθεί σε άλλα sites, και η τιμή για εσάς δεν αλλάζει.")}{" "}
        <Link href="/legal/cookies" className="font-medium text-violet-deep underline-offset-2 hover:underline">
          {t("Πολιτική cookies")}
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => answer(false)} className="rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-navy/20 hover:bg-navy/[0.05]">
          {t("Όχι, ευχαριστώ")}
        </button>
        <button type="button" onClick={() => answer(true)} className="rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-navy/20 hover:bg-navy/[0.05]">
          {t("Ναι, να το θυμάστε")}
        </button>
      </div>
    </aside>
  );
}

/** On the cookie policy page: the current choice, and buttons to change it at any time. */
export function CookieSettings() {
  const t = useT();
  const choice = useSyncExternalStore(
    (cb) => {
      window.addEventListener("syr-consent-changed", cb);
      return () => window.removeEventListener("syr-consent-changed", cb);
    },
    () => consentChoice() ?? "none",
    () => "server",
  );
  return (
    <section id="cookie-settings" aria-labelledby="cookie-settings-title" className="scroll-mt-24 rounded-2xl border border-white/12 bg-white/[0.05] p-5">
      <h2 id="cookie-settings-title" className="font-display text-lg font-bold">{t("Οι ρυθμίσεις σας για τα cookies")}</h2>
      <p className="mt-1 text-sm text-white/75">
        {t("Το μόνο cookie που θέλει τη συγκατάθεσή σας είναι το syr_src, που θυμάται ποιος σας σύστησε για 90 μέρες.")}
      </p>
      <p className="mt-3 text-sm font-semibold" aria-live="polite">
        {choice === "server" ? "" : choice === "yes" ? t("Το έχετε επιτρέψει.") : choice === "no" ? t("Το έχετε αρνηθεί.") : t("Δεν έχετε διαλέξει ακόμα. Χωρίς συγκατάθεση δεν μπαίνει.")}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setConsent(true)} className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-white/25 hover:bg-white/[0.08]">
          {t("Επιτρέπω")}
        </button>
        <button type="button" onClick={() => setConsent(false)} className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-white/25 hover:bg-white/[0.08]">
          {t("Δεν επιτρέπω")}
        </button>
      </div>
    </section>
  );
}

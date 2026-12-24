"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CalendarDays, Check, Inbox, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import { useLocale, useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Item = { id: string; kind: string; site: string; title: string; body: string; href: string; read: boolean; createdAt: string };

const POLL_MS = 20_000;
const SOUND_KEY = "syr-sound";

/* ---------- The chime ---------- */

let audio: AudioContext | null = null;

/** Browsers only allow sound after the person has clicked or typed on the page once. */
function unlockAudio() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audio ??= new Ctx();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    /* no sound on this device */
  }
}

/**
 * A soft three-note glass chime (G5, D6, G6), like a hotel reception bell heard from across a quiet lobby.
 * Each note is a sine with a faint bell overtone, a gentle attack and a long fade, with a short echo for space.
 */
export function playChime() {
  if (!audio || audio.state !== "running") return;
  const ctx = audio;
  const now = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.value = 0.16;
  // A short, dark echo gives the "room".
  const echo = ctx.createDelay();
  echo.delayTime.value = 0.13;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  echo.connect(tone).connect(feedback).connect(echo);
  tone.connect(master);
  master.connect(ctx.destination);

  [783.99, 1174.66, 1567.98].forEach((freq, i) => {
    const start = now + i * 0.11;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(i === 2 ? 0.8 : 0.6, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 1.9);
    for (const [mult, level] of [
      [1, 1],
      [2.76, 0.12], // bell overtone
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq * mult;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(env);
      osc.start(start);
      osc.stop(start + 2);
    }
    env.connect(master);
    env.connect(echo);
  });
  setTimeout(() => master.disconnect(), 3000);
}

/* ---------- The bell ---------- */

function KindIcon({ kind }: { kind: string }) {
  const Icon = kind === "order" ? ShoppingBag : kind === "booking" ? CalendarDays : Inbox;
  const tint = kind === "order" ? "bg-pink-500/15 text-pink-200" : kind === "booking" ? "bg-blue-500/15 text-blue-200" : "bg-purple-500/15 text-violet-deep";
  return (
    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", tint)}>
      <Icon className="h-4 w-4" aria-hidden />
    </span>
  );
}

/** Bell in the dashboard header: shows what's new, checks every 20 seconds and chimes when something arrives. */
export function NotificationBell({ align = "end" }: { align?: "start" | "end" }) {
  const t = useT();
  const locale = useLocale();
  const [items, setItems] = useState<Item[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  // Read when the menu first renders (it is closed on the server, so nothing to mismatch).
  const [sound, setSound] = useState(() => {
    try {
      return typeof window === "undefined" || localStorage.getItem(SOUND_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const [toast, setToast] = useState<Item | null>(null);
  const [now, setNow] = useState(0);
  const newest = useRef<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const baseTitle = useRef<string>("");

  useEffect(() => {
    baseTitle.current = document.title.replace(/^\(\d+\)\s*/, "");
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { unread: number; items: Item[] };
      setItems(data.items);
      setNow(Date.now());
      setUnread(data.unread);
      const top = data.items[0];
      // Something arrived since the last check (not on first load).
      if (top && newest.current && top.createdAt > newest.current && !top.read) {
        setToast(top);
        let soundOn = true;
        try {
          soundOn = localStorage.getItem(SOUND_KEY) !== "off";
        } catch {}
        if (soundOn) playChime();
      }
      newest.current = top?.createdAt ?? newest.current ?? "0";
    } catch {
      /* offline: try again next time */
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, POLL_MS);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  // "(2) Οι σελίδες μου" in the browser tab while there are unread notifications.
  useEffect(() => {
    if (!baseTitle.current) return;
    document.title = unread ? `(${unread}) ${baseTitle.current}` : baseTitle.current;
  }, [unread]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const markRead = async (id?: string) => {
    setItems((list) => list.map((n) => (!id || n.id === id ? { ...n, read: true } : n)));
    setUnread((u) => (id ? Math.max(0, u - (items.find((n) => n.id === id && !n.read) ? 1 : 0)) : 0));
    await fetch("/api/notifications", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(id ? { id } : {}) }).catch(() => {});
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {}
    if (next) {
      unlockAudio();
      playChime();
    }
  };

  const ago = (iso: string) => {
    const mins = Math.round(((now || new Date(iso).getTime()) - new Date(iso).getTime()) / 60000);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    if (mins < 60) return rtf.format(-Math.max(0, mins), "minute");
    if (mins < 1440) return rtf.format(-Math.round(mins / 60), "hour");
    return rtf.format(-Math.round(mins / 1440), "day");
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => {
          unlockAudio();
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? t("Ειδοποιήσεις ({n} νέες)", { n: unread }) : t("Ειδοποιήσεις")}
        className="relative grid h-10 w-10 place-items-center rounded-full text-white/80 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
      >
        <Bell className={cn("h-5 w-5", unread ? "origin-top motion-safe:animate-[mn-ring_1.2s_ease-in-out_1]" : "")} aria-hidden />
        {unread ? (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-paper">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div role="dialog" aria-label={t("Ειδοποιήσεις")} className={`fixed inset-x-3 top-16 z-50 overflow-hidden sm:absolute sm:inset-x-auto ${align === "start" ? "sm:left-0" : "sm:right-0"} sm:top-12 sm:w-[min(410px,calc(100vw-2rem))] rounded-2xl border border-white/15 bg-snow shadow-2xl shadow-black/60 backdrop-blur-xl`}>
          <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
            <span className="font-display font-bold">{t("Ειδοποιήσεις")}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={sound}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/75 ring-1 ring-white/15 hover:bg-white/10"
              >
                {sound ? <Volume2 className="h-3.5 w-3.5" aria-hidden /> : <VolumeX className="h-3.5 w-3.5" aria-hidden />}
                {sound ? t("Ήχος ανοιχτός") : t("Χωρίς ήχο")}
              </button>
              {unread ? (
                <button type="button" onClick={() => void markRead()} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold text-violet-deep hover:bg-white/10">
                  <Check className="h-3.5 w-3.5" aria-hidden /> {t("Όλα διαβάστηκαν")}
                </button>
              ) : null}
            </div>
          </div>
          {items.length ? (
            <ul className="max-h-[60vh] divide-y divide-white/[0.07] overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <Link
                    href={n.href}
                    onClick={() => {
                      setOpen(false);
                      if (!n.read) void markRead(n.id);
                    }}
                    className={cn("flex gap-3 px-4 py-3 transition hover:bg-white/[0.06]", !n.read && "bg-purple-500/[0.07]")}
                  >
                    <KindIcon kind={n.kind} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{n.title}</span>
                        <span className="shrink-0 text-[11px] text-white/50">{ago(n.createdAt)}</span>
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-white/70">{n.body}</span>
                      {n.site ? <span className="mt-0.5 block text-xs text-white/45">{n.site}</span> : null}
                    </span>
                    {!n.read ? <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-purple-400" aria-label={t("Νέο")} /> : null}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-sm text-white/60">{t("Δεν έχετε ειδοποιήσεις ακόμα. Εδώ θα βλέπετε κάθε νέα κράτηση, παραγγελία και μήνυμα.")}</p>
          )}
        </div>
      ) : null}

      {/* Arrival card, bottom right. Announced politely to screen readers. */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-24 right-4 z-50 sm:bottom-6 sm:right-24">
        {toast ? (
          <div className="pointer-events-auto flex w-[min(92vw,360px)] items-start gap-3 rounded-2xl border border-white/15 bg-snow p-4 text-white shadow-2xl shadow-black/60 backdrop-blur-xl motion-safe:animate-[mn-toast_.35s_ease-out]">
            <KindIcon kind={toast.kind} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{toast.title}</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-white/70">{toast.body}</p>
              <Link
                href={toast.href}
                onClick={() => {
                  void markRead(toast.id);
                  setToast(null);
                }}
                className="mt-2 inline-block text-sm font-semibold text-violet-deep underline-offset-4 hover:underline"
              >
                {t("Άνοιγμα")}
              </Link>
            </div>
            <button type="button" onClick={() => setToast(null)} aria-label={t("Κλείσιμο")} className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

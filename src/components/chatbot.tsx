"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, MessageCircleQuestion, RotateCcw, X } from "lucide-react";
import { BrandMark } from "./effects";
import { useLocale, useT } from "./i18n";
import type { Entry } from "@/lib/chatbot/kb";
import { PRICE_VARS } from "@/lib/plans";
import { byId, search, smallTalk } from "@/lib/chatbot/match";
import { cn } from "@/lib/utils";

/* ---------- tiny, safe markdown (bold, italics, code, links, lists) ---------- */

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|_([^_]+)_/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[1]) {
      const href = m[2];
      if (href.startsWith("/") && !href.startsWith("//")) {
        out.push(
          <Link key={key} href={href} className="font-semibold text-purple-300 underline decoration-purple-400/50 underline-offset-2 hover:text-white">
            {m[1]}
          </Link>,
        );
      } else if (/^(https?:|mailto:|tel:)/.test(href)) {
        out.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-purple-300 underline underline-offset-2 hover:text-white">
            {m[1]}
          </a>,
        );
      } else out.push(m[1]);
    } else if (m[3]) out.push(<strong key={key} className="font-semibold text-white">{m[3]}</strong>);
    else if (m[4]) out.push(<code key={key} className="rounded bg-white/10 px-1 py-0.5 font-mono text-[0.85em]">{m[4]}</code>);
    else if (m[5]) out.push(<em key={key} className="text-white/70">{m[5]}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split("\n");
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(
      <Tag key={`l${blocks.length}`} className={cn("space-y-1 pl-5", list.ordered ? "list-decimal" : "list-disc", "marker:text-purple-300")}>
        {list.items.map((it, i) => (
          <li key={i}>{inline(it, `li${blocks.length}-${i}`)}</li>
        ))}
      </Tag>,
    );
    list = null;
  };
  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    const bullet = line.match(/^\s*[-*•]\s+(.*)/);
    const num = line.match(/^\s*\d+[.)]\s+(.*)/);
    if (bullet || num) {
      const ordered = Boolean(num);
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push((bullet ?? num)![1]);
      return;
    }
    flush();
    if (!line.trim()) return;
    const heading = line.match(/^#{1,4}\s+(.*)/);
    blocks.push(
      heading ? (
        <p key={`h${idx}`} className="font-semibold text-white">{inline(heading[1], `h${idx}`)}</p>
      ) : (
        <p key={`p${idx}`}>{inline(line, `p${idx}`)}</p>
      ),
    );
  });
  flush();
  return <div className="space-y-2">{blocks.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</div>;
}

/* ---------- widget ---------- */

type Msg = { role: "user" | "assistant"; content: string; chips?: string[]; chipsLabel?: string };

const STORAGE = "mn-chatbot";
const POPULAR_GUEST = ["what", "pricing", "templates", "free", "domain"];
const POPULAR_APP = ["add_section", "images", "theme", "publish", "domain"];

export function Chatbot({ supportEmail }: { supportEmail?: string }) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const inApp = pathname.startsWith("/dashboard") || pathname.startsWith("/editor");
  const inEditor = pathname.startsWith("/editor");
  const popular = inApp ? POPULAR_APP : POPULAR_GUEST;
  const qText = (id: string) => byId(id)?.q[locale] ?? id;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setMessages(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(messages.slice(-40)));
    } catch {}
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      inputRef.current?.focus();
    }, 250);
    return () => clearTimeout(timer);
  }, [open]);

  function answerFor(entry: Entry): Msg {
    const support = supportEmail ? `: [${supportEmail}](mailto:${supportEmail})` : "";
    return {
      role: "assistant",
      content: entry.a[locale].replace("{support}", support).replace(/\{(basic|pro|business|setup)\}/g, (_m, k: keyof typeof PRICE_VARS) => PRICE_VARS[k]),
      chips: entry.related,
      chipsLabel: t("Σχετικές ερωτήσεις"),
    };
  }

  function reply(text: string, entryId?: string): Msg {
    if (entryId) {
      const entry = byId(entryId);
      if (entry) return answerFor(entry);
    }
    const talk = smallTalk(text);
    if (talk === "greeting") {
      return { role: "assistant", content: t("Γεια σας! 👋 Πώς μπορώ να βοηθήσω;"), chips: popular, chipsLabel: t("Δημοφιλείς ερωτήσεις") };
    }
    if (talk === "thanks") {
      return { role: "assistant", content: t("Παρακαλώ! Αν χρειαστείτε κάτι άλλο, είμαι εδώ."), chips: popular, chipsLabel: t("Δημοφιλείς ερωτήσεις") };
    }
    const results = search(text);
    if (!results.length) {
      const support = supportEmail ? ` [${supportEmail}](mailto:${supportEmail})` : "";
      return {
        role: "assistant",
        content: t("Δεν βρήκα απάντηση σε αυτό. Δοκιμάστε με άλλα λόγια ή διαλέξτε ένα θέμα από κάτω.") + (support ? `\n\n${t("Μπορείτε επίσης να μας γράψετε στο")}${support}.` : ""),
        chips: popular,
        chipsLabel: t("Δημοφιλείς ερωτήσεις"),
      };
    }
    const [best, ...rest] = results;
    const msg = answerFor(best.entry);
    const alternatives = rest.filter((r) => r.score >= best.score * 0.7).map((r) => r.entry.id);
    if (alternatives.length) {
      msg.chips = Array.from(new Set([...alternatives, ...(best.entry.related ?? [])])).slice(0, 4);
      msg.chipsLabel = t("Μήπως ψάχνατε");
    }
    return msg;
  }

  function ask(text: string, entryId?: string) {
    const clean = text.trim();
    if (!clean || typing) return;
    setMessages((ms) => [...ms, { role: "user", content: clean }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((ms) => [...ms, reply(clean, entryId)]);
      setTyping(false);
    }, 450 + Math.min(clean.length * 8, 400));
  }

  const showStarter = !messages.length;
  // Pages that belong to a customer's business (their buyers see them), not to Syrvane.
  if (pathname.startsWith("/receipt") || pathname.startsWith("/booking/cancel")) return null;

  return (
    <div className={cn("fixed z-[90] print:hidden", inEditor ? "bottom-4 right-4 hidden md:block" : "bottom-5 right-5")}>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="dialog"
            aria-label={t("Βοήθεια Syrvane")}
            className="absolute bottom-[4.5rem] right-0 flex h-[min(600px,calc(100vh-7rem))] w-[min(400px,calc(100vw-2.5rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#120f2a]/95 text-[15px] text-white/85 shadow-2xl shadow-black/50 backdrop-blur-xl"
          >
            <div className="relative flex items-center gap-3 overflow-hidden border-b border-white/10 px-4 py-3.5">
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-600/25 via-purple-600/25 to-pink-600/25" />
              <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 shadow-lg shadow-purple-900/50">
                <BrandMark size={24} />
              </div>
              <div className="flex-1">
                <div className="font-display font-bold text-white">{t("Βοήθεια Syrvane")}</div>
                <div className="flex items-center gap-1.5 text-xs text-white/60">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {t("Απαντήσεις αμέσως, 24/7")}
                </div>
              </div>
              {messages.length ? (
                <button onClick={() => setMessages([])} title={t("Νέα συζήτηση")} className="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white">
                  <RotateCcw className="h-4 w-4" />
                </button>
              ) : null}
              <button onClick={() => setOpen(false)} title={t("Κλείσιμο")} className="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
              <Bubble role="assistant">
                <Markdown text={t("Γεια σας! Είμαι ο βοηθός της **Syrvane**. Ρωτήστε με για templates, επεξεργασία, δημοσίευση, domain, πακέτα και πληρωμές.")} />
              </Bubble>
              {showStarter ? <Chips label={t("Δημοφιλείς ερωτήσεις")} ids={popular} qText={qText} onPick={(id) => ask(qText(id), id)} /> : null}
              {messages.map((m, i) => (
                <div key={i} className="space-y-2">
                  <Bubble role={m.role}>
                    {m.role === "assistant" ? <Markdown text={m.content} /> : <p className="whitespace-pre-wrap">{m.content}</p>}
                  </Bubble>
                  {m.chips?.length && i === messages.length - 1 ? (
                    <Chips label={m.chipsLabel} ids={m.chips} qText={qText} onPick={(id) => ask(qText(id), id)} />
                  ) : null}
                </div>
              ))}
              {typing ? (
                <Bubble role="assistant">
                  <span className="flex gap-1 py-1.5" aria-label="...">
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400"
                        animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                      />
                    ))}
                  </span>
                </Bubble>
              ) : null}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="border-t border-white/10 p-3"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-1.5 focus-within:border-purple-400/60">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(input);
                    }
                  }}
                  rows={1}
                  maxLength={500}
                  placeholder={t("Γράψτε την ερώτησή σας...")}
                  className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] text-white outline-none placeholder:text-white/40"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  title={t("Αποστολή")}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-purple-900/40 transition disabled:opacity-40"
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
              </div>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.6 }}
        aria-label={open ? t("Κλείσιμο βοήθειας") : t("Άνοιγμα βοήθειας")}
        className={cn(
          "group relative grid place-items-center rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white shadow-2xl shadow-purple-700/50",
          inEditor ? "h-12 w-12" : "h-14 w-14",
        )}
      >
        {!open ? <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-purple-500/40 [animation-duration:2.5s]" /> : null}
        {open ? <X className="h-6 w-6" /> : <MessageCircleQuestion className={inEditor ? "h-6 w-6" : "h-7 w-7"} />}
        {!open && !inEditor ? (
          <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full border border-white/15 bg-[#120f2a]/90 px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100">
            {t("Χρειάζεστε βοήθεια;")}
          </span>
        ) : null}
      </motion.button>
    </div>
  );
}

function Chips({ label, ids, qText, onPick }: { label?: string; ids: string[]; qText: (id: string) => string; onPick: (id: string) => void }) {
  return (
    <div className="pl-9">
      {label ? <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-white/40">{label}</div> : null}
      <div className="flex flex-wrap gap-2">
        {ids.map((id, i) => (
          <motion.button
            key={id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.05 }}
            onClick={() => onPick(id)}
            className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-left text-sm text-white/85 transition hover:border-purple-400/60 hover:bg-white/[0.12]"
          >
            {qText(id)}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function Bubble({ role, children }: { role: Msg["role"]; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex gap-2.5", role === "user" && "justify-end")}
    >
      {role === "assistant" ? (
        <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600">
          <BrandMark size={16} />
        </div>
      ) : null}
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed",
          role === "user"
            ? "rounded-br-md bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-900/30"
            : "rounded-tl-md border border-white/10 bg-white/[0.06]",
        )}
      >
        {children}
      </div>
    </motion.div>
  );
}

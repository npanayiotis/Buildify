"use client";

import { useId, useState } from "react";
import { createUsePuck, useGetPuck, type ComponentData } from "@puckeditor/core";
import { Repeat2 } from "lucide-react";
import { useT } from "@/components/i18n";

/*
 * "Change this section to…": turns the selected section into another kind, in the same place, keeping what the
 * owner already wrote (title, text, photo, button, colours). Only kinds that can carry the same content are
 * offered: single sections (hero, text, text + photo, photo, call to action, formatted text) between themselves,
 * and lists (advantages, cards) between themselves. Undo (Ctrl+Z) brings the old one back.
 */

const SINGLE = ["Hero", "TextImage", "TextBlock", "RichText", "ImageBlock", "CTA"];
const LISTS = ["Features", "Cards"];

type P = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plain = (html: string) =>
  html
    .replace(/<\/(p|h[1-6]|li|div)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** What the section says, whatever kind it is. */
function contentOf(type: string, p: P) {
  let title = str(p.title);
  let body = str(p.text) || str(p.subtitle) || str(p.caption);
  if (type === "RichText") {
    const html = str(p.content);
    const h = html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
    if (h && !title) title = plain(h[1]);
    body = plain(h ? html.replace(h[0], "") : html);
  }
  return {
    title,
    body,
    eyebrow: str(p.eyebrow),
    image: str(p.image),
    alt: str(p.imageAlt) || str(p.alt),
    label: str(p.buttonLabel) || str(p.primaryLabel),
    link: str(p.buttonLink) || str(p.primaryLink),
    background: p.background,
    anchor: p.anchor,
    items: Array.isArray(p.items) ? (p.items as P[]) : [],
  };
}

function convert(from: ComponentData, to: string, defaults: P): ComponentData {
  const c = contentOf(from.type, from.props as P);
  const keep = (o: P) => Object.fromEntries(Object.entries(o).filter(([k, v]) => v !== undefined && k in defaults));
  const shared = keep({ background: c.background, anchor: c.anchor, eyebrow: c.eyebrow, title: c.title });
  let props: P;
  switch (to) {
    case "Hero":
      props = { subtitle: c.body, primaryLabel: c.label, primaryLink: c.link || "#contact", image: c.image, imageAlt: c.alt, variant: c.image ? "split" : "centered" };
      break;
    case "TextImage":
      props = { text: c.body, image: c.image, imageAlt: c.alt, buttonLabel: c.label, buttonLink: c.link, bullets: [] };
      break;
    case "TextBlock":
      props = { text: c.body };
      break;
    case "RichText":
      props = { content: `${c.title ? `<h2>${esc(c.title)}</h2>` : ""}${c.body.split(/\n{2,}/).filter(Boolean).map((x) => `<p>${esc(x).replace(/\n/g, "<br>")}</p>`).join("")}` };
      break;
    case "ImageBlock":
      props = { image: c.image, alt: c.alt || c.title, caption: c.title || c.body.slice(0, 140) };
      break;
    case "CTA":
      props = { text: c.body, buttonLabel: c.label, buttonLink: c.link, image: c.image };
      break;
    case "Features":
      props = { subtitle: c.body, items: c.items.map((i) => ({ icon: str(i.icon) || "check", title: str(i.title), text: str(i.text) })) };
      break;
    case "Cards":
      props = { subtitle: c.body, items: c.items.map((i) => ({ image: str(i.image), title: str(i.title), text: str(i.text), price: str(i.price), linkLabel: str(i.linkLabel), link: str(i.link) })) };
      break;
    default:
      props = {};
  }
  const finalProps: P = { ...defaults, ...shared, ...props, id: (from.props as P).id };
  if (to === "Features" || to === "Cards") {
    if (!(finalProps.items as unknown[]).length) finalProps.items = defaults.items;
  }
  return { type: to, props: finalProps } as ComponentData;
}

const usePuckStore = createUsePuck();

export function SectionSwitch() {
  const t = useT();
  const getPuck = useGetPuck();
  const selected = usePuckStore((s) => s.selectedItem);
  const selector = usePuckStore((s) => s.appState.ui.itemSelector);
  const config = usePuckStore((s) => s.config);
  const [to, setTo] = useState("");
  const fieldId = useId();
  if (!selected || !selector) return null;
  const group = SINGLE.includes(selected.type) ? SINGLE : LISTS.includes(selected.type) ? LISTS : null;
  if (!group) return null;
  const options = group.filter((k) => k !== selected.type && config.components[k]);
  const labelOf = (k: string) => String(config.components[k]?.label ?? k);

  const apply = () => {
    if (!to) return;
    const { dispatch } = getPuck();
    const defaults = (config.components[to]?.defaultProps ?? {}) as P;
    dispatch({
      type: "replace",
      destinationIndex: selector.index,
      destinationZone: selector.zone ?? "root:default-zone",
      data: convert(selected, to, defaults),
    });
    setTo("");
  };

  return (
    <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-3">
      <label htmlFor={fieldId} className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
        <Repeat2 className="h-3.5 w-3.5" aria-hidden /> {t("Αλλαγή ενότητας σε")}
      </label>
      <div className="mt-2 flex gap-2">
        <select
          id={fieldId}
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-snow px-2 py-1.5 text-sm text-zinc-900"
        >
          <option value="">{t("Διαλέξτε…")}</option>
          {options.map((k) => (
            <option key={k} value={k}>
              {t(labelOf(k))}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={apply}
          disabled={!to}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          {t("Αλλαγή")}
        </button>
      </div>
      <p className="mt-1.5 text-xs leading-snug text-zinc-500">{t("Ο τίτλος, το κείμενο, η εικόνα και το κουμπί μεταφέρονται. Με Ctrl+Z γυρίζει πίσω.")}</p>
    </div>
  );
}

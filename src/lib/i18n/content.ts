/**
 * Russian for content kept as { el, en } objects (legal pages, help guides, profession pages, the chatbot).
 * The Russian lives in a separate file as a map from the English text to the Russian one, and this walks the
 * content once and fills in `ru` next to `el` and `en`: strings, and lists of lines ({ el: [], en: [] }).
 * Anything without a Russian entry stays English for Russian readers.
 */
export function addRussian<T>(content: T, ru: Record<string, string>): T {
  const seen = new WeakSet<object>();
  const walk = (v: unknown) => {
    if (!v || typeof v !== "object" || seen.has(v as object)) return;
    seen.add(v as object);
    if (Array.isArray(v)) return v.forEach(walk);
    const o = v as Record<string, unknown>;
    if (typeof o.en === "string" && typeof o.el === "string") o.ru ??= ru[o.en] ?? o.en;
    else if (Array.isArray(o.en) && Array.isArray(o.el)) o.ru ??= (o.en as unknown[]).map((x) => (typeof x === "string" ? (ru[x] ?? x) : x));
    for (const [k, val] of Object.entries(o)) if (k !== "el" && k !== "en" && k !== "ru") walk(val);
  };
  walk(content);
  return content;
}

/** Builds the English-to-Russian map from two lists in the same order (how the Russian files are kept). */
export const pairs = (en: string[], ru: string[]) => Object.fromEntries(en.map((e, i) => [e, ru[i] ?? e]));

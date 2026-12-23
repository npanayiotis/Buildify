import { EN } from "./en";
import { RU } from "./ru";

/**
 * Translations: Greek is the source text and the key; English lives in ./en.ts, Russian in ./ru.ts.
 * A Russian text that is missing falls back to English (more useful to a Russian speaker than Greek).
 * t("Γεια σου, {name}", { name }) -> "Hello, Maria" in English.
 */
export type Locale = "el" | "en" | "ru";
export const LOCALES: Locale[] = ["el", "en", "ru"];

/** For dates and numbers (Intl). */
export const intlLocale = (l: Locale) => ({ el: "el-GR", en: "en-GB", ru: "ru-RU" })[l] ?? "en-GB";

/** Button labels in the language switcher. */
export const LOCALE_LABEL: Record<Locale, string> = { el: "ΕΛ", en: "EN", ru: "RU" };

/** A text kept per language ({ el, en, ru? }): the reader's language, else English. */
export function pick<V>(l: { el: V; en: V; ru?: V }, locale: Locale): V {
  return locale === "el" ? l.el : locale === "ru" ? (l.ru ?? l.en) : l.en;
}
export const LOCALE_COOKIE = "mn-lang";

export type Vars = Record<string, string | number>;
export type T = (text: string, vars?: Vars) => string;

export function translate(locale: Locale, text: string, vars?: Vars) {
  let out = locale === "en" ? (EN[text] ?? text) : locale === "ru" ? (RU[text] ?? EN[text] ?? text) : text;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

export function makeT(locale: Locale): T {
  return (text, vars) => translate(locale, text, vars);
}

export function isLocale(value: unknown): value is Locale {
  return value === "el" || value === "en" || value === "ru";
}

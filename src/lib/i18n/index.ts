import { EN } from "./en";

/**
 * Translations: Greek is the source text and the key; English lives in ./en.ts.
 * t("Γεια σου, {name}", { name }) -> "Hello, Maria" in English.
 */
export type Locale = "el" | "en";
export const LOCALES: Locale[] = ["el", "en"];
export const LOCALE_COOKIE = "mn-lang";

export type Vars = Record<string, string | number>;
export type T = (text: string, vars?: Vars) => string;

export function translate(locale: Locale, text: string, vars?: Vars) {
  let out = locale === "en" ? (EN[text] ?? text) : text;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

export function makeT(locale: Locale): T {
  return (text, vars) => translate(locale, text, vars);
}

export function isLocale(value: unknown): value is Locale {
  return value === "el" || value === "en";
}

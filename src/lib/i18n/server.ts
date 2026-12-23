import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { isLocale, LOCALE_COOKIE, makeT, type Locale } from "./index";

/** Search engines and AI crawlers: they usually send no language, and must index the Greek pages (our market). */
const CRAWLER = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|linkedinshare|whatsapp|telegram|embedly|google-inspectiontool|chatgpt|claude|perplexity/i;

/**
 * Cookie choice first. Crawlers and browsers that send no language get Greek (the default and what search engines
 * index). Otherwise the browser language decides: Greek and Russian browsers get their language, others English.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const jar = await cookies();
  const chosen = jar.get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  const h = await headers();
  const accept = (h.get("accept-language") ?? "").trim();
  if (!accept || accept === "*" || CRAWLER.test(h.get("user-agent") ?? "")) return "el";
  // The first of Greek, Russian or English the browser lists wins (Russian browsers get Russian).
  const first = accept.toLowerCase().split(",").map((x) => x.trim().slice(0, 2)).find((x) => x === "el" || x === "ru" || x === "en");
  return first === "el" || first === "ru" ? first : "en";
});

export async function getT() {
  return makeT(await getLocale());
}

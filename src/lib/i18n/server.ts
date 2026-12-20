import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { isLocale, LOCALE_COOKIE, makeT, type Locale } from "./index";

/** Cookie choice first, then the browser language (Greek browsers get Greek), English otherwise. */
export const getLocale = cache(async (): Promise<Locale> => {
  const jar = await cookies();
  const chosen = jar.get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  const accept = (await headers()).get("accept-language") ?? "";
  return /^el\b|,\s*el\b/i.test(accept) || accept.toLowerCase().startsWith("el") ? "el" : "en";
});

export async function getT() {
  return makeT(await getLocale());
}

import "server-only";

import { resolveNs } from "node:dns/promises";
import { registrarAvailability } from "@/lib/vercel";

const SECOND_LEVEL = new Set(["com", "co", "org", "net", "gov", "ac", "edu", "ltd", "biz", "info", "gr"]);
const isPublicSuffix = (name: string) => {
  const parts = name.split(".");
  return parts.length === 1 || (parts.length === 2 && SECOND_LEVEL.has(parts[0]));
};

const withTimeout = <T,>(p: Promise<T>) =>
  Promise.race([p, new Promise<never>((_, r) => setTimeout(() => r(Object.assign(new Error("timeout"), { code: "ETIMEOUT" })), 4000))]);

/** The name someone buys: "www.shop.com.cy" -> "shop.com.cy", "blog.shop.com" -> "shop.com". */
export function registrable(domain: string) {
  const parts = apexOf(domain).split(".");
  const take = parts.length >= 3 && isPublicSuffix(parts.slice(-2).join(".")) ? 3 : 2;
  return parts.slice(-take).join(".");
}

/** "www.shop.com" -> "shop.com"; other hosts stay as they are. */
export const apexOf = (domain: string) => domain.replace(/^www\./, "");

/** The other half of the www / non-www pair, redirected to the main one. */
export const pairOf = (domain: string) =>
  domain.startsWith("www.") ? apexOf(domain) : registrable(domain) === domain ? `www.${domain}` : null;

/**
 * Checks in public DNS that the domain is registered (has name servers somewhere up its tree),
 * e.g. www.epixeirisi.com.cy -> epixeirisi.com.cy. Returns "missing" only when DNS clearly says
 * the name does not exist; network problems never block the owner.
 */
export async function domainRegistered(domain: string): Promise<"yes" | "missing" | "unknown"> {
  // 1. Vercel's registrar knows whether a name is still free to buy (for the endings it sells).
  try {
    const { available } = await registrarAvailability(registrable(domain));
    return available ? "missing" : "yes";
  } catch {}
  // 2. Otherwise public DNS. If the ending itself (e.g. "cy") can't be looked up, DNS isn't usable here.
  const labels = apexOf(domain).split(".");
  try {
    await withTimeout(resolveNs(labels[labels.length - 1]));
  } catch {
    return "unknown";
  }
  let sawNotFound = false;
  for (let i = 0; i <= labels.length - 2; i++) {
    const name = labels.slice(i).join(".");
    if (name.split(".").length < 2) break;
    try {
      const ns = await withTimeout(resolveNs(name));
      // Name servers on a public suffix (com, com.cy, co.uk...) mean the name below it is not registered;
      // on a real domain they mean only a subdomain is new, which is fine.
      if (ns.length) return sawNotFound && isPublicSuffix(name) ? "missing" : "yes";
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === "ENOTFOUND") sawNotFound = true;
      else if (code !== "ENODATA") return "unknown";
    }
  }
  return sawNotFound ? "missing" : "unknown";
}

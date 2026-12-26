export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** "Taverna Στο Λιμάνι" -> "taverna-sto-limani" */
/** A site name in a form for comparing: "Έλενα Beauty", "ELENA  beauty!" and "Elena Beauty" are the same name. Keep in sync with scripts/migrate.mjs. */
export function nameKey(input: string) {
  return slugify(input, 200);
}

export function slugify(input: string, max = 40) {
  const greek: Record<string, string> = {
    α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k",
    λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t",
    υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o", ά: "a", έ: "e", ή: "i", ί: "i", ό: "o",
    ύ: "y", ώ: "o", ϊ: "i", ΐ: "i", ϋ: "y", ΰ: "y",
  };
  return input
    .toLowerCase()
    .split("")
    .map((c) => greek[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max);
}

export function randomSuffix(length = 5) {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function normalizePath(path: string) {
  const clean = "/" + slugify(path.replace(/^\/+/, "")).replace(/^-+/, "");
  return clean === "/" ? "/" : clean;
}

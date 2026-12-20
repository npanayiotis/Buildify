import type { T } from "@/lib/i18n";

/**
 * Translates the editor's labels (field names, options, categories) without touching content.
 * Greek is the source text; for English each label goes through t().
 */
export function localizeConfig<C>(config: C, t: T): C {
  const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
      const out: Record<string, unknown> = {};
      for (const [key, v] of Object.entries(value)) {
        if (key === "defaultProps") out[key] = v; // content, not labels
        else if ((key === "label" || key === "title" || key === "placeholder") && typeof v === "string") out[key] = t(v);
        else out[key] = walk(v);
      }
      return out;
    }
    return value;
  };
  return walk(config) as C;
}

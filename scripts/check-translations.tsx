// Fails if any Greek UI text used with t() has no English (src/lib/i18n/en.ts) or Russian (src/lib/i18n/ru.ts) translation.
// Run: npm run i18n:check
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { puckConfig } from "@/lib/puck/config";
import { TEMPLATES } from "@/templates";
import { PLAN_FEATURES } from "@/lib/plans";
import { PAGE_PRESETS } from "@/templates/page-presets";
import { EN } from "@/lib/i18n/en";
import { RU } from "@/lib/i18n/ru";

const found = new Set<string>();
const greek = /[Α-Ωα-ωάέήίόύώ]/;
function walkDir(d: string): string[] {
  return readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walkDir(p) : /\.(tsx?|ts)$/.test(p) ? [p] : []; });
}
for (const file of walkDir("src")) {
  if (file.includes("chatbot/kb.ts") || file.includes("site/strings.ts") || file.includes("dictionary-el")) continue;
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(/\b(?:t|tr)\(\s*"((?:[^"\\]|\\.)*)"/g)) found.add(JSON.parse(`"${m[1]}"`));
  for (const m of src.matchAll(/\)\(\s*"((?:[^"\\]|\\.)*)"/g)) found.add(JSON.parse(`"${m[1]}"`));
  for (const m of src.matchAll(/\?\? "((?:[^"\\]|\\.)*)"\)/g)) found.add(JSON.parse(`"${m[1]}"`));
  for (const m of src.matchAll(/(?:min|max|email|regex)\([^)]*?"((?:[^"\\]|\\.)*)"\)/g)) if (greek.test(m[1])) found.add(JSON.parse(`"${m[1]}"`));
}
// landing data
const landing = readFileSync("src/app/page.tsx", "utf8");
for (const m of landing.matchAll(/(?:title|text|q|a): "((?:[^"\\]|\\.)*)"/g)) found.add(JSON.parse(`"${m[1]}"`));
// editor labels
const walk = (v: unknown, key?: string) => {
  if (Array.isArray(v)) return v.forEach((x) => walk(x));
  if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    for (const [k, val] of Object.entries(v)) {
      if (k === "defaultProps") continue;
      if ((k === "label" || k === "title" || k === "placeholder") && typeof val === "string") found.add(val);
      else walk(val, k);
    }
  }
};
walk(puckConfig);
for (const t of TEMPLATES) { found.add(t.name); found.add(t.category); found.add(t.description); t.pages.forEach((p) => found.add(p.title)); }
Object.values(PLAN_FEATURES).flat().forEach((x) => found.add(x));
PAGE_PRESETS.forEach((p) => found.add(p.name));
const all = [...found].filter((s) => greek.test(s));
const missing = all.filter((s) => !(s in EN));
const missingRu = all.filter((s) => !(s in RU));
const ph = (x: string) => (x.match(/\{\w+\}/g) ?? []).sort().join(",");
const badRu = all.filter((s) => s in RU && s in EN && ph(RU[s]) !== ph(EN[s]));
if (missing.length) console.error("Missing English translations:\n" + missing.join("\n"));
if (missingRu.length) console.error("Missing Russian translations:\n" + missingRu.join("\n"));
if (badRu.length) console.error("Russian text with different {placeholders} than English:\n" + badRu.join("\n"));
if (missing.length || missingRu.length || badRu.length) process.exit(1);
console.log("total", all.length, "missing", missing.length, "missing ru", missingRu.length);

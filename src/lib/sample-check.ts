import { getTemplate } from "@/templates";

/**
 * Finds sample content from the template that is still on the owner's site in sections where it would be a false
 * claim if published: customer reviews, team members and numbers (years, customers). Made-up reviews are banned by EU
 * consumer law (Directive 2005/29/EC, Annex I, points 23b–23c), and invented people or figures mislead visitors.
 * Matching is by the sample's names and figures, which the setup wizard never changes.
 */

type Block = { type?: string; props?: Record<string, unknown> };
type PageLike = { path: string; title: string; draft: { content?: unknown } | null };

export type SampleKind = "Testimonials" | "Team" | "Stats";
export type SampleLeftover = { kind: SampleKind; pageTitle: string; path: string };

const KINDS: SampleKind[] = ["Testimonials", "Team", "Stats"];

function prints(block: Block): string[] {
  const p = block.props ?? {};
  const list = (key: string) => (Array.isArray(p[key]) ? (p[key] as Record<string, unknown>[]) : []);
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  switch (block.type) {
    case "Testimonials":
      return list("items").map((x) => s(x.name)).filter(Boolean);
    case "Team":
      return list("members").map((x) => s(x.name)).filter(Boolean);
    case "Stats":
      return list("items").map((x) => (s(x.value) ? `${s(x.value)}|${s(x.label)}` : "")).filter(Boolean);
    default:
      return [];
  }
}

const blocksOf = (content: unknown): Block[] => (Array.isArray(content) ? (content as Block[]) : []);

export function sampleLeftovers(templateId: string, sitePages: PageLike[]): SampleLeftover[] {
  const tpl = getTemplate(templateId);
  if (!tpl) return [];
  const samples = new Map<SampleKind, Set<string>>(KINDS.map((k) => [k, new Set<string>()]));
  for (const p of tpl.pages) for (const b of blocksOf(p.data.content)) if (KINDS.includes(b.type as SampleKind)) prints(b).forEach((x) => samples.get(b.type as SampleKind)!.add(x));
  const out: SampleLeftover[] = [];
  for (const page of sitePages) {
    for (const b of blocksOf(page.draft?.content)) {
      const kind = b.type as SampleKind;
      if (!KINDS.includes(kind)) continue;
      if (prints(b).some((x) => samples.get(kind)!.has(x)) && !out.some((o) => o.kind === kind && o.path === page.path)) {
        out.push({ kind, pageTitle: page.title, path: page.path });
      }
    }
  }
  return out;
}

/** What to tell the owner for each kind, as Greek keys for t(). */
export const SAMPLE_TEXT: Record<SampleKind, string> = {
  Testimonials: "Κριτικές πελατών: είναι ακόμα τα δείγματα του template. Βάλτε αληθινές κριτικές ή σβήστε την ενότητα, γιατί οι επινοημένες κριτικές απαγορεύονται από τον νόμο.",
  Team: "Ομάδα: έχει ακόμα τα ονόματα του template. Βάλτε τους πραγματικούς ανθρώπους σας ή σβήστε την ενότητα.",
  Stats: "Αριθμοί: είναι ακόμα οι αριθμοί του template. Γράψτε τους δικούς σας, αληθινούς αριθμούς ή σβήστε την ενότητα.",
};

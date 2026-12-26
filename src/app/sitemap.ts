import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { GUIDES } from "@/lib/help/guides";
import { LEGAL_DOCS } from "@/lib/legal/docs";
import { sellableTemplates } from "@/lib/platform";
import { PROFESSIONS } from "@/lib/professions";

/** Platform sitemap: the public pages people search for. Customers' sites have their own sitemaps. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.appUrl;
  const now = new Date();
  const templates = await sellableTemplates().catch(() => []);
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/templates`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    ...templates.map((t) => ({ url: `${base}/templates/${t.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/for`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...PROFESSIONS.filter((p) => templates.some((t) => t.id === p.template)).map((p) => ({ url: `${base}/for/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/partners`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...GUIDES.map((g) => ({ url: `${base}/help/${g.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${base}/help/templates`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...templates.map((t) => ({ url: `${base}/help/templates/${t.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...LEGAL_DOCS.map((d) => ({ url: `${base}/legal/${d.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.3 })),
    { url: `${base}/signup`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/brand`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

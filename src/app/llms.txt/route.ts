import { env } from "@/lib/env";
import { GUIDES } from "@/lib/help/guides";
import { PLAN_FEATURES, PLAN_IDS, PLANS } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";

/** Plain summary of Monderna for AI assistants (https://llmstxt.org). */
export async function GET() {
  const b = env.appUrl;
  const templates = await sellableTemplates().catch(() => []);
  const text = [
    "# Monderna",
    "",
    "> Website builder for small businesses, professionals and individuals. Pick a ready-made template, change text and photos yourself, and publish. Includes online bookings, an e-shop with card payments straight to the owner's Stripe account, a blog, two languages, contact forms and email notifications. Interface in Greek and English.",
    "",
    "## Plans (per website, per month, no commitment)",
    ...PLAN_IDS.map((id) => `- ${PLANS[id].name} ${PLANS[id].price}: ${PLAN_FEATURES[id].join("; ")}`),
    "",
    "## Templates",
    ...templates.map((t) => `- [${t.name}](${b}/templates/${t.id}): ${t.description}`),
    "",
    "## Guides",
    ...GUIDES.map((g) => `- [${g.title.en}](${b}/help/${g.slug}): ${g.summary.en}`),
    "",
    "## Links",
    `- [Home](${b}/)`,
    `- [Sign up](${b}/signup)`,
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

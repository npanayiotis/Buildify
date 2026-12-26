import { env } from "@/lib/env";
import { GUIDES } from "@/lib/help/guides";
import { formatEuro, PLAN_FEATURES, PLAN_IDS, PLANS, SETUP_FROM } from "@/lib/plans";

const EN_NAME = { basic: "Presence", pro: "Business", business: "E-shop" } as const;
import { sellableTemplates } from "@/lib/platform";

/** Plain summary of Syrvane for AI assistants (https://llmstxt.org). */
export async function GET() {
  const b = env.appUrl;
  const templates = await sellableTemplates().catch(() => []);
  const text = [
    "# Syrvane",
    "",
    "> Website builder for small businesses, professionals and individuals. Pick a ready-made template, change text and photos yourself, and publish. Includes online bookings, an e-shop with card payments straight to the owner's Stripe account, a blog, two languages, contact forms and email notifications, plus tools for more customers: a QR code for the site, a Google reviews button with an optional one-time review email, and an \"Open now\" badge from the opening hours. Interface in Greek, English and Russian. Made in Cyprus.",
    "",
    "## Plans (per website, final prices, no commitment; Syrvane keeps 1% of e-shop card payments)",
    ...PLAN_IDS.map((id) => `- ${EN_NAME[id]} ${PLANS[id].price}/month or ${formatEuro(PLANS[id].yearly)}/year: ${PLAN_FEATURES[id].join("; ")}`),
    "",
    "## Templates",
    ...templates.map((t) => `- [${t.name}](${b}/templates/${t.id}): ${t.description}`),
    "",
    "## Guides",
    ...GUIDES.map((g) => `- [${g.title.en}](${b}/help/${g.slug}): ${g.summary.en}`),
    "",
    "## Template guides",
    `- [Guides for every template](${b}/help/templates): what each template contains, its pages and what to change first.`,
    "",
    "## Partners",
    `- [Partner programme](${b}/partners): accountants, designers, print shops and consultants earn 20% of every subscription payment of the customers they refer, for as long as they stay.`,
    "",
    "## Done for you",
    `- [Built by a Syrvane representative](${b}/contact?topic=setup): we set up the site with your texts and photos, from ${SETUP_FROM} one-off plus the plan.`,
    "",
    "## Links",
    `- [Home](${b}/)`,
    `- [About](${b}/about)`,
    `- [Pricing](${b}/pricing)`,
    `- [Sign up](${b}/signup)`,
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

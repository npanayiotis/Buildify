import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

/** Platform robots.txt: marketing, templates and guides are open to search and AI crawlers; the app isn't. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/dashboard", "/editor", "/admin", "/api/", "/preview/", "/receipt/", "/invite/", "/booking/", "/templates/*/view"];
  const bots = ["Googlebot", "Bingbot", "Applebot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended"];
  return {
    rules: [...bots.map((userAgent) => ({ userAgent, allow: "/", disallow })), { userAgent: "*", allow: "/", disallow }],
    sitemap: `${env.appUrl}/sitemap.xml`,
  };
}

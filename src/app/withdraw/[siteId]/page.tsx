import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { planFor } from "@/lib/plans";
import { builtinUrl } from "@/lib/publish";
import { normalizeTheme } from "@/lib/theme";
import { WithdrawForm } from "./form";
import { WITHDRAW_TEXT, type WithdrawLang } from "./strings";

export const metadata = { robots: { index: false }, title: "Υπαναχώρηση από τη σύμβαση" };

/**
 * The shop's withdrawal function, linked from the footer of every shop site as «Υπαναχώρηση από τη σύμβαση εδώ».
 * It stays available at all times, so it is always there during a buyer's 14-day withdrawal period.
 */
export default async function WithdrawPage({ params, searchParams }: { params: Promise<{ siteId: string }>; searchParams: Promise<{ lang?: string }> }) {
  const [{ siteId }, { lang: asked }] = await Promise.all([params, searchParams]);
  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  const theme = site ? normalizeTheme(site.publishedTheme ?? site.theme) : null;
  const lang: WithdrawLang = asked === "en" || asked === "el" ? asked : theme?.language === "en" ? "en" : "el";
  const T = WITHDRAW_TEXT[lang];
  const ok = site && theme && planFor(site.plan).shop && site.status !== "draft";
  const shopUrl = site ? (site.customDomain ? `https://${site.customDomain}` : (site.liveUrl ?? builtinUrl(site))) : "/";

  return (
    <main lang={lang} className="syr-paper min-h-screen bg-zinc-100 px-4 py-10 text-zinc-900">
      <div className="mx-auto w-full max-w-lg rounded-2xl bg-[#fff] p-6 shadow-xl ring-1 ring-zinc-200 sm:p-8">
        {!ok ? (
          <p>{T.notShop}</p>
        ) : (
          <>
            <a href={shopUrl} className="text-sm font-semibold text-zinc-500 hover:underline">
              {theme.siteName}
            </a>
            <h1 className="mt-1 text-2xl font-bold">{T.title}</h1>
            <p className="mt-3 text-zinc-600">{T.intro}</p>
            <div className="mt-6">
              <WithdrawForm siteId={site.id} lang={lang} shopUrl={shopUrl} color="#18181b" />
            </div>
          </>
        )}
      </div>
    </main>
  );
}

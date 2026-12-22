import { AttributionCapture } from "@/components/attribution";
import { ReferralNote } from "@/components/referral-note";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Chatbot } from "@/components/chatbot";
import { I18nProvider } from "@/components/i18n";
import { env } from "@/lib/env";
import { PRICE_VARS } from "@/lib/plans";
import { FONT_HOST, fontsUrl } from "@/lib/theme";
import { getLocale, getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: t("Syrvane · Ιστοσελίδα για την επιχείρησή σας, με κρατήσεις και e-shop"), template: "%s · Syrvane" },
    description: t("Φτιάξτε επαγγελματική ιστοσελίδα χωρίς προγραμματιστή: έτοιμα templates, online κρατήσεις, e-shop με πληρωμή με κάρτα και δικό σας domain. Από {price} τον μήνα, χωρίς δέσμευση.", PRICE_VARS),
    metadataBase: new URL(env.appUrl),
    applicationName: "Syrvane",
    openGraph: { siteName: "Syrvane", type: "website", locale: "el_GR", alternateLocale: ["en_GB"] },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export const viewport: Viewport = { themeColor: "#0f0b22", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href={FONT_HOST} crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href={fontsUrl(["Commissioner:wght@500;600;700;800", "Inter:wght@400;500;600;700"])}
        />
      </head>
      <body className="bg-mn-night font-sans text-white antialiased">
        <I18nProvider locale={locale}>
          {children}
          <Chatbot supportEmail={env.supportEmail} />
          <AttributionCapture />
          <ReferralNote />
        </I18nProvider>
      </body>
    </html>
  );
}

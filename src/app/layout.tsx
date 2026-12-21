import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Chatbot } from "@/components/chatbot";
import { I18nProvider } from "@/components/i18n";
import { env } from "@/lib/env";
import { getLocale, getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: t("Monderna · Η ιστοσελίδα της επιχείρησής σας σε λίγα λεπτά"), template: "%s · Monderna" },
    description: t("Επιλέξτε template, αλλάξτε ό,τι θέλετε με drag & drop και βγείτε online με δικό σας domain."),
    metadataBase: new URL(env.appUrl),
    applicationName: "Monderna",
    openGraph: { siteName: "Monderna", type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#1e1038", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap"
        />
      </head>
      <body className="bg-mn-night font-sans text-white antialiased">
        <I18nProvider locale={locale}>
          {children}
          <Chatbot supportEmail={env.supportEmail} />
        </I18nProvider>
      </body>
    </html>
  );
}

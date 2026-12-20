import type { Metadata } from "next";
import "./globals.css";
import { Assistant } from "@/components/assistant";
import { assistantEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: { default: "Monderna · Η ιστοσελίδα της επιχείρησής σας σε λίγα λεπτά", template: "%s · Monderna" },
  description: "Επιλέξτε template, αλλάξτε ό,τι θέλετε με drag & drop και βγείτε online με δικό σας domain.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap"
        />
      </head>
      <body className="bg-mn-night font-sans text-white antialiased">
        {children}
        {assistantEnabled() ? <Assistant /> : null}
      </body>
    </html>
  );
}

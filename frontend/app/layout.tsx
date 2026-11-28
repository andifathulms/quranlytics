import type { Metadata, Viewport } from "next";

import { BottomTabs } from "@/components/ui/BottomTabs";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Header } from "@/components/ui/Header";
import { SkipLink } from "@/components/ui/SkipLink";

import { amiri, amiriQuran, inter, jetbrainsMono, literata } from "./fonts";
import { Providers } from "./providers";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F0E8" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1B2A" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  applicationName: "Quranlytics",
  openGraph: { siteName: "Quranlytics", type: "website" },
  twitter: { card: "summary_large_image" },
  title: "Quranlytics — Read. Understand. Memorize.",
  description:
    "Read the Quran in Arabic with English and Indonesian translations, word-by-word meaning and recitation; memorize with spaced review; and study its words, roots and structure.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${amiriQuran.variable} ${amiri.variable} ${literata.variable} ${jetbrainsMono.variable} font-sans min-h-screen bg-bg text-fg transition-colors`}
      >
        <Providers>
          <SkipLink />
          <Header />
          <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-6 md:pb-10 md:pt-8">
            <Breadcrumbs />
            {children}
          </main>
          <footer className="border-t border-border px-4 pb-24 pt-6 text-center text-xs text-muted md:pb-6">
            Quranic text rendered exactly as sourced · Read. Understand. Memorize.
          </footer>
          <BottomTabs />
        </Providers>
      </body>
    </html>
  );
}

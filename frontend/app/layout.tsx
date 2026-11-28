import type { Metadata } from "next";

import { BottomTabs } from "@/components/ui/BottomTabs";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Header } from "@/components/ui/Header";
import { SkipLink } from "@/components/ui/SkipLink";

import { amiri, amiriQuran, inter, jetbrainsMono, literata } from "./fonts";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quranlytics — Read. Understand patterns. Discover miracles.",
  description:
    "A Quran reader with a built-in analytical layer: word frequencies, root morphology, co-occurrence, and numerical pattern verification.",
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
            Quranic text rendered exactly as sourced · Read the Quran. Understand
            its patterns. Discover its miracles.
          </footer>
          <BottomTabs />
        </Providers>
      </body>
    </html>
  );
}

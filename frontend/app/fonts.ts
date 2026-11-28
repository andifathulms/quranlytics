import { Amiri, Amiri_Quran, Inter, JetBrains_Mono, Literata } from "next/font/google";

// Quranic verse text only — tuned for muṣḥaf typesetting.
export const amiriQuran = Amiri_Quran({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-amiri-quran",
  display: "swap",
});

// Arabic interface text (surah names, labels, letter picker). Kept separate from
// Amiri Quran so UI labels don't pick up muṣḥaf-specific shaping.
export const amiri = Amiri({
  weight: ["400", "700"],
  subsets: ["arabic"],
  variable: "--font-amiri",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Reading face for translations and headings. Designed for long-form screen
// reading; latin-ext covers transliteration marks (ā, ḥ, ṣ, ʿ).
export const literata = Literata({
  subsets: ["latin", "latin-ext"],
  variable: "--font-literata",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

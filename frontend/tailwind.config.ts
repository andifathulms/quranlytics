import type { Config } from "tailwindcss";

// Palette from PRD §7 — "Illuminated Manuscript meets Data Dashboard".
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Raw brand palette (kept for back-compat + opacity modifiers like waraq/20).
        lapis: "#0D1B2A", // primary background, reader mode
        khatulistiwa: "#1B4F72", // accent
        waraq: "#C9A84C", // gold — verse numbers, highlights
        parchment: "#F5F0E8", // light mode background
        sand: "#E8D5A3", // secondary surfaces (light)
        emerald: "#2ECC71", // positive data, found patterns

        // Semantic tokens — resolve to light/dark automatically via CSS vars.
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-2": "var(--color-surface-2)",
        border: "var(--color-border)",
        fg: "var(--color-fg)",
        muted: "var(--color-muted)",
        accent: "var(--color-accent)",
        gold: "var(--color-gold)",
        "gold-ink": "var(--color-gold-ink)", // gold for text (AA contrast)
        positive: "var(--color-positive)",
        "positive-ink": "var(--color-positive-ink)", // green for text (AA contrast)
        danger: "var(--color-danger)",
      },
      ringColor: {
        DEFAULT: "var(--color-accent)",
      },
      fontFamily: {
        quran: ["var(--font-amiri-quran)", "Scheherazade New", "serif"],
        arabic: ["var(--font-amiri)", "Scheherazade New", "serif"], // Arabic UI labels
        display: ["var(--font-literata)", "Georgia", "serif"],
        reading: ["var(--font-literata)", "Georgia", "serif"], // translations
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      keyframes: {
        "pattern-reveal": {
          "0%": { opacity: "0", transform: "scale(0.4)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "pattern-reveal": "pattern-reveal 0.4s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;

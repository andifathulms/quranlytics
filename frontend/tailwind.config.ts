import type { Config } from "tailwindcss";

// Theme tokens are CSS variables holding hex colours, so Tailwind can't add
// alpha itself. With an opacity modifier, mix the variable with transparent
// instead; without one, use the variable as-is.
// (Tailwind supports colour functions at runtime; its types don't declare
// them, hence the cast.)
function token(cssVar: string): string {
  const fn = ({ opacityValue }: { opacityValue?: string }) =>
    // Plain utilities (no /NN) receive Tailwind's own --tw-*-opacity variable:
    // keep those as a bare var() so they work even without color-mix support.
    opacityValue === undefined || opacityValue === "1" || opacityValue.startsWith("var(--tw-")
      ? `var(${cssVar})`
      : `color-mix(in srgb, var(${cssVar}) calc(${opacityValue} * 100%), transparent)`;
  return fn as unknown as string;
}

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
        // token() makes opacity modifiers (bg-accent/15, border-gold/40) work.
        bg: token("--color-bg"),
        surface: token("--color-surface"),
        "surface-2": token("--color-surface-2"),
        border: token("--color-border"),
        fg: token("--color-fg"),
        muted: token("--color-muted"),
        accent: token("--color-accent"),
        gold: token("--color-gold"),
        "gold-ink": token("--color-gold-ink"),
        positive: token("--color-positive"),
        "positive-ink": token("--color-positive-ink"),
        danger: token("--color-danger"),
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

// Canonical wrapper for Arabic text.
// Per CLAUDE.md: Arabic is NEVER rendered in a generic <p>. It always carries
// an Arabic font + dir="rtl", and Quranic text is never truncated, translated,
// or altered.
//
// variant="quran" (default) — verse text, set in Amiri Quran.
// variant="ui"              — surah names, labels, roots: set in Amiri.
import type { CSSProperties, ReactNode } from "react";

export function ArabicText({
  children,
  className = "",
  style,
  variant = "quran",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  variant?: "quran" | "ui";
}) {
  const font = variant === "ui" ? "font-arabic" : "font-quran";
  return (
    <span dir="rtl" lang="ar" className={`${font} ${className}`} style={style}>
      {children}
    </span>
  );
}

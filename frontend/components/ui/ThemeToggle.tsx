"use client";

import { useTheme } from "@/lib/theme/ThemeContext";
import { Icon } from "./Icon";

const LABELS = {
  day: { icon: "theme-day", title: "Day", next: "sepia" },
  sepia: { icon: "theme-sepia", title: "Sepia", next: "night" },
  night: { icon: "theme-night", title: "Night", next: "day" },
} as const;

// Cycles the reading theme: day → sepia → night → day.
export function ThemeToggle() {
  const { theme, cycle } = useTheme();
  const { icon, title, next } = LABELS[theme];
  return (
    <button
      onClick={cycle}
      aria-label={`Theme: ${title}. Switch to ${next} mode.`}
      title={`${title} — tap for ${next}`}
      className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      <Icon name={icon} className="h-5 w-5" />
    </button>
  );
}

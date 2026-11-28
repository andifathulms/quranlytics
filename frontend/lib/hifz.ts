import type { HifzCard, HifzGrade } from "@/lib/api/types";

// Client-side mirror of apps/users/hifz.py, used only to preview "next review
// in N days" on the grade buttons. The server remains the source of truth.
const FIRST: Record<HifzGrade, number> = { again: 1, hard: 2, good: 4, easy: 9 };
const GROWTH: Record<Exclude<HifzGrade, "again">, number> = {
  hard: 1.2,
  good: 2.5,
  easy: 3.5,
};
const MAX_DAYS = 365;

export const GRADES: { grade: HifzGrade; label: string; key: string }[] = [
  { grade: "again", label: "Again", key: "1" },
  { grade: "hard", label: "Hard", key: "2" },
  { grade: "good", label: "Good", key: "3" },
  { grade: "easy", label: "Easy", key: "4" },
];

export function previewInterval(card: HifzCard | undefined, grade: HifzGrade): number {
  if (grade === "again") return 1;
  const prev = card?.interval_days ?? 0;
  const reps = card?.reps ?? 0;
  if (reps === 0 || prev <= 0) return FIRST[grade];
  return Math.min(MAX_DAYS, Math.max(prev + 1, Math.round(prev * GROWTH[grade])));
}

export function formatDays(days: number): string {
  if (days <= 1) return "tomorrow";
  if (days < 14) return `in ${days} days`;
  if (days < 60) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30)} months`;
}

// How much of a verse to hide when memorizing.
//   0 show all · 1 first-word cue · 2 faded · 3 hidden
export type HideLevel = 0 | 1 | 2 | 3;

export const HIDE_LEVELS: { level: HideLevel; label: string }[] = [
  { level: 0, label: "Show all" },
  { level: 1, label: "First word" },
  { level: 2, label: "Faded" },
  { level: 3, label: "Hidden" },
];

// A sensible starting stage for a verse in a review session, from how well it
// was known last time: struggled → give a cue, otherwise test fully.
export function startingLevel(card: HifzCard | undefined): HideLevel {
  if (!card || !card.last_grade) return 1;
  if (card.last_grade === "again") return 1;
  if (card.last_grade === "hard") return 2;
  return 3;
}

/** Whether word `index` of a verse is masked at `level` (whole words only). */
export function isMasked(level: HideLevel, index: number): boolean {
  if (level === 0) return false;
  if (level === 1) return index > 0;
  return level === 3;
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ArabicText } from "@/components/ui/ArabicText";
import type { HifzCard, HifzGrade, Word } from "@/lib/api/types";
import {
  formatDays,
  GRADES,
  HIDE_LEVELS,
  type HideLevel,
  isMasked,
  previewInterval,
} from "@/lib/hifz";

import { AyahMarker } from "./AyahMarker";
import { useReaderAudio } from "./ReaderAudio";
import { Icon } from "@/components/ui/Icon";

// ─────────────────────────────────────────────────────────────────────────────
// Masked verse: each word is shown, faded, or hidden as a blank of its own
// width. Words are only ever hidden whole — the Uthmani text is never cut,
// re-segmented, or altered. Tap a hidden word to check it.
// ─────────────────────────────────────────────────────────────────────────────
export function MaskedWords({
  words,
  verseNumber,
  level,
  revealed,
  onReveal,
}: {
  words: Word[];
  verseNumber: number;
  level: HideLevel;
  revealed: Set<number>;
  onReveal: (index: number) => void;
}) {
  return (
    <div
      dir="rtl"
      className="quran-verse flex flex-wrap items-center justify-start gap-x-[0.28em] gap-y-1 text-right"
    >
      {words.map((w, i) => {
        const shown = revealed.has(i);
        const masked = !shown && isMasked(level, i);
        const faded = !shown && level === 2;
        return (
          <button
            key={w.id}
            type="button"
            onClick={() => onReveal(i)}
            disabled={!masked && !faded}
            aria-label={masked || faded ? `Hidden word ${i + 1}, tap to reveal` : undefined}
            className={`rounded-lg px-[0.06em] transition-[opacity,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default ${
              masked
                ? "cursor-pointer select-none bg-surface-2 shadow-[inset_0_0_0_1px_var(--color-border)] hover:bg-waraq/15"
                : faded
                  ? "cursor-pointer opacity-20 hover:opacity-40"
                  : ""
            }`}
          >
            <ArabicText
              className={`quran-verse leading-loose ${masked ? "text-transparent" : ""}`}
            >
              <span aria-hidden={masked || undefined}>{w.arabic}</span>
            </ArabicText>
          </button>
        );
      })}
      <AyahMarker n={verseNumber} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recall grade after an ayah. Previews when each grade would bring it back.
// Keys 1–4 grade while focus is inside the verse (see VerseRow / review page).
// ─────────────────────────────────────────────────────────────────────────────
export function GradeBar({
  card,
  signedIn,
  onGrade,
  compact = false,
}: {
  card?: HifzCard;
  signedIn: boolean;
  onGrade: (g: HifzGrade) => void | Promise<unknown>;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [justGraded, setJustGraded] = useState<HifzGrade | null>(null);

  // A new grade from the server replaces the confirmation.
  useEffect(() => setJustGraded(null), [card?.verse_id]);

  if (!signedIn) {
    return (
      <p className="text-xs text-muted">
        <Link href="/account" className="font-medium text-accent hover:underline">
          Sign in
        </Link>{" "}
        to grade your recall and get a review schedule.
      </p>
    );
  }

  if (justGraded && card) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-positive-ink">
          <Icon name="check" className="mr-1 inline h-4 w-4 align-[-3px]" />
          {GRADES.find((g) => g.grade === justGraded)?.label}
        </span>
        <span className="text-muted">· next review {formatDays(card.interval_days)}</span>
        <button
          type="button"
          onClick={() => setJustGraded(null)}
          className="text-xs text-muted underline-offset-2 hover:text-fg hover:underline"
        >
          Change
        </button>
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && (
        <span className="text-xs text-muted">How well did you know it?</span>
      )}
      {GRADES.map(({ grade, label, key }) => {
        const days = previewInterval(card, grade);
        return (
          <button
            key={grade}
            type="button"
            disabled={busy}
            data-grade-key={key}
            onClick={async () => {
              setBusy(true);
              await onGrade(grade);
              setBusy(false);
              setJustGraded(grade);
            }}
            title={`${label} — review ${formatDays(days)} (key ${key})`}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 ${
              grade === "again"
                ? "border-danger/40 text-danger hover:bg-danger/10"
                : "border-border bg-surface text-fg hover:border-accent/60"
            }`}
          >
            {label}
            <span className="text-xs font-normal tabular-nums text-muted">
              {days < 14 ? `${days}d` : formatDays(days).replace("in ", "")}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Keyboard 1–4 → grade, for a verse container's onKeyDown. */
export function gradeFromKey(e: React.KeyboardEvent): HifzGrade | null {
  const t = e.target as HTMLElement;
  if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return null;
  return GRADES.find((g) => g.key === e.key)?.grade ?? null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Memorize-mode controls: hiding stage, repetition, recite-back pause.
// ─────────────────────────────────────────────────────────────────────────────
const REPEAT_OPTIONS: { label: string; value: number }[] = [
  { label: "×1", value: 1 },
  { label: "×3", value: 3 },
  { label: "×5", value: 5 },
  { label: "∞", value: Infinity },
];
const PAUSE_OPTIONS = [0, 3, 6, 10];

const seg = (on: boolean) =>
  `min-h-[32px] rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
    on ? "bg-fg text-bg" : "text-muted hover:text-fg"
  }`;

export function MemorizeControls({
  level,
  setLevel,
  showMeaning,
  setShowMeaning,
  dueCount,
  rangeHint,
}: {
  level: HideLevel;
  setLevel: (l: HideLevel) => void;
  showMeaning: boolean;
  setShowMeaning: (on: boolean) => void;
  dueCount?: number;
  rangeHint: boolean;
}) {
  const { repeat, setRepeat, loopSurah, setLoopSurah, pauseAfter, setPauseAfter } =
    useReaderAudio();

  // Leaving Memorize restores normal playback (these live in the session-wide
  // audio context, so reset them on unmount).
  useEffect(() => {
    return () => {
      setRepeat(1);
      setLoopSurah(false);
      setPauseAfter(0);
    };
  }, [setRepeat, setLoopSurah, setPauseAfter]);

  return (
    <div className="mb-4 space-y-3 rounded-xl border border-border bg-surface-2 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Icon name="eye-off" className="h-4 w-4" />
            Hide
          </span>
          <div role="group" aria-label="How much to hide" className="inline-flex rounded-full bg-surface p-0.5">
            {HIDE_LEVELS.map((h) => (
              <button
                key={h.level}
                type="button"
                aria-pressed={level === h.level}
                onClick={() => setLevel(h.level)}
                className={seg(level === h.level)}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          aria-pressed={showMeaning}
          onClick={() => setShowMeaning(!showMeaning)}
          className={`${seg(showMeaning)} border border-border`}
        >
          Show meaning
        </button>
        {typeof dueCount === "number" && dueCount > 0 && (
          <Link
            href="/review"
            className="ml-auto text-sm font-medium text-accent hover:underline"
          >
            {dueCount} due for review →
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Icon name="repeat" className="h-4 w-4" />
            Repeat
          </span>
          <div role="group" aria-label="Repeat each ayah" className="inline-flex rounded-full bg-surface p-0.5">
            {REPEAT_OPTIONS.map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={repeat === o.value}
                onClick={() => setRepeat(o.value)}
                className={seg(repeat === o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Icon name="pause-after" className="h-4 w-4" />
            Pause
          </span>
          <div role="group" aria-label="Pause after each recitation" className="inline-flex rounded-full bg-surface p-0.5">
            {PAUSE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={pauseAfter === s}
                onClick={() => setPauseAfter(s)}
                className={`${seg(pauseAfter === s)} tabular-nums`}
              >
                {s === 0 ? "Off" : `${s}s`}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <Icon name="loop" className="h-4 w-4" />
          <input
            type="checkbox"
            checked={loopSurah}
            onChange={(e) => setLoopSurah(e.target.checked)}
            className="accent-[var(--color-gold)]"
          />
          {rangeHint ? "Loop these ayahs" : "Loop surah"}
        </label>
      </div>
      <p className="text-xs text-muted">
        Tip: type a range like <b className="font-medium text-fg">1-5</b> in the ayah box to
        practise just those, then Play with Loop on. Tap a hidden word to check it;
        press 1–4 to grade the ayah you&apos;re on.
      </p>
    </div>
  );
}

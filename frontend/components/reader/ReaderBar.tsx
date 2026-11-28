"use client";

import type { ReactNode } from "react";

import { useReaderAudio } from "./ReaderAudio";
import { ReaderSettingsSheet } from "./ReaderSettingsSheet";

// The three ways people use the reader:
//   read     — continuous muṣḥaf-style text, minimal chrome (tilāwah)
//   study    — verse by verse with translations, word details, tafsir (tadabbur)
//   memorize — staged word hiding, repetition and recall grading (ḥifẓ)
export type ReaderMode = "read" | "study" | "memorize";

const MODE_LABELS: Record<ReaderMode, string> = {
  read: "Read",
  study: "Study",
  memorize: "Memorize",
};

interface Fullscreen {
  supported: boolean;
  active: boolean;
  toggle: () => void;
}

// One sticky bar replacing the old row of equal-weight toggles: where you are,
// the mode, play, display settings. Everything set-once lives behind "Aa".
export function ReaderBar({
  title,
  mode,
  modes = ["read", "study", "memorize"],
  onModeChange,
  progressPct,
  tajwidAvailable,
  fullscreen,
  playLabel = "surah",
  children,
}: {
  title?: ReactNode;
  mode: ReaderMode;
  modes?: ReaderMode[];
  onModeChange: (m: ReaderMode) => void;
  progressPct?: number;
  tajwidAvailable?: boolean;
  fullscreen?: Fullscreen;
  playLabel?: string;
  children?: ReactNode;
}) {
  const { playing, currentId, playSurah, pause } = useReaderAudio();
  const active = currentId !== null && playing;

  return (
    <div className="sticky top-0 z-30 -mx-4 mb-4 border-b border-border bg-bg px-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
        {title && <div className="hidden min-w-0 flex-1 truncate md:block">{title}</div>}

        <div
          role="group"
          aria-label="Reader mode"
          className="inline-flex rounded-full bg-surface-2 p-1"
        >
          {modes.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              aria-pressed={mode === m}
              className={`min-h-[32px] rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                mode === m ? "bg-fg text-bg shadow-sm" : "text-muted hover:text-fg"
              }`}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => (active ? pause() : playSurah())}
            aria-label={active ? "Pause recitation" : `Play the whole ${playLabel}`}
            title={active ? "Pause recitation" : `Play the whole ${playLabel}`}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-fg pl-3 pr-3.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {active ? (
              <svg viewBox="0 0 14 14" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 14 14" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M3.5 1.5v11l9-5.5z" fill="currentColor" />
              </svg>
            )}
            <span className="hidden sm:inline">{active ? "Pause" : "Play"}</span>
          </button>

          <ReaderSettingsSheet mode={mode} tajwidAvailable={tajwidAvailable} />

          {fullscreen?.supported && (
            <button
              type="button"
              onClick={fullscreen.toggle}
              aria-pressed={fullscreen.active}
              aria-label={fullscreen.active ? "Exit full screen" : "Full screen"}
              title={fullscreen.active ? "Exit full screen" : "Distraction-free full screen"}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-fg hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                {fullscreen.active ? (
                  <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" />
                ) : (
                  <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
                )}
              </svg>
            </button>
          )}

          {children}
        </div>
      </div>

      {typeof progressPct === "number" && progressPct > 0 && (
        <div
          className="absolute inset-x-0 -bottom-px h-0.5 bg-gold"
          style={{ width: `${Math.min(100, progressPct)}%` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

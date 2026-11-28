"use client";

import { useEffect, useRef, useState } from "react";

import { RECITERS } from "@/lib/audio";
import {
  SCALE_MAX,
  SCALE_MIN,
  SPEEDS,
  type TranslationMode,
  useReaderSettings,
} from "@/lib/reader/ReaderSettings";

import { Icon, type IconName } from "@/components/ui/Icon";

import { useReaderAudio } from "./ReaderAudio";
import type { ReaderMode } from "./ReaderBar";

const TRANSLATION_OPTS: { value: TranslationMode; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "en", label: "EN" },
  { value: "id", label: "ID" },
  { value: "both", label: "Both" },
];

const segBtn = (on: boolean) =>
  `flex-1 rounded-md px-1 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
    on ? "bg-fg text-bg" : "text-muted hover:text-fg"
  }`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted">
        {title}
      </div>
      {children}
    </div>
  );
}

function Switch({
  label,
  hint,
  icon,
  checked,
  onChange,
}: {
  icon?: IconName;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-md py-1 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="flex items-start gap-2.5">
        {icon && <Icon name={icon} className="mt-0.5 h-[18px] w-[18px] text-muted" />}
        <span>
        <span className="block text-fg">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-gold" : "bg-surface-2 ring-1 ring-inset ring-border"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-surface shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

// The reader's "Aa" panel: every display and playback preference in one place,
// so the reader bar itself only carries navigation and the mode switch. These
// are set once and remembered, not toggled per session.
export function ReaderSettingsSheet({
  mode = "study",
  tajwidAvailable = false,
}: {
  mode?: ReaderMode;
  tajwidAvailable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const s = useReaderSettings();
  const { reciterId, setReciterId } = useReaderAudio();

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pct = Math.round(s.arabicScale * 100);
  const reading = mode === "read";
  const tr = reading ? s.translations : s.studyTranslations;
  const setTr = reading ? s.setTranslations : s.setStudyTranslations;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Display settings"
        title="Display settings"
        className={`flex h-9 w-9 items-center justify-center rounded-full border font-reading text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          open
            ? "border-gold bg-waraq/15 text-gold-ink"
            : "border-border bg-surface text-fg hover:border-accent/60"
        }`}
      >
        <Icon name="display" className="h-[18px] w-[18px]" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Display settings"
          className="absolute right-0 z-40 mt-2 w-[19rem] max-w-[calc(100vw-2rem)] space-y-5 rounded-xl border border-border bg-surface p-4 text-fg shadow-xl"
        >
          <Section title="Arabic text size">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={s.decScale}
                disabled={s.arabicScale <= SCALE_MIN}
                aria-label="Decrease Arabic text size"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-sm hover:bg-surface-2 disabled:opacity-40"
              >
                A−
              </button>
              <div className="flex-1 text-center text-sm tabular-nums text-muted">
                {pct}%
              </div>
              <button
                type="button"
                onClick={s.incScale}
                disabled={s.arabicScale >= SCALE_MAX}
                aria-label="Increase Arabic text size"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-lg hover:bg-surface-2 disabled:opacity-40"
              >
                A+
              </button>
            </div>
          </Section>

          <Section title={reading ? "Translation under the page" : "Translation"}>
            <div className="flex gap-1 rounded-lg bg-surface-2 p-1" role="group" aria-label="Translation">
              {TRANSLATION_OPTS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setTr(o.value)}
                  aria-pressed={tr === o.value}
                  className={segBtn(tr === o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {reading && tr === "off" && (
              <p className="text-xs text-muted">Tap an ayah to see its meaning.</p>
            )}
          </Section>

          {!reading && (
            <Section title="Study aids">
              <Switch
                icon="word-by-word"
                label="Word-by-word meaning"
                hint="A short gloss under each word"
                checked={s.wordByWord}
                onChange={s.setWordByWord}
              />
              {tajwidAvailable && (
                <Switch
                  icon="tajwid"
                  label="Tajwīd colours"
                  hint="Colour-codes rules; the text itself is unchanged"
                  checked={s.tajwid}
                  onChange={s.setTajwid}
                />
              )}
            </Section>
          )}

          <Section title="Recitation">
            <label htmlFor="reader-reciter" className="sr-only">
              Reciter
            </label>
            <select
              id="reader-reciter"
              value={reciterId}
              onChange={(e) => setReciterId(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-2 py-1.5 text-sm text-fg focus:border-accent focus:outline-none"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <div className="flex gap-1 rounded-lg bg-surface-2 p-1" role="group" aria-label="Recitation speed">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => s.setPlaybackRate(sp)}
                  aria-pressed={s.playbackRate === sp}
                  className={`${segBtn(s.playbackRate === sp)} tabular-nums`}
                >
                  {sp}×
                </button>
              ))}
            </div>
          </Section>
        </div>
      )}
    </div>
  );
}

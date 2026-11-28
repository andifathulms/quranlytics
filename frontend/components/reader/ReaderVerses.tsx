"use client";

import {
  Fragment,
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ArabicText } from "@/components/ui/ArabicText";
import { api } from "@/lib/api/client";
import type { SurahTajwid, TajwidSegment, Verse, Word } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";
import { useFullscreen } from "@/lib/hooks/useFullscreen";
import { usePersistentToggle } from "@/lib/hooks/usePersistentToggle";
import { useReaderSettings } from "@/lib/reader/ReaderSettings";
import { useTheme } from "@/lib/theme/ThemeContext";
import { useToast } from "@/lib/toast/ToastContext";

import { ReaderAudioProvider, useReaderAudio } from "./ReaderAudio";
import { ReaderBar, type ReaderMode } from "./ReaderBar";
import { READING_MODE_KEY, ReadingFlow } from "./ReadingFlow";
import { VerseRow } from "./VerseRow";

// Scroll a verse anchor (id="{surah}-{ayah}") into view and flash it briefly.
// Returns false when the anchor isn't present (e.g. out-of-range verse).
function flashScrollTo(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.classList.add("ring-2", "ring-waraq", "rounded-lg");
  window.setTimeout(
    () => el.classList.remove("ring-2", "ring-waraq", "rounded-lg"),
    2000,
  );
  return true;
}

// The surah reader: one sticky bar (mode, play, display settings) over either
// the continuous muṣḥaf flow (Read) or verse-by-verse rows (Study/Memorize).
export function ReaderVerses({
  surahId,
  verses,
  title,
}: {
  surahId: number;
  verses: Verse[];
  title?: ReactNode;
}) {
  const [data, setData] = useState<SurahTajwid | null>(null);
  const [loading, setLoading] = useState(false);
  const [memorize, setMemorize] = useState(false);
  const [hideText, setHideText] = useState(false);
  const [reading, , setReading] = usePersistentToggle(READING_MODE_KEY);
  const fs = useFullscreen();
  const { tajwid: on, wordByWord, studyTranslations } = useReaderSettings();

  const mode: ReaderMode = memorize ? "memorize" : reading ? "read" : "study";
  function setMode(m: ReaderMode) {
    setMemorize(m === "memorize");
    setReading(m === "read");
  }

  const maxAyah = verses.length
    ? Math.max(...verses.map((v) => v.number))
    : 0;

  // quran.com's ruku_number is a global counter (1–556 across the whole
  // Quran). Map each distinct value in this surah to a 1-based local ordinal so
  // the divider reads "Rukūʿ 3" (of this surah), not "Rukūʿ 361".
  const rukuOrdinal = useMemo(() => {
    const map: Record<number, number> = {};
    let ord = 0;
    for (const v of verses) {
      if (v.ruku_number > 0 && !(v.ruku_number in map)) {
        map[v.ruku_number] = ++ord;
      }
    }
    return map;
  }, [verses]);

  // Verse-number lookup: "5" shows ayah 5, "3-9" shows ayahs 3–9. null = all.
  const [range, setRange] = useState<{ from: number; to: number } | null>(null);
  const visible = useMemo(
    () =>
      range
        ? verses.filter((v) => v.number >= range.from && v.number <= range.to)
        : verses,
    [verses, range],
  );

  // Deep-link support: when arriving with a #{surah}-{ayah} hash (e.g. from the
  // global search "2:255" or the surah list "continue reading"), scroll to it
  // once the verses have laid out. Native hash scrolling is unreliable here
  // because reading-mode is restored from localStorage after mount. An optional
  // ?hl=<word> highlights a specific word in that verse (root explorer, rare
  // words, etc.).
  const [highlight, setHighlight] = useState<{ key: string; word: string } | null>(
    null,
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const hl = new URLSearchParams(window.location.search).get("hl");
    if (hl) setHighlight({ key: hash, word: hl });
    const t = window.setTimeout(() => flashScrollTo(hash), 200);
    return () => window.clearTimeout(t);
  }, []);

  // This surah's reading progress (for the bar), and a one-time nudge when
  // the daily goal is reached while reading.
  const { progress } = useAuth();
  const { toast } = useToast();
  const total = verses.length;
  const furthest = progress?.progress?.[String(surahId)] ?? 0;
  const surahCompleted = furthest >= total && furthest > 0;
  const surahPct = furthest ? Math.min(100, Math.round((furthest / total) * 100)) : 0;

  const goalMet = progress?.goal_met ?? false;
  const hasProgress = Boolean(progress);
  const prevGoalMet = useRef<boolean | null>(null);
  useEffect(() => {
    if (!hasProgress) return;
    if (prevGoalMet.current === false && goalMet) {
      toast("✓ Daily reading goal reached — bārak Allāhu fīk!", "success");
    }
    prevGoalMet.current = goalMet;
  }, [goalMet, hasProgress, toast]);

  // Tajwīd colouring applies to the verse-by-verse view only.
  const wantTajwid = on && mode === "study";
  useEffect(() => {
    if (!wantTajwid || data || loading) return;
    setLoading(true);
    api
      .surahTajwid(surahId)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [wantTajwid, data, loading, surahId]);

  // Word-by-word glosses and ḥifẓ word masking need every verse's words; fetch
  // them for the whole surah in one request, only when one of those is on.
  const showGloss = mode === "study" && wordByWord && !wantTajwid;
  const needWords = mode === "memorize" || showGloss;
  const [wordsById, setWordsById] = useState<Record<number, Word[]> | null>(null);
  useEffect(() => {
    if (!needWords || wordsById) return;
    let alive = true;
    api
      .getSurahVerses(surahId, "mushaf", { words: true })
      .then((res) => {
        if (!alive) return;
        const map: Record<number, Word[]> = {};
        for (const v of res.data) map[v.id] = v.words ?? [];
        setWordsById(map);
      })
      .catch(() => {
        // Fall back to per-verse loading on hover.
      });
    return () => {
      alive = false;
    };
  }, [needWords, wordsById, surahId]);

  const segmentsByKey = useMemo(() => {
    const map: Record<string, TajwidSegment[]> = {};
    for (const v of data?.verses ?? []) map[v.verse_key] = v.segments;
    return map;
  }, [data]);

  const { night } = useTheme();
  const ruleColors = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of data?.legend ?? [])
      map[r.id] = night ? r.color_dark : r.color;
    return map;
  }, [data, night]);

  const active = wantTajwid && Boolean(data);

  // Translator credit, shown once above the verse list instead of on every verse.
  const attribution = (verses[0]?.translations ?? [])
    .filter(
      (t) =>
        studyTranslations === "both" ||
        (studyTranslations !== "off" && t.language === studyTranslations),
    )
    .map((t) => `${t.language === "id" ? "Indonesian" : "English"}: ${t.translator}`)
    .join(" · ");

  const barTitle = (
    <span className="flex items-baseline gap-2">
      {title}
      {furthest > 0 && (
        <span className={`text-xs ${surahCompleted ? "text-positive-ink" : "text-muted"}`}>
          {surahCompleted ? "✓ Completed" : `Ayah ${furthest} of ${total}`}
        </span>
      )}
    </span>
  );

  return (
    <ReaderAudioProvider verses={verses}>
      <div ref={fs.ref} className="reader-immersive">
      <ReaderBar
        title={barTitle}
        mode={mode}
        onModeChange={setMode}
        progressPct={surahPct}
        tajwidAvailable
        fullscreen={fs}
      >
        <VerseRangeFilter
          surahId={surahId}
          maxAyah={maxAyah}
          range={range}
          onApply={setRange}
        />
      </ReaderBar>

      {mode === "memorize" && (
        <HifzControls hideText={hideText} setHideText={setHideText} />
      )}

      {wantTajwid && loading && (
        <p className="mb-3 text-xs text-muted">Loading tajwīd colours…</p>
      )}
      {active && (
        <div className="mb-4 space-y-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            {data!.legend.map((r) => (
              <span key={r.id} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: night ? r.color_dark : r.color }}
                />
                <span
                  className="font-semibold"
                  style={{ color: night ? r.color_dark : r.color }}
                >
                  {r.label_en}
                </span>
                <ArabicText variant="ui" className="text-sm text-muted">
                  {r.label_ar}
                </ArabicText>
              </span>
            ))}
          </div>
          <p className="text-xs text-muted">
            A study aid covering the rules detectable from the script — not a
            substitute for learning tajwīd with a qualified teacher. The Arabic
            text is only coloured, never changed.
          </p>
        </div>
      )}

      {range && (
        <div className="mb-3 flex items-center gap-3 text-sm text-muted">
          <span>
            Showing{" "}
            {range.from === range.to
              ? `ayah ${range.from}`
              : `ayahs ${range.from}–${range.to}`}{" "}
            of {maxAyah}
          </span>
          <button
            onClick={() => setRange(null)}
            className="rounded border border-border px-2 py-0.5 text-xs hover:text-accent"
          >
            Show all
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          No verse in that range.
        </p>
      ) : mode === "read" ? (
        <ReadingFlow verses={visible} />
      ) : (
        <section aria-label="Verses">
          {attribution && mode === "study" && (
            <p className="mb-1 px-3 text-xs text-muted">{attribution}</p>
          )}
          {visible.map((v, i) => {
            const prev = i > 0 ? visible[i - 1] : null;
            // A rukūʿ boundary: this verse opens a new thematic paragraph.
            const newRuku =
              v.ruku_number > 0 &&
              prev != null &&
              v.ruku_number !== prev.ruku_number;
            return (
              <Fragment key={v.id}>
                {newRuku && (
                  <RukuDivider n={rukuOrdinal[v.ruku_number] ?? v.ruku_number} />
                )}
                <VerseRow
                  verse={v}
                  words={wordsById?.[v.id]}
                  showGloss={showGloss}
                  translations={studyTranslations}
                  tajwid={active ? segmentsByKey[v.verse_key] : undefined}
                  ruleColors={active ? ruleColors : undefined}
                  hidden={mode === "memorize" && hideText}
                  highlightWord={
                    highlight?.key === `${v.surah_number}-${v.number}`
                      ? highlight.word
                      : undefined
                  }
                />
              </Fragment>
            );
          })}
        </section>
      )}
      </div>
    </ReaderAudioProvider>
  );
}

// A subtle rukūʿ (thematic paragraph) boundary marker shown between verses
// where the rukūʿ number changes. ؏ is the traditional mushaf rukūʿ sign.
function RukuDivider({ n }: { n: number }) {
  return (
    <div
      className="my-2 flex items-center gap-3"
      aria-label={`Start of rukūʿ ${n}`}
    >
      <span className="h-px flex-1 bg-border" />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-waraq/40 bg-waraq/10 px-2.5 py-0.5 text-xs text-gold-ink">
        <ArabicText className="text-sm">؏</ArabicText>
        Rukūʿ {n}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

// Parse a verse-number lookup: "5" → ayah 5, "3-9" (or "3–9") → ayahs 3–9.
// Returns null for anything outside 1..maxAyah or a backwards range.
function parseRange(
  raw: string,
  maxAyah: number,
): { from: number; to: number } | null {
  const m = raw.trim().match(/^(\d{1,3})\s*[-–]\s*(\d{1,3})$/);
  if (m) {
    const from = Number(m[1]);
    const to = Number(m[2]);
    if (from >= 1 && to <= maxAyah && from <= to) return { from, to };
    return null;
  }
  if (/^\d{1,3}$/.test(raw.trim())) {
    const n = Number(raw.trim());
    if (n >= 1 && n <= maxAyah) return { from: n, to: n };
  }
  return null;
}

// Look up a verse or verse range within this surah and show only those ayāt.
// Accepts a single number ("5") or a range ("3-9").
function VerseRangeFilter({
  surahId,
  maxAyah,
  range,
  onApply,
}: {
  surahId: number;
  maxAyah: number;
  range: { from: number; to: number } | null;
  onApply: (r: { from: number; to: number } | null) => void;
}) {
  const [val, setVal] = useState("");
  const [err, setErr] = useState(false);

  function go(e: FormEvent) {
    e.preventDefault();
    const parsed = parseRange(val, maxAyah);
    if (!parsed) {
      setErr(true);
      return;
    }
    setErr(false);
    onApply(parsed);
    // Bring the looked-up verse to the top once it has rendered.
    window.setTimeout(() => flashScrollTo(`${surahId}-${parsed.from}`), 60);
  }

  return (
    <form onSubmit={go} className="flex items-center gap-1.5">
      <label htmlFor="verse-lookup" className="sr-only">
        Go to ayah
      </label>
      <input
        id="verse-lookup"
        inputMode="numeric"
        value={val}
        onChange={(e) => {
          setVal(e.target.value);
          setErr(false);
        }}
        placeholder="Ayah…"
        aria-label={`Look up a verse or range (1 to ${maxAyah})`}
        aria-invalid={err}
        className={`h-9 w-20 rounded-full border bg-surface px-3 text-sm text-fg placeholder:text-muted focus:outline-none ${
          err ? "border-danger" : "border-border focus:border-accent"
        }`}
      />
      <button type="submit" className="sr-only">
        Go
      </button>
      {range && (
        <button
          type="button"
          onClick={() => {
            onApply(null);
            setVal("");
          }}
          className="text-xs text-muted hover:text-accent"
        >
          clear
        </button>
      )}
    </form>
  );
}

const REPEAT_OPTIONS: { label: string; value: number }[] = [
  { label: "×1", value: 1 },
  { label: "×3", value: 3 },
  { label: "×5", value: 5 },
  { label: "loop", value: Infinity },
];

// Ḥifẓ controls: how many times each verse repeats before advancing, whether to
// loop the surah, and whether to hide the text for self-testing.
function HifzControls({
  hideText,
  setHideText,
}: {
  hideText: boolean;
  setHideText: (v: boolean) => void;
}) {
  const { repeat, setRepeat, loopSurah, setLoopSurah } = useReaderAudio();

  // Leaving memorize mode restores normal playback (these live in the
  // session-persistent audio context, so reset them on unmount).
  useEffect(() => {
    return () => {
      setRepeat(1);
      setLoopSurah(false);
      setHideText(false);
    };
  }, [setRepeat, setLoopSurah, setHideText]);

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-waraq/40 bg-waraq/5 px-3 py-2 text-sm">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted">
        Repeat each verse
      </span>
      <div className="flex gap-1">
        {REPEAT_OPTIONS.map((o) => (
          <button
            key={o.label}
            onClick={() => setRepeat(o.value)}
            className={`rounded px-2 py-1 text-xs transition-colors ${
              repeat === o.value
                ? "bg-waraq/30 text-gold-ink"
                : "text-muted hover:bg-waraq/15"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-xs text-muted">
        <input
          type="checkbox"
          checked={loopSurah}
          onChange={(e) => setLoopSurah(e.target.checked)}
        />
        Loop surah
      </label>
      <label className="flex items-center gap-1.5 text-xs text-muted">
        <input
          type="checkbox"
          checked={hideText}
          onChange={(e) => setHideText(e.target.checked)}
        />
        Hide text (tap a verse to reveal)
      </label>
    </div>
  );
}

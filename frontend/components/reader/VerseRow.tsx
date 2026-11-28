"use client";

import { useEffect, useRef, useState } from "react";

import { Ornament } from "@/components/brand/Ornament";
import { ArabicText } from "@/components/ui/ArabicText";
import { Popover } from "@/components/ui/Popover";
import { api } from "@/lib/api/client";
import type { HifzCard, HifzGrade, TajwidSegment, Verse, Word } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";
import type { HideLevel } from "@/lib/hifz";
import type { TranslationMode } from "@/lib/reader/ReaderSettings";

import { AyahMarker } from "./AyahMarker";
import { GradeBar, MaskedWords } from "./Memorize";
import { useReaderAudio } from "./ReaderAudio";
import { VerseToolbar } from "./VerseToolbar";
import { WordTooltip } from "./WordTooltip";

// One verse: clickable Arabic words (RTL) on top, EN + ID translations below.
// When `tajwid` segments are supplied, the Arabic is rendered as colour-coded
// spans instead of per-word buttons (the two modes are mutually exclusive).
// Strip Arabic diacritics/tatweel so a deep-linked word matches the vowelled
// surface form in the verse.
export interface MemorizeProps {
  level: HideLevel;
  showMeaning: boolean;
  card?: HifzCard;
  signedIn: boolean;
  onGrade: (g: HifzGrade) => Promise<unknown>;
}

const stripAr = (s: string) =>
  s.replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "");

export function VerseRow({
  verse,
  tajwid,
  ruleColors,
  hidden = false,
  highlightWord,
  words: wordsProp,
  showGloss = false,
  translations = "both",
  memo,
}: {
  /** Memorize mode: staged word hiding + recall grading instead of the toolbar. */
  memo?: MemorizeProps;
  verse: Verse;
  /** Words preloaded for the whole surah (overrides lazy per-verse loading). */
  words?: Word[];
  /** Show a short English gloss under each word (study mode). */
  showGloss?: boolean;
  translations?: TranslationMode;
  tajwid?: TajwidSegment[];
  ruleColors?: Record<string, string>;
  hidden?: boolean;
  highlightWord?: string;
}) {
  const [words, setWords] = useState<Word[] | null>(wordsProp ?? verse.words ?? null);
  useEffect(() => {
    if (wordsProp) setWords(wordsProp);
  }, [wordsProp]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);

  const { currentId, playing } = useReaderAudio();
  const isPlaying = currentId === verse.id && playing;

  // Ḥifẓ: words revealed so far (by index), reset whenever the stage changes.
  const memoLevel = memo?.level;
  const [shownWords, setShownWords] = useState<Set<number>>(new Set());
  useEffect(() => setShownWords(new Set()), [memoLevel]);
  const masking = Boolean(memo && words && words.length > 0);

  // Whole-verse fallback self-test (words not loaded yet): blur until tapped.
  const [revealed, setRevealed] = useState(false);
  const blurWhole = hidden || (Boolean(memo) && (memoLevel ?? 0) > 0 && !masking);
  useEffect(() => {
    setRevealed(false); // re-hide whenever hide-mode is (re)enabled
  }, [blurWhole, memoLevel]);
  const concealed = blurWhole && !revealed;

  // Follow-along: scroll the verse into view when it starts playing.
  useEffect(() => {
    if (isPlaying) {
      articleRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [isPlaying]);

  // Reading progress: when this verse scrolls into view, record it as the
  // reader's position (no-op when signed out; debounced + furthest-kept server-side).
  const { recordRead } = useAuth();
  useEffect(() => {
    const el = articleRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          recordRead(verse.surah_number, verse.number);
        }
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [recordRead, verse.surah_number, verse.number]);

  // Deep-link highlight: load this verse's words so the targeted one can be
  // marked, and decide which word(s) match.
  useEffect(() => {
    if (highlightWord) ensureWords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightWord]);

  const hlNorm = highlightWord ? stripAr(highlightWord) : "";
  const isHl = (w: Word) =>
    !!hlNorm &&
    (stripAr(w.lemma || "") === hlNorm || stripAr(w.arabic).includes(hlNorm));

  const activeWord = words?.find((w) => w.id === activeId) ?? null;

  const showTranslations = !memo || memo.showMeaning;
  const en =
    showTranslations && (translations === "en" || translations === "both")
      ? verse.translations.find((t) => t.language === "en")
      : undefined;
  const id =
    showTranslations && (translations === "id" || translations === "both")
      ? verse.translations.find((t) => t.language === "id")
      : undefined;

  async function ensureWords() {
    if (words || loading) return;
    setLoading(true);
    try {
      const res = await api.getVerse(verse.id);
      setWords(res.data.words ?? []);
    } catch {
      setWords([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <article
      ref={articleRef}
      id={`${verse.surah_number}-${verse.number}`}
      aria-label={`Verse ${verse.verse_key}`}
      className={`group scroll-mt-24 rounded-lg border-b border-border px-3 py-6 transition-colors ${
        isPlaying ? "bg-waraq/10 shadow-[inset_3px_0_0_var(--color-gold)]" : ""
      }`}
      onKeyDown={
        memo
          ? (e) => {
              // 1–4 grade the ayah whose controls have focus.
              const t = e.target as HTMLElement;
              if (t.tagName === "INPUT" || t.tagName === "TEXTAREA") return;
              const btn = articleRef.current?.querySelector<HTMLButtonElement>(
                `[data-grade-key="${e.key}"]`,
              );
              if (btn) {
                e.preventDefault();
                btn.click();
              }
            }
          : undefined
      }
    >

      {verse.sajdah_number != null && (
        <div className="mb-1 flex">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-waraq/10 px-2.5 py-0.5 text-xs text-gold-ink"
            title="A verse of prostration (sajdat al-tilāwah)"
          >
            <Ornament name="marker-sajdah" className="h-4 w-4 text-gold" />
            Sajdah
          </span>
        </div>
      )}

      {/* Arabic — RTL. Colour-coded (tajwīd) spans, or clickable words.
          In ḥifẓ hide-mode it's blurred until tapped (recall self-test). */}
      <div className="relative">
      {concealed && (
        <button
          onClick={() => setRevealed(true)}
          className="absolute inset-0 z-10 flex items-center justify-center rounded text-sm text-accent"
          aria-label="Reveal verse"
        >
          Tap to reveal
        </button>
      )}
      {masking && memo && words ? (
        <MaskedWords
          words={words}
          verseNumber={verse.number}
          level={memo.level}
          revealed={shownWords}
          onReveal={(i) => setShownWords((prev) => new Set(prev).add(i))}
        />
      ) : (
      <div
        dir="rtl"
        className={`quran-verse flex flex-wrap items-center justify-start gap-x-[0.28em] text-right transition ${
          showGloss ? "gap-y-2" : ""
        } ${
          concealed ? "select-none blur-md" : ""
        }`}
        aria-hidden={concealed}
        onMouseEnter={tajwid || concealed ? undefined : ensureWords}
      >
        {tajwid ? (
          <ArabicText className="quran-verse leading-loose">
            {tajwid.map((s, i) => (
              <span
                key={i}
                style={s.rule ? { color: ruleColors?.[s.rule] } : undefined}
              >
                {s.text}
              </span>
            ))}
          </ArabicText>
        ) : words && words.length > 0 ? (
          words.map((w) => (
            <button
              key={w.id}
              ref={activeId === w.id ? anchorRef : undefined}
              onClick={(e) => {
                anchorRef.current = e.currentTarget;
                setActiveId(activeId === w.id ? null : w.id);
              }}
              aria-expanded={activeId === w.id}
              className={`rounded-md px-[0.06em] transition-colors hover:bg-waraq/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-expanded:bg-waraq/20 aria-expanded:shadow-[inset_0_-2px_0_var(--color-gold)] ${
                showGloss ? "inline-flex flex-col items-center" : ""
              } ${
                isHl(w) ? "bg-waraq/40 ring-1 ring-waraq" : ""
              }`}
            >
              <ArabicText className="quran-verse leading-loose">
                {w.arabic}
              </ArabicText>
              {showGloss && w.translation_en && (
                <span
                  dir="ltr"
                  className="-mt-2 block max-w-[9rem] pb-1 text-center font-sans text-xs leading-tight text-muted"
                >
                  {w.translation_en}
                </span>
              )}
            </button>
          ))
        ) : (
          <ArabicText className="quran-verse leading-loose">
            {verse.text_uthmani}
          </ArabicText>
        )}
        <AyahMarker n={verse.number} />
      </div>
      )}
      </div>

      <Popover
        open={activeWord !== null}
        onClose={() => setActiveId(null)}
        anchorRef={anchorRef}
        label="Word details"
        width={340}
      >
        {activeWord && (
          <WordTooltip
            word={activeWord}
            surahNumber={verse.surah_number}
            ayahNumber={verse.number}
            onClose={() => setActiveId(null)}
          />
        )}
      </Popover>

      {/* Translations — side by side. Translator attribution is shown once
          above the verse list, not repeated on every verse. */}
      <div
        className={`mt-3 grid grid-cols-1 gap-x-8 gap-y-2 ${
          en && id ? "md:grid-cols-2" : ""
        }`}
      >
        {en && (
          <p className="translation text-fg" lang="en">
            {en.text}
          </p>
        )}
        {id && (
          <p className="translation text-muted" lang="id">
            {id.text}
          </p>
        )}
      </div>

      {memo ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <GradeBar card={memo.card} signedIn={memo.signedIn} onGrade={memo.onGrade} />
          {masking && memo.level > 0 && (
            <button
              type="button"
              onClick={() => setShownWords(new Set(words!.map((_, i) => i)))}
              className="text-xs font-medium text-muted hover:text-fg"
            >
              Reveal all
            </button>
          )}
        </div>
      ) : (
        <VerseToolbar verse={verse} />
      )}
    </article>
  );
}

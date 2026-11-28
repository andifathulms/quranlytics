"use client";

import { useEffect, useRef, useState } from "react";

import { ArabicText } from "@/components/ui/ArabicText";
import { Popover } from "@/components/ui/Popover";
import { api } from "@/lib/api/client";
import type { TajwidSegment, Verse, Word } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

import { AyahMarker } from "./AyahMarker";
import { useReaderAudio } from "./ReaderAudio";
import { VerseToolbar } from "./VerseToolbar";
import { WordTooltip } from "./WordTooltip";

// One verse: clickable Arabic words (RTL) on top, EN + ID translations below.
// When `tajwid` segments are supplied, the Arabic is rendered as colour-coded
// spans instead of per-word buttons (the two modes are mutually exclusive).
// Strip Arabic diacritics/tatweel so a deep-linked word matches the vowelled
// surface form in the verse.
const stripAr = (s: string) =>
  s.replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "");

export function VerseRow({
  verse,
  tajwid,
  ruleColors,
  hidden = false,
  highlightWord,
}: {
  verse: Verse;
  tajwid?: TajwidSegment[];
  ruleColors?: Record<string, string>;
  hidden?: boolean;
  highlightWord?: string;
}) {
  const [words, setWords] = useState<Word[] | null>(verse.words ?? null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);

  const { currentId, playing } = useReaderAudio();
  const isPlaying = currentId === verse.id && playing;

  // Ḥifẓ self-test: hide the Arabic until the reader taps to check recall.
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    setRevealed(false); // re-hide whenever hide-mode is (re)enabled
  }, [hidden]);
  const concealed = hidden && !revealed;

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

  const en = verse.translations.find((t) => t.language === "en");
  const id = verse.translations.find((t) => t.language === "id");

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
    >

      {/* Arabic — RTL. Colour-coded (tajwīd) spans, or clickable words.
          In ḥifẓ hide-mode it's blurred until tapped (recall self-test). */}
      <div className="relative">
      {concealed && (
        <button
          onClick={() => setRevealed(true)}
          className="absolute inset-0 z-10 flex items-center justify-center rounded text-sm text-accent"
          aria-label="Reveal verse"
        >
          👁 Tap to reveal
        </button>
      )}
      <div
        dir="rtl"
        className={`quran-verse flex flex-wrap items-center justify-start gap-x-[0.28em] text-right transition ${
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
                isHl(w) ? "bg-waraq/40 ring-1 ring-waraq" : ""
              }`}
            >
              <ArabicText className="quran-verse leading-loose">
                {w.arabic}
              </ArabicText>
            </button>
          ))
        ) : (
          <ArabicText className="quran-verse leading-loose">
            {verse.text_uthmani}
          </ArabicText>
        )}
        <AyahMarker n={verse.number} />
      </div>
      </div>

      <Popover
        open={activeWord !== null}
        onClose={() => setActiveId(null)}
        anchorRef={anchorRef}
        label="Word details"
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
      <div className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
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

      <VerseToolbar verse={verse} />
    </article>
  );
}

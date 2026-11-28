"use client";

import Link from "next/link";
import { useEffect } from "react";

import { ArabicText } from "@/components/ui/ArabicText";
import { wordAudioUrl } from "@/lib/audio";
import { useLemmaLinks } from "@/lib/hooks/useLemmaLinks";
import { describeSegment } from "@/lib/morphology";
import type { Word } from "@/lib/api/types";
import { Icon } from "@/components/ui/Icon";

const linkBtn =
  "inline-flex min-h-[34px] items-center justify-center rounded-lg px-3 py-1.5 text-center text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

// Root letters as separate tiles (e.g. ص م د), read right to left.
function RootTiles({ root }: { root: string }) {
  const letters = Array.from(root.replace(/\s+/g, ""));
  return (
    <span dir="rtl" lang="ar" className="inline-flex gap-1">
      {letters.map((l, i) => (
        <span
          key={i}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-gold font-arabic text-base leading-none text-gold-ink"
        >
          {l}
        </span>
      ))}
    </span>
  );
}

// Word detail shown when a reader taps a word: sound, meaning, root and
// grammar, then jumps into the analyzers. Rendered inside a Popover (bottom
// sheet on phones), so it owns no positioning of its own.
export function WordTooltip({
  word,
  surahNumber,
  ayahNumber,
  onClose,
}: {
  word: Word;
  surahNumber: number;
  ayahNumber: number;
  onClose: () => void;
}) {
  function playWord() {
    new Audio(wordAudioUrl(surahNumber, ayahNumber, word.position)).play().catch(
      () => {},
    );
  }

  // Auto-play the word's recitation when the tooltip opens (the tap is the
  // user gesture browsers require). Re-fires for each newly tapped word.
  useEffect(() => {
    playWord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.id]);
  // If this word is a divine name or a prophet, offer a jump to its explorer.
  const links = useLemmaLinks();
  const lemma = word.lemma || "";
  const nameLink = links?.names[lemma];
  const prophetLink = links?.prophets[lemma];

  return (
    <div className="space-y-3 text-left">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {word.transliteration && (
            <div className="font-reading text-base font-semibold text-fg">
              {word.transliteration}
            </div>
          )}
          {word.translation_en && (
            <div className="text-sm text-muted">{word.translation_en}</div>
          )}
        </div>
        <div className="flex items-start gap-1">
          <ArabicText className="text-4xl leading-[1.6] text-fg">{word.arabic}</ArabicText>
          <button
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center rounded-full text-lg text-muted hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 text-sm">
        {word.root && (
          <>
            <dt className="text-xs text-muted">Root</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <RootTiles root={word.root.root_arabic} />
              {word.root.root_transliteration && (
                <span className="text-xs text-muted">{word.root.root_transliteration}</span>
              )}
              {word.root.meaning_en && (
                <span className="text-xs text-muted">· {word.root.meaning_en}</span>
              )}
            </dd>
          </>
        )}
        {word.lemma && (
          <>
            <dt className="text-xs text-muted">Lemma</dt>
            <dd>
              <ArabicText variant="ui" className="text-lg">{word.lemma}</ArabicText>
            </dd>
          </>
        )}
        <dt className="text-xs text-muted">Position</dt>
        <dd className="text-xs tabular-nums text-muted">
          {surahNumber}:{ayahNumber}, word {word.position}
        </dd>
      </dl>

      {/* Segment breakdown: prefixes / stem / suffixes with their grammar,
          from the corpus segment layer. Only shown once loaded. */}
      {word.segments && word.segments.length > 0 ? (
        <div className="border-t border-border pt-2">
          <div className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-muted">
            Grammar
          </div>
          <ul className="space-y-1">
            {word.segments.map((seg) => (
              <li key={seg.position} className="flex items-baseline gap-2 text-xs">
                <ArabicText className="text-base text-fg">{seg.arabic}</ArabicText>
                <span className="text-muted">{describeSegment(seg)}</span>
                <span className="ml-auto text-[10px] uppercase tracking-wide text-muted/70">
                  {seg.segment_type}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        word.morphology_tag && (
          <p className="border-t border-border pt-2 text-xs text-muted">
            {word.morphology_tag}
          </p>
        )
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={playWord}
          className={`${linkBtn} border border-border text-fg hover:bg-surface-2`}
          title="Play this word"
        >
          Play word
        </button>
        {word.root && (
          <Link
            href={`/analyze/root?root=${encodeURIComponent(word.root.root_arabic)}`}
            className={`${linkBtn} bg-accent text-bg hover:opacity-90`}
          >
            Explore root
          </Link>
        )}
        {word.lemma && (
          <Link
            href={`/analyze/word?word=${encodeURIComponent(word.lemma)}`}
            className={`${linkBtn} border border-accent/60 text-accent hover:bg-surface-2`}
          >
            Word frequency
          </Link>
        )}
      </div>
      {(nameLink || prophetLink) && (
        <div className="flex flex-col gap-1.5">
          {nameLink && (
            <Link
              href={`/explore/names?name=${encodeURIComponent(nameLink.id)}`}
              className={`${linkBtn} border border-gold text-gold-ink hover:bg-surface-2`}
            >
              One of the 99 Names: {nameLink.label}
            </Link>
          )}
          {prophetLink && (
            <Link
              href={`/explore/prophets?prophet=${encodeURIComponent(prophetLink.id)}`}
              className={`${linkBtn} border border-gold text-gold-ink hover:bg-surface-2`}
            >
              Prophet {prophetLink.label}: all verses
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

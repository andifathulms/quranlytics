"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { GradeBar, MaskedWords } from "@/components/reader/Memorize";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { auth } from "@/lib/api/auth";
import type { HifzCard, HifzDueCard, HifzGrade } from "@/lib/api/types";
import { reciterById, verseAudioUrl } from "@/lib/audio";
import { useAuth } from "@/lib/auth/AuthContext";
import { formatDays, HIDE_LEVELS, type HideLevel, startingLevel } from "@/lib/hifz";
import { useToast } from "@/lib/toast/ToastContext";

const SESSION_SIZE = 20;
const RECITER_KEY = "quranlytics:reciter";

function dueLabel(iso: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${iso}T00:00:00`);
  const days = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return `overdue by ${-days} day${days === -1 ? "" : "s"}`;
  if (days === 0) return "due today";
  return `due ${formatDays(days)}`;
}

// A focused review session: one due ayah at a time, hidden to the stage its
// last grade suggests, tap words to check, then grade to schedule it again.
export default function ReviewPage() {
  const { user, ready, token } = useAuth();
  const { toast } = useToast();
  const [queue, setQueue] = useState<HifzDueCard[] | null>(null);
  const [all, setAll] = useState<HifzCard[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<HifzGrade[]>([]);
  const [level, setLevel] = useState<HideLevel>(3);
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [showMeaning, setShowMeaning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const [due, list] = await Promise.all([
        auth.hifzDue(token, SESSION_SIZE),
        auth.hifzList(token),
      ]);
      setQueue(due.data);
      setAll(list.data);
      setIndex(0);
      setResults([]);
    } catch {
      setError("Couldn't load your review queue. Check your connection and try again.");
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = queue?.[index];

  // Each new card starts at the stage its last grade suggests, words hidden.
  useEffect(() => {
    if (!current) return;
    setLevel(startingLevel(current));
    setShown(new Set());
    setShowMeaning(false);
  }, [current]);

  function play() {
    if (!current) return;
    let folder = reciterById(null).folder;
    try {
      folder = reciterById(window.localStorage.getItem(RECITER_KEY)).folder;
    } catch {
      // storage unavailable — default reciter
    }
    audioRef.current?.pause();
    const a = new Audio(verseAudioUrl(current.surah_number, current.verse_number, folder));
    audioRef.current = a;
    a.play().catch(() => {});
  }

  async function grade(g: HifzGrade) {
    if (!token || !current) return;
    try {
      const res = await auth.hifzReview(token, current.verse_id, g);
      setAll((prev) => prev.map((c) => (c.verse_id === res.data.verse_id ? res.data : c)));
      setResults((r) => [...r, g]);
      audioRef.current?.pause();
      setIndex((i) => i + 1);
    } catch {
      toast("Couldn't save that review. Try again.", "error");
    }
  }

  // Keys 1–4 grade the current ayah.
  useEffect(() => {
    if (!current) return;
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
      const btn = document.querySelector<HTMLButtonElement>(
        `[data-review-card] [data-grade-key="${e.key}"]`,
      );
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [current]);

  async function remove(verseId: number) {
    if (!token) return;
    try {
      await auth.hifzRemove(token, verseId);
      setAll((prev) => prev.filter((c) => c.verse_id !== verseId));
    } catch {
      toast("Couldn't remove that ayah. Try again.", "error");
    }
  }

  const upcoming = useMemo(
    () => [...all].sort((a, b) => a.due_date.localeCompare(b.due_date)),
    [all],
  );

  if (!ready) return <Spinner />;

  if (!user) {
    return (
      <div className="space-y-6">
        <Header />
        <EmptyState
          icon={<Icon name="review" className="h-8 w-8" />}
          title="Sign in to keep a review schedule"
          description="Memorize mode works for everyone. Signing in saves how well you knew each ayah, so the ones you're forgetting come back at the right time."
          action={
            <Link
              href="/account"
              className="inline-flex min-h-[40px] items-center rounded-full bg-fg px-5 text-sm font-medium text-bg"
            >
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  const finished = queue !== null && index >= queue.length;
  const tally = (g: HifzGrade) => results.filter((r) => r === g).length;

  return (
    <div className="space-y-8">
      <Header />

      {error && (
        <p className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}{" "}
          <button onClick={() => void load()} className="font-medium underline">
            Retry
          </button>
        </p>
      )}

      {queue === null && !error && <Spinner />}

      {queue !== null && queue.length === 0 && (
        <EmptyState
          icon={<Icon name="check" className="h-8 w-8" />}
          title="Nothing due today"
          description={
            all.length > 0 ? (
              <>Your next review is {dueLabel(upcoming[0].due_date).replace("due ", "")}.</>
            ) : (
              <>
                Open any surah, switch the reader to <b>Memorize</b>, and grade an ayah.
                It will appear here when it&apos;s time to revise it.
              </>
            )
          }
          action={
            <Link href="/" className="text-sm font-medium text-accent hover:underline">
              Back to reading
            </Link>
          }
        />
      )}

      {current && (
        <section
          data-review-card
          aria-label={`Reviewing ${current.verse_key}`}
          className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                {index + 1} of {queue!.length}
              </div>
              <Link
                href={`/${current.surah_number}#${current.surah_number}-${current.verse_number}`}
                className="font-display text-xl font-semibold hover:text-accent"
              >
                Ayah {current.verse_key}
              </Link>
              <div className="text-xs text-muted">{dueLabel(current.due_date)}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div role="group" aria-label="How much to hide" className="inline-flex rounded-full bg-surface-2 p-0.5">
                {HIDE_LEVELS.map((h) => (
                  <button
                    key={h.level}
                    type="button"
                    aria-pressed={level === h.level}
                    onClick={() => {
                      setLevel(h.level);
                      setShown(new Set());
                    }}
                    className={`min-h-[32px] rounded-full px-3 text-xs font-medium ${
                      level === h.level ? "bg-fg text-bg" : "text-muted hover:text-fg"
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={play}
                className="inline-flex min-h-[34px] items-center rounded-full border border-border px-3 text-sm font-medium hover:border-accent/60"
              >
                Listen
              </button>
            </div>
          </div>

          <div className="h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gold transition-[width]"
              style={{ width: `${(index / queue!.length) * 100}%` }}
            />
          </div>

          {current.verse.words && current.verse.words.length > 0 ? (
            <MaskedWords
              words={current.verse.words}
              verseNumber={current.verse_number}
              level={level}
              revealed={shown}
              onReveal={(i) => setShown((prev) => new Set(prev).add(i))}
            />
          ) : (
            <p className="text-sm text-muted">
              Word data isn&apos;t available for this ayah yet;{" "}
              <Link
                href={`/${current.surah_number}#${current.surah_number}-${current.verse_number}`}
                className="text-accent hover:underline"
              >
                open it in the reader
              </Link>
              .
            </p>
          )}

          <div className="flex flex-wrap gap-3 text-sm">
            <button
              type="button"
              onClick={() =>
                setShown(new Set((current.verse.words ?? []).map((_, i) => i)))
              }
              className="font-medium text-muted hover:text-fg"
            >
              Reveal all
            </button>
            <button
              type="button"
              aria-pressed={showMeaning}
              onClick={() => setShowMeaning((s) => !s)}
              className="font-medium text-muted hover:text-fg"
            >
              {showMeaning ? "Hide meaning" : "Show meaning"}
            </button>
          </div>

          {showMeaning && (
            <div className="space-y-1.5">
              {current.verse.translations.map((t) => (
                <p
                  key={t.language}
                  lang={t.language}
                  className={`translation ${t.language === "id" ? "text-muted" : "text-fg"}`}
                >
                  {t.text}
                </p>
              ))}
            </div>
          )}

          <div className="border-t border-border pt-4">
            <GradeBar key={current.verse_id} card={current} signedIn onGrade={grade} />
          </div>
        </section>
      )}

      {finished && queue!.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border bg-surface p-6 text-center">
          <h2 className="font-display text-2xl font-semibold">Session complete</h2>
          <p className="text-muted">
            {results.length} ayah{results.length === 1 ? "" : "s"} reviewed ·{" "}
            {tally("easy") + tally("good")} known well · {tally("hard")} hard ·{" "}
            {tally("again")} to revisit tomorrow
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => void load()}
              className="inline-flex min-h-[40px] items-center rounded-full bg-fg px-5 text-sm font-medium text-bg"
            >
              Check for more
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center rounded-full border border-border px-5 text-sm font-medium"
            >
              Back to reading
            </Link>
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section aria-labelledby="memorizing" className="space-y-3">
          <h2 id="memorizing" className="font-display text-xl font-semibold">
            Memorizing <span className="text-base font-normal text-muted">({upcoming.length})</span>
          </h2>
          <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
            {upcoming.map((c) => (
              <li key={c.verse_id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <Link
                  href={`/${c.surah_number}#${c.surah_number}-${c.verse_number}`}
                  className="w-16 font-medium tabular-nums text-gold-ink hover:underline"
                >
                  {c.verse_key}
                </Link>
                <span className="flex-1 text-muted">
                  {dueLabel(c.due_date)}
                  {c.last_grade && ` · last: ${c.last_grade}`}
                  {c.lapses > 0 && ` · forgotten ${c.lapses}×`}
                </span>
                <button
                  type="button"
                  onClick={() => void remove(c.verse_id)}
                  className="text-xs text-muted hover:text-danger"
                  aria-label={`Stop reviewing ${c.verse_key}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="space-y-1">
      <h1 className="font-display text-3xl font-semibold">Review</h1>
      <p className="max-w-2xl text-muted">
        Ayahs you&apos;re memorizing come back when they&apos;re due: soon if you
        struggled, later as you remember them well.
      </p>
    </header>
  );
}

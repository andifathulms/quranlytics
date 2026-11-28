"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { KhatamPattern } from "@/components/brand/Pattern";
import { ArabicText } from "@/components/ui/ArabicText";
import type { Surah } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";
import { useHifz } from "@/lib/hooks/useHifz";
import { Icon } from "@/components/ui/Icon";

// Surahs many people return to. A curated list of reading habits, not an
// analytics claim. Al-Kahf is surfaced first on Fridays.
const QUICK_PICKS = [1, 36, 18, 67, 55, 56];
const KAHF = 18;

function GoalRing({ value, goal }: { value: number; goal: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden="true">
      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--color-surface-2)" strokeWidth="5" />
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke={pct >= 1 ? "var(--color-positive)" : "var(--color-gold)"}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 22 22)"
      />
    </svg>
  );
}

function Stat({
  children,
  label,
  extra,
}: {
  children: React.ReactNode;
  label: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
      {extra}
      <div className="min-w-0">
        <div className="font-display text-xl font-semibold tabular-nums">{children}</div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}

// The top of the home page: a personal starting point. Signed-in readers see
// where they stopped and today's goal; everyone gets one-tap quick picks.
export function HomeStart({ surahs }: { surahs: Surah[] }) {
  const { user, ready, progress } = useAuth();
  const hifz = useHifz(Boolean(user));
  const due = hifz.meta?.due_count ?? 0;
  const memorizing = hifz.meta?.total ?? 0;
  const [isFriday, setIsFriday] = useState(false);
  useEffect(() => setIsFriday(new Date().getDay() === 5), []);

  const byNumber = new Map(surahs.map((s) => [s.number, s]));
  const last = progress?.last_surah ? byNumber.get(progress.last_surah) : undefined;
  const lastPct =
    last && progress?.last_verse
      ? Math.min(100, Math.round((progress.last_verse / last.verse_count) * 100))
      : 0;

  const picks = (isFriday ? [KAHF, ...QUICK_PICKS.filter((n) => n !== KAHF)] : QUICK_PICKS)
    .map((n) => byNumber.get(n))
    .filter((s): s is Surah => Boolean(s));

  return (
    <section className="space-y-4" aria-label="Start reading">
      {last && progress?.last_verse ? (
        <Link
          href={`/${last.number}#${last.number}-${progress.last_verse}`}
          className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 overflow-hidden rounded-2xl bg-lapis px-5 py-5 text-parchment transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:px-6"
        >
          <KhatamPattern id="ql-khatam-continue" className="text-waraq opacity-[0.09]" />
          <div className="relative min-w-0">
            <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-parchment/60">
              Continue reading
            </div>
            <div className="mt-0.5 font-display text-xl font-medium sm:text-2xl">
              {last.name_transliteration} · ayah {progress.last_verse}
            </div>
            <div className="text-sm text-parchment/70">
              {last.name_en} · {last.verse_count} ayahs
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-parchment/15">
              <div className="h-full rounded-full bg-waraq" style={{ width: `${lastPct}%` }} />
            </div>
          </div>
          <ArabicText variant="ui" className="relative text-3xl text-waraq sm:text-4xl">
            {last.name_arabic}
          </ArabicText>
        </Link>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-5 py-6 sm:px-7">
          <KhatamPattern
            id="ql-khatam-welcome"
            className="text-fg opacity-[0.05] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
          />
          <div className="relative">
          <ArabicText className="block text-2xl leading-loose text-gold-ink">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </ArabicText>
          <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
            Read, understand, and memorize the Quran.
          </h1>
          <p className="mt-2 max-w-2xl text-muted">
            Arabic with English and Indonesian translations, word-by-word meaning,
            recitation, and a memorization mode with review. When you want to go
            deeper, the analysis tools are one tap away.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href="/1"
              className="inline-flex min-h-[40px] items-center rounded-full bg-fg px-5 text-sm font-medium text-bg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              Start with Al-Fātiḥah
            </Link>
            {ready && !user && (
              <Link
                href="/account"
                className="inline-flex min-h-[40px] items-center rounded-full border border-border px-5 text-sm font-medium text-fg hover:border-accent/60"
              >
                Sign in to save your place
              </Link>
            )}
            <span className="text-sm text-muted">
              Press{" "}
              <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 text-xs">/</kbd>{" "}
              to search a verse, word, or 2:255
            </span>
          </div>
          </div>
        </div>
      )}

      {progress && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat
            label={progress.goal_met ? "Today's goal reached" : "ayahs read today"}
            extra={<GoalRing value={progress.today_ayahs} goal={progress.daily_goal} />}
          >
            {progress.today_ayahs} / {progress.daily_goal}
          </Stat>
          <Link
            href="/review"
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="min-w-0">
              <span className="block font-display text-xl font-semibold tabular-nums">
                {memorizing === 0 ? "Memorize" : due}
              </span>
              <span className="block text-xs text-muted">
                {memorizing === 0
                  ? "Switch any surah to Memorize to start"
                  : due === 0
                    ? `Nothing due · ${memorizing} memorizing`
                    : `ayah${due === 1 ? "" : "s"} due for review`}
              </span>
            </span>
            {due > 0 && (
              <span className="shrink-0 rounded-full bg-fg px-3 py-1.5 text-xs font-medium text-bg">
                Start review
              </span>
            )}
          </Link>
          <Stat
            label={`reading streak · best ${progress.longest_streak}`}
            extra={<Icon name="streak" className="h-7 w-7 text-gold-ink" />}
          >
            {progress.streak_count} {progress.streak_count === 1 ? "day" : "days"}
          </Stat>
        </div>
      )}

      {picks.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Quick picks
          </span>
          {picks.map((s) => (
            <Link
              key={s.number}
              href={`/${s.number}`}
              className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-border bg-surface px-3 text-sm text-fg transition-colors hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {s.name_transliteration}
              {isFriday && s.number === KAHF && (
                <span className="text-xs text-gold-ink">Friday</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

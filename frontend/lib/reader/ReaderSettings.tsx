"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

// Reader display + playback preferences, persisted together as one JSON blob and
// shared across every reader surface (surah, juzʾ, page). Kept separate from the
// app theme (ThemeContext) because these are reading-specific.
const KEY = "quranlytics:reader";
// Pre-consolidation key for the tajwīd toggle; migrated on first load.
const LEGACY_TAJWID_KEY = "quranlytics:tajwid";

export const SCALE_MIN = 0.8;
export const SCALE_MAX = 1.8;
const SCALE_STEP = 0.1;

export const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

// Which translation(s) to show in reading mode. "off" keeps the clean mushaf.
export type TranslationMode = "off" | "en" | "id" | "both";

interface ReaderSettingsApi {
  arabicScale: number; // multiplier on the base Arabic font size
  incScale: () => void;
  decScale: () => void;
  translations: TranslationMode; // which translations to show in reading mode
  setTranslations: (m: TranslationMode) => void;
  playbackRate: number; // recitation speed
  setPlaybackRate: (n: number) => void;
  studyTranslations: TranslationMode; // which translations to show verse by verse
  setStudyTranslations: (m: TranslationMode) => void;
  tajwid: boolean; // colour-code tajwīd rules (surah reader)
  setTajwid: (on: boolean) => void;
  wordByWord: boolean; // gloss under each word in study mode
  setWordByWord: (on: boolean) => void;
}

interface Persisted {
  arabicScale?: number;
  translations?: TranslationMode;
  showTranslation?: boolean; // legacy boolean — migrated to translations
  playbackRate?: number;
  studyTranslations?: TranslationMode;
  tajwid?: boolean;
  wordByWord?: boolean;
}

const clampScale = (n: number) =>
  Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(n * 10) / 10));

const Ctx = createContext<ReaderSettingsApi | null>(null);

export function ReaderSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [arabicScale, setArabicScale] = useState(1);
  const [translations, setTranslationsState] = useState<TranslationMode>("off");
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [studyTranslations, setStudyTranslationsState] =
    useState<TranslationMode>("both");
  const [tajwid, setTajwidState] = useState(false);
  const [wordByWord, setWordByWordState] = useState(false);
  const [restored, setRestored] = useState(false);

  // Restore persisted preferences on mount.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.localStorage.getItem(LEGACY_TAJWID_KEY) === "1") setTajwidState(true);
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      const p = JSON.parse(raw) as Persisted;
      if (typeof p.arabicScale === "number") setArabicScale(clampScale(p.arabicScale));
      if (p.translations) setTranslationsState(p.translations);
      else if (typeof p.showTranslation === "boolean")
        setTranslationsState(p.showTranslation ? "both" : "off"); // migrate legacy
      if (typeof p.playbackRate === "number") setPlaybackRateState(p.playbackRate);
      if (p.studyTranslations) setStudyTranslationsState(p.studyTranslations);
      if (typeof p.tajwid === "boolean") setTajwidState(p.tajwid);
      if (typeof p.wordByWord === "boolean") setWordByWordState(p.wordByWord);
    } catch {
      // ignore malformed storage
    } finally {
      setRestored(true);
    }
  }, []);

  // Persist whenever anything changes.
  useEffect(() => {
    // Don't overwrite stored preferences with defaults before they're restored.
    if (typeof window === "undefined" || !restored) return;
    const payload: Persisted = {
      arabicScale,
      translations,
      playbackRate,
      studyTranslations,
      tajwid,
      wordByWord,
    };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(payload));
      window.localStorage.removeItem(LEGACY_TAJWID_KEY);
    } catch {
      // storage unavailable (private mode) — preferences last for the session
    }
  }, [restored, arabicScale, translations, playbackRate, studyTranslations, tajwid, wordByWord]);

  // Expose the Arabic scale as a CSS variable so `.quran-verse` text resizes
  // everywhere without threading the value through every component.
  useEffect(() => {
    document.documentElement.style.setProperty("--quran-scale", String(arabicScale));
  }, [arabicScale]);

  const incScale = useCallback(
    () => setArabicScale((s) => clampScale(s + SCALE_STEP)),
    [],
  );
  const decScale = useCallback(
    () => setArabicScale((s) => clampScale(s - SCALE_STEP)),
    [],
  );
  const setTranslations = useCallback(
    (m: TranslationMode) => setTranslationsState(m),
    [],
  );
  const setPlaybackRate = useCallback((n: number) => setPlaybackRateState(n), []);
  const setStudyTranslations = useCallback(
    (m: TranslationMode) => setStudyTranslationsState(m),
    [],
  );
  const setTajwid = useCallback((on: boolean) => setTajwidState(on), []);
  const setWordByWord = useCallback((on: boolean) => setWordByWordState(on), []);

  const api = useMemo<ReaderSettingsApi>(
    () => ({
      arabicScale,
      incScale,
      decScale,
      translations,
      setTranslations,
      playbackRate,
      setPlaybackRate,
      studyTranslations,
      setStudyTranslations,
      tajwid,
      setTajwid,
      wordByWord,
      setWordByWord,
    }),
    [
      studyTranslations,
      setStudyTranslations,
      tajwid,
      setTajwid,
      wordByWord,
      setWordByWord,
      arabicScale,
      incScale,
      decScale,
      translations,
      setTranslations,
      playbackRate,
      setPlaybackRate,
    ],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useReaderSettings(): ReaderSettingsApi {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error("useReaderSettings must be used within ReaderSettingsProvider");
  return ctx;
}

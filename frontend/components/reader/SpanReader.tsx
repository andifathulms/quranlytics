"use client";

import { useFullscreen } from "@/lib/hooks/useFullscreen";
import { usePersistentToggle } from "@/lib/hooks/usePersistentToggle";
import { useReaderSettings } from "@/lib/reader/ReaderSettings";
import type { Verse } from "@/lib/api/types";

import { ReaderAudioProvider } from "./ReaderAudio";
import { ReaderBar, type ReaderMode } from "./ReaderBar";
import { READING_MODE_KEY, ReadingFlow } from "./ReadingFlow";
import { VerseRow } from "./VerseRow";

// A reader for an arbitrary span of verses (a juzʾ or a mushaf page), which may
// cross surah boundaries — so it's lighter than the surah page: continuous
// recitation + word tooltips + progress recording, but no surah-scoped tajwīd.
export function SpanReader({
  verses,
  label = "span",
}: {
  verses: Verse[];
  label?: string;
}) {
  const [reading, , setReading] = usePersistentToggle(READING_MODE_KEY);
  const fs = useFullscreen();
  const { studyTranslations } = useReaderSettings();
  const mode: ReaderMode = reading ? "read" : "study";

  return (
    <ReaderAudioProvider verses={verses}>
      <div ref={fs.ref} className="reader-immersive">
        <ReaderBar
          mode={mode}
          modes={["read", "study"]}
          onModeChange={(m) => setReading(m === "read")}
          fullscreen={fs}
          playLabel={label}
        />
        {reading ? (
          <ReadingFlow verses={verses} />
        ) : (
          <section aria-label="Verses">
            {verses.map((v) => (
              <VerseRow key={v.id} verse={v} translations={studyTranslations} />
            ))}
          </section>
        )}
      </div>
    </ReaderAudioProvider>
  );
}

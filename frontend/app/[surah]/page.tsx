import Link from "next/link";
import { notFound } from "next/navigation";

import { ReaderVerses } from "@/components/reader/ReaderVerses";
import { SurahCartouche } from "@/components/reader/SurahOrnament";
import { ArabicText } from "@/components/ui/ArabicText";
import { api } from "@/lib/api/client";
import type { Surah, Verse } from "@/lib/api/types";

export const revalidate = 3600;

// Standard Bismillah opening. Rendered as a surah header EXCEPT:
//  - Surah 1 (Al-Fatihah): verse 1:1 IS the Bismillah — never double-render.
//  - Surah 9 (At-Tawbah): has no Bismillah.
const BISMILLAH = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

// 1 → "1st", 22 → "22nd" — for the order-of-revelation note.
function ordinal(n: number): string {
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}

async function getData(
  number: number,
): Promise<{ surah: Surah; verses: Verse[] } | null> {
  try {
    const [surahRes, versesRes] = await Promise.all([
      api.getSurah(number),
      api.getSurahVerses(number),
    ]);
    return { surah: surahRes.data, verses: versesRes.data };
  } catch {
    return null;
  }
}

export default async function SurahPage({
  params,
}: {
  params: { surah: string };
}) {
  const number = Number(params.surah);
  if (!Number.isInteger(number) || number < 1 || number > 114) notFound();

  const data = await getData(number);
  if (!data) notFound();
  const { surah, verses } = data;

  const showBismillah = number !== 1 && number !== 9;

  return (
    <div>
      <nav className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:text-accent">
          ← All surahs
        </Link>
      </nav>

      <header className="mb-4 flex flex-col items-center gap-1.5 pt-2 text-center">
        <SurahCartouche>
          <ArabicText variant="ui" className="text-3xl leading-none text-gold-ink sm:text-4xl">
            {surah.name_arabic}
          </ArabicText>
        </SurahCartouche>
        <h1 className="font-display text-2xl font-semibold">
          {surah.number}. {surah.name_transliteration}
        </h1>
        <p className="text-sm text-muted">
          {surah.name_en} · {surah.revelation_type} · {surah.verse_count} ayahs
          {surah.revelation_order ? ` · revealed ${ordinal(surah.revelation_order)}` : ""}
        </p>
      </header>

      {showBismillah && (
        <div className="mb-4 text-center">
          <ArabicText className="quran-verse leading-loose text-fg">
            {BISMILLAH}
          </ArabicText>
        </div>
      )}

      <ReaderVerses
        surahId={number}
        verses={verses}
        title={
          <span className="font-display text-base font-semibold">
            {surah.name_transliteration}
          </span>
        }
      />
    </div>
  );
}

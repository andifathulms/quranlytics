import Link from "next/link";
import { notFound } from "next/navigation";

import { SpanReader } from "@/components/reader/SpanReader";
import { SurahOrnament } from "@/components/reader/SurahOrnament";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api/client";
import type { Verse } from "@/lib/api/types";
import { Icon } from "@/components/ui/Icon";

export const revalidate = 3600;

export function generateMetadata({ params }: { params: { n: string } }) {
  return { title: `Juzʾ ${params.n} · Quranlytics` };
}

async function getVerses(n: number): Promise<Verse[]> {
  try {
    return (await api.getJuzVerses(n)).data;
  } catch {
    return [];
  }
}

export default async function JuzPage({ params }: { params: { n: string } }) {
  const n = Number(params.n);
  if (!Number.isInteger(n) || n < 1 || n > 30) notFound();

  const verses = await getVerses(n);
  const first = verses[0];
  const last = verses[verses.length - 1];

  return (
    <div>
      <nav className="mb-4 text-sm text-muted">
        <Link href="/juz" className="hover:text-accent">
          ← All ajzāʾ
        </Link>
      </nav>
      <header className="mb-4 flex flex-col items-center gap-1.5 pt-2 text-center">
        <SurahOrnament />
        <h1 className="font-display text-3xl font-semibold">Juzʾ {n}</h1>
        {first && last && (
          <p className="text-sm text-muted">
            {first.verse_key} — {last.verse_key} · {verses.length} verses
          </p>
        )}
      </header>

      {verses.length === 0 ? (
        <EmptyState
          icon={<Icon name="read" className="h-8 w-8" />}
          title="No verses available"
          description="Run the ingestion commands on the backend, then reload."
        />
      ) : (
        <SpanReader verses={verses} label="juzʾ" />
      )}
    </div>
  );
}

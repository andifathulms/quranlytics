import Link from "next/link";

import { HomeStart } from "@/components/reader/HomeStart";
import { SurahBrowser } from "@/components/reader/SurahBrowser";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api/client";
import type { Surah } from "@/lib/api/types";
import { Icon } from "@/components/ui/Icon";

export const revalidate = 3600;

// Researcher entry points. Teasers describe the capability — never assert a
// count, in keeping with the project's "present data, let users conclude" rule.
const TOOLS: { href: string; title: string; teaser: string }[] = [
  {
    href: "/analyze/word",
    title: "Word Frequency",
    teaser: "Count any word and map it across all 114 surahs",
  },
  {
    href: "/analyze/root",
    title: "Root Explorer",
    teaser: "Trace a trilateral root through its derived forms",
  },
  {
    href: "/analyze/cooccurrence",
    title: "Co-occurrence",
    teaser: "Find verses where two words appear together",
  },
  {
    href: "/analyze/stats",
    title: "Statistics",
    teaser: "Compare word, letter, and unique-form counts",
  },
];

async function getSurahs(): Promise<Surah[]> {
  try {
    const res = await api.listSurahs();
    return res.data;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const surahs = await getSurahs();

  return (
    <div className="space-y-10">
      <HomeStart surahs={surahs} />

      {/* Reader lane — the surah index with quick filter. */}
      {surahs.length === 0 ? (
        <EmptyState
          icon={<Icon name="read" className="h-8 w-8" />}
          title="No surahs loaded yet"
          description={
            <>
              Run the ingestion commands on the backend to populate the text:{" "}
              <code className="font-mono">python manage.py ingest_surahs</code>
            </>
          }
        />
      ) : (
        <SurahBrowser surahs={surahs} />
      )}

      {/* Researcher lane — the analytical layer, one row of entry points. */}
      <section className="space-y-3" aria-labelledby="go-deeper">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="go-deeper" className="font-display text-xl font-semibold">
            Go deeper
          </h2>
          <Link href="/analyze" className="text-sm text-accent hover:underline">
            All analysis tools
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((t) => (
            <li key={t.href} className="bg-surface">
              <Link
                href={t.href}
                className="block h-full p-4 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
              >
                <span className="block font-medium text-fg">{t.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{t.teaser}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

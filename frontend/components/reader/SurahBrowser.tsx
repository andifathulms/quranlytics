"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ArabicText } from "@/components/ui/ArabicText";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import type { Surah } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";
import { sortSurahs, type SurahOrder } from "@/lib/surahOrder";

import { OrderToggle } from "./OrderToggle";
import { Icon } from "@/components/ui/Icon";

// Surah index with a quick filter by number, transliteration, or English name.
export function SurahBrowser({ surahs }: { surahs: Surah[] }) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<SurahOrder>("mushaf");
  const { progress } = useAuth();
  const furthestOf = (n: number) => progress?.progress?.[String(n)] ?? 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = !q
      ? surahs
      : surahs.filter(
          (s) =>
            String(s.number) === q ||
            s.name_transliteration.toLowerCase().includes(q) ||
            s.name_en.toLowerCase().includes(q) ||
            s.name_arabic.includes(query.trim()),
        );
    return sortSurahs(matches, order);
  }, [surahs, query, order]);

  return (
    <section className="space-y-4" aria-labelledby="surah-index">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="surah-index" className="font-display text-2xl font-semibold">
          Surahs
        </h2>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <OrderToggle value={order} onChange={setOrder} />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or number"
            aria-label="Filter surahs"
            className="w-full sm:w-64"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Icon name="search" className="h-8 w-8" />}
          title="No surahs match"
          description={`Nothing matches “${query}”. Try a number (1–114) or a name.`}
        />
      ) : (
        <ul className="grid grid-cols-1 border-t border-border md:grid-cols-2 md:gap-x-8">
          {filtered.map((s) => {
            const furthest = furthestOf(s.number);
            const completed = furthest >= s.verse_count;
            const pct = furthest
              ? Math.min(100, Math.round((furthest / s.verse_count) * 100))
              : 0;
            return (
              <li key={s.number} className="border-b border-border">
                <Link
                  href={`/${s.number}`}
                  className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-3 rounded-md px-1 py-2.5 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="text-center text-sm font-medium tabular-nums text-gold-ink">
                    {s.number}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-medium">{s.name_transliteration}</span>
                      {completed && (
                        <span className="text-xs text-positive-ink" title="Completed">
                          <Icon name="check" className="inline h-3.5 w-3.5" />
                          <span className="sr-only"> completed</span>
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {s.name_en} · {s.verse_count} ayahs · {s.revelation_type}
                      {order === "revelation" && (
                        <span className="text-gold-ink" title="Order of revelation">
                          {" "}· #{s.revelation_order} revealed
                        </span>
                      )}
                    </span>
                  </span>
                  <ArabicText variant="ui" className="text-xl leading-none text-fg">
                    {s.name_arabic}
                  </ArabicText>
                  {furthest > 0 && !completed && (
                    <span
                      aria-hidden="true"
                      className="col-start-2 col-end-4 -mt-1 h-0.5 overflow-hidden rounded-full bg-surface-2"
                    >
                      <span className="block h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

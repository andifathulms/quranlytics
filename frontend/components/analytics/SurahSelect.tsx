"use client";

import type { Surah } from "@/lib/api/types";
import type { SurahOrder } from "@/lib/surahOrder";

export function SurahSelect({
  surahs,
  value,
  onChange,
  label,
  order = "mushaf",
}: {
  surahs: Surah[];
  value: number;
  onChange: (n: number) => void;
  label?: string;
  order?: SurahOrder;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      {label && <span className="text-muted">{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-lg border border-border bg-surface px-3 py-1.5 text-fg focus:border-accent focus:outline-none"
      >
        {surahs.map((s) => (
          <option key={s.number} value={s.number}>
            {/* In revelation order, lead with the chronological rank so the
                reordered list reads sensibly; keep the Mushaf number alongside. */}
            {order === "revelation"
              ? `#${s.revelation_order} · ${s.name_transliteration} (${s.number})`
              : `${s.number}. ${s.name_transliteration}`}
          </option>
        ))}
      </select>
    </label>
  );
}

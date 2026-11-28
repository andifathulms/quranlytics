import type { Metadata } from "next";
import Link from "next/link";

import { Card } from "@/components/ui/Card";
import { NAV_GROUPS, type NavItem } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Analyze — Quranlytics",
  description:
    "Analytical tools: word frequency, root morphology, co-occurrence, rare words, structure, and statistics.",
};

const ANALYZE = NAV_GROUPS.find((g) => g.label === "Analyze");

// Group the hub by the same sections as the header menu.
const SECTIONS: [string, NavItem[]][] = [];
for (const item of ANALYZE?.items ?? []) {
  const key = item.section ?? "Tools";
  const last = SECTIONS[SECTIONS.length - 1];
  if (last && last[0] === key) last[1].push(item);
  else SECTIONS.push([key, [item]]);
}

export default function AnalyzeHubPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl">Analyze</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Tools for going beneath the surface of the text — counting words,
          tracing roots, dissecting grammar, and surfacing numerical and
          structural patterns. Every result is computed from the real corpus.
        </p>
      </header>

      {SECTIONS.map(([title, items]) => (
        <section key={title} className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link key={item.href} href={item.href} className="block">
                <Card variant="interactive" className="h-full">
                  <h3 className="font-display text-lg font-semibold text-accent">{item.label}</h3>
                  <p className="mt-1 text-sm text-muted">{item.description}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

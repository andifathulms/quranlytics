import type { ReactNode } from "react";

import { ORNAMENTS } from "@/components/brand/generated";
import { Ornament } from "@/components/brand/Ornament";

// The brand section divider: two hairlines meeting a small rub el ḥizb.
export function SurahOrnament({ className = "" }: { className?: string }) {
  return <Ornament name="section-divider" className={`h-2.5 w-36 text-gold ${className}`} />;
}

// Surah title cartouche, built from the brand's three slices: fixed caps on
// each side and a middle that repeats to fit the name. The middle repeats as
// an SVG pattern (not a CSS mask or background image) so it uses
// currentColor and follows the theme like the caps. The frame is empty
// artwork; the app sets the (Arabic) name inside it.
const MIDDLE = ORNAMENTS["cartouche-middle"];
const PATTERN_ID = "ql-cartouche-middle";

export function SurahCartouche({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-14 max-w-full items-stretch text-gold">
      <Ornament name="cartouche-left" className="h-14 w-14 shrink-0" />
      <div className="relative flex min-w-[6rem] items-center justify-center px-2">
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id={PATTERN_ID}
              width="12"
              height="56"
              patternUnits="userSpaceOnUse"
              dangerouslySetInnerHTML={{
                __html: `<g fill="none" stroke="currentColor">${MIDDLE.body}</g>`,
              }}
            />
          </defs>
          <rect width="100%" height="100%" fill={`url(#${PATTERN_ID})`} />
        </svg>
        <div className="relative">{children}</div>
      </div>
      <Ornament name="cartouche-right" className="h-14 w-14 shrink-0" />
    </div>
  );
}

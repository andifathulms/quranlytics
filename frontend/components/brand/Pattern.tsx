import { PATTERNS } from "./generated";

// The brand's khatam (eight-fold star) lattice as a quiet background layer.
// Drawn as an inline SVG <pattern> in currentColor, so it follows the theme;
// set the colour and strength with classes, e.g. "text-fg opacity-[0.05]".
// Place it inside a `relative overflow-hidden` container, behind content.
// Pass a distinct `id` when more than one pattern can be on a page.
export function KhatamPattern({
  id = "ql-khatam",
  className = "",
  size = 80,
}: {
  id?: string;
  className?: string;
  size?: number;
}) {
  const tile = PATTERNS.khatam;
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        <pattern
          id={id}
          width={size}
          height={size}
          patternUnits="userSpaceOnUse"
          viewBox={tile.viewBox}
          dangerouslySetInnerHTML={{
            __html: `<g fill="none" stroke="currentColor">${tile.body}</g>`,
          }}
        />
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

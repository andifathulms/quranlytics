// A small illumination-style rule used above reader headings: two hairlines
// meeting a gold lozenge, echoing the surah-title frames of a printed muṣḥaf.
export function SurahOrnament({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 144 10"
      className={`h-2.5 w-36 text-gold ${className}`}
      aria-hidden="true"
    >
      <path d="M0 5h58M86 5h58" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M72 0l5 5-5 5-5-5z" fill="currentColor" />
      <circle cx="62" cy="5" r="1.5" fill="currentColor" />
      <circle cx="82" cy="5" r="1.5" fill="currentColor" />
    </svg>
  );
}

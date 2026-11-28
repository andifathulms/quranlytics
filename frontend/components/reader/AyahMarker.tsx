// End-of-ayah marker: the verse number in Arabic-Indic digits inside a double
// ring, placed after the verse the way a printed muṣḥaf does. It is appended
// after the Uthmani text and never inserted into it.

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toArabicNumber(n: number): string {
  return String(n)
    .split("")
    .map((d) => AR_DIGITS[Number(d)] ?? d)
    .join("");
}

export function AyahMarker({
  n,
  className = "",
}: {
  n: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-[1.5em] min-w-[1.5em] shrink-0 select-none items-center justify-center self-center rounded-full border-[1.5px] border-gold px-[0.2em] align-middle font-arabic text-[0.55em] leading-none text-gold-ink before:absolute before:inset-[3px] before:rounded-full before:border before:border-gold/50 ${className}`}
    >
      {toArabicNumber(n)}
    </span>
  );
}

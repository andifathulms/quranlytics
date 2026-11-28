import { Ornament } from "@/components/brand/Ornament";

// End-of-ayah marker: the verse number in Arabic-Indic digits inside the
// brand's rosette ring, placed after the verse as in a printed muṣḥaf. It is
// appended after the Uthmani text and never inserted into it. Sized in em so
// it scales with the verse text.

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
      className={`relative inline-flex h-[1.6em] w-[1.6em] shrink-0 select-none items-center justify-center self-center align-middle text-gold ${className}`}
    >
      <Ornament name="ayah-marker" className="absolute inset-0 h-full w-full" />
      <span
        className={`relative font-arabic leading-none text-gold-ink ${
          n >= 100 ? "text-[0.42em]" : "text-[0.5em]"
        }`}
      >
        {toArabicNumber(n)}
      </span>
    </span>
  );
}

import { LOGO } from "./generated";
import { BrandSvg } from "./Svg";

// The Quranlytics mark: a rub el ḥizb star around a 3×3 grid with one gold
// "found" cell. Ink follows currentColor; the gold cell uses --color-gold.
//   variant="lockup"  symbol + kerned Literata wordmark (header)
//   variant="symbol"  the mark alone; "symbol-small" for < 32 px
export function Logo({
  variant = "lockup",
  className = "",
  title = "Quranlytics",
}: {
  variant?: "lockup" | "symbol" | "symbol-small";
  className?: string;
  title?: string;
}) {
  const asset =
    variant === "lockup" ? LOGO.lockup : variant === "symbol" ? LOGO.symbol : LOGO.symbolSmall;
  return <BrandSvg asset={asset} title={title} className={className} />;
}

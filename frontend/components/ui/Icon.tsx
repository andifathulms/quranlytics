import { ICONS, type IconName } from "@/components/brand/generated";
import { BrandSvg } from "@/components/brand/Svg";

export type { IconName };

// A brand UI icon (24 px grid, 1.5 stroke, currentColor). Decorative by
// default; pass `title` when the icon is the only label for a control.
export function Icon({
  name,
  className = "h-5 w-5",
  title,
}: {
  name: IconName;
  className?: string;
  title?: string;
}) {
  return <BrandSvg asset={ICONS[name]} className={`shrink-0 ${className}`} title={title} />;
}

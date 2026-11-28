import { ORNAMENTS, type OrnamentName } from "./generated";
import { BrandSvg } from "./Svg";

// A reader ornament (muṣḥaf-style illumination), drawn in currentColor so it
// follows day / sepia / night. Always decorative.
export function Ornament({
  name,
  className = "",
}: {
  name: OrnamentName;
  className?: string;
}) {
  return <BrandSvg asset={ORNAMENTS[name]} className={className} />;
}

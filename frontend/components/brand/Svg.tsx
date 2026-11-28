import type { SVGProps } from "react";

import type { SvgAsset } from "./generated";

// Render a generated brand asset inline. The markup comes from our own
// design/brand/ files (via scripts/sync-brand.mjs), never from user input.
export function BrandSvg({
  asset,
  title,
  className,
  ...rest
}: { asset: SvgAsset; title?: string } & Omit<SVGProps<SVGSVGElement>, "dangerouslySetInnerHTML">) {
  const a11y = title
    ? { role: "img" as const, "aria-label": title }
    : { "aria-hidden": true as const, focusable: "false" as const };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={asset.viewBox}
      className={className}
      {...asset.props}
      {...a11y}
      {...rest}
      dangerouslySetInnerHTML={{ __html: asset.body }}
    />
  );
}

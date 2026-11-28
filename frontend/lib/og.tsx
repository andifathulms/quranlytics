// Shared pieces for the Open Graph share images (app/**/opengraph-image.tsx).
// Built from the brand kit in components/brand/generated.ts; colours are
// resolved to the light palette because share images aren't themed.
import { LOGO, ORNAMENTS, PATTERNS, type SvgAsset } from "@/components/brand/generated";

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  parchment: "#F5F0E8",
  lapis: "#0D1B2A",
  gold: "#C9A84C",
  goldInk: "#7A5D14",
  muted: "#5A6472",
};

function toDataUri(asset: SvgAsset, extraRoot = "", color = C.lapis): string {
  const attrs = Object.entries(asset.props)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${v}"`)
    .join(" ");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${asset.viewBox}" ${attrs} ${extraRoot}>${asset.body}</svg>`
      .replaceAll("currentColor", color)
      .replaceAll("var(--color-gold)", C.gold);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export const lockupSrc = toDataUri(LOGO.lockup);
export const dividerSrc = toDataUri(ORNAMENTS["section-divider"], "", C.gold);
// Lattice tile in lapis at low strength, for the right-hand panel.
export const khatamSrc = toDataUri(PATTERNS.khatam, 'opacity="0.07"');

// Literata for headlines. Google Fonts serves TTF (which the renderer needs)
// to non-browser clients. If the network is unavailable, fall back to the
// renderer's built-in font rather than failing the image.
let literata: Promise<ArrayBuffer | null> | null = null;
export function loadLiterata(): Promise<ArrayBuffer | null> {
  if (!literata) {
    literata = (async () => {
      try {
        const css = await fetch(
          "https://fonts.googleapis.com/css2?family=Literata:wght@600",
          { signal: AbortSignal.timeout(4000) },
        ).then((r) => r.text());
        const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
        if (!url) return null;
        return await fetch(url, { signal: AbortSignal.timeout(6000) }).then((r) =>
          r.arrayBuffer(),
        );
      } catch {
        literata = null; // retry on a later request
        return null;
      }
    })();
  }
  return literata;
}

export async function ogFonts() {
  const data = await loadLiterata();
  return data ? [{ name: "Literata", data, weight: 600 as const, style: "normal" as const }] : [];
}

// The common frame: parchment with the khatam lattice on the right third and
// a thin gold rule along the bottom.
export function OgFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: C.parchment,
        position: "relative",
        fontFamily: "Literata",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 420,
          height: "100%",
          backgroundImage: `url(${khatamSrc})`,
          backgroundSize: "80px 80px",
          backgroundRepeat: "repeat",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 6,
          background: C.gold,
        }}
      />
      {children}
    </div>
  );
}

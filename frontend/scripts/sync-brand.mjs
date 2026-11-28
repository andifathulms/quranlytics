#!/usr/bin/env node
// Copy the brand kit from design/brand/ into the frontend, ready for the web:
//   - public/brand/*            icons for the manifest, logos, pattern tile
//   - app/icon.svg, app/apple-icon.png, app/favicon.ico
//   - components/brand/generated.ts   inline SVG markup for icons/ornaments/logo
// SVGs are stripped of their (large) embedded C2PA metadata; the originals in
// design/brand/ keep it. Run from frontend/: `node scripts/sync-brand.mjs`.
import { mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FRONTEND = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(FRONTEND, "../design/brand");
const PUBLIC = join(FRONTEND, "public/brand");
const APP = join(FRONTEND, "app");
const GEN = join(FRONTEND, "components/brand/generated.ts");

const LAPIS = "#0D1B2A";
const GOLD = "#C9A84C";

function cleanSvg(raw) {
  return raw
    .replace(/<metadata>[\s\S]*?<\/metadata>/g, "")
    .replace(/\s+xmlns:c2pa="[^"]*"/g, "")
    .trim();
}
const readSvg = (rel) => cleanSvg(readFileSync(join(SRC, rel), "utf8"));

// Split an <svg> into its root attributes and inner markup.
function parseSvg(svg) {
  const m = svg.match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/);
  if (!m) throw new Error("Unexpected SVG shape");
  const attrs = {};
  for (const [, k, v] of m[1].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[k] = v;
  return { attrs, body: m[2].trim() };
}

// Root attributes we pass through to React (camelCased).
const PASS = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];
const camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function entry(svg) {
  const { attrs, body } = parseSvg(svg);
  const props = {};
  for (const k of PASS) if (attrs[k]) props[camel(k)] = attrs[k];
  return { viewBox: attrs.viewBox, props, body };
}

// Brand colours → theme-aware values for inline use.
const themed = (s) =>
  s.replaceAll(`"${LAPIS}"`, '"currentColor"').replaceAll(`"${GOLD}"`, '"var(--color-gold)"');

// ── public/brand ──────────────────────────────────────────────────────────
mkdirSync(PUBLIC, { recursive: true });
const publicSvgs = {
  "favicon.svg": "favicon/quranlytics-favicon.svg",
  "symbol.svg": "symbol/quranlytics-symbol-lapis.svg",
  "symbol-on-lapis.svg": "symbol/quranlytics-symbol-on-lapis.svg",
  "lockup-lapis.svg": "lockup/quranlytics-lockup-horizontal-kerned-lapis.svg",
  "lockup-on-lapis.svg": "lockup/quranlytics-lockup-horizontal-kerned-on-lapis.svg",
  "lockup-stacked-tagline-lapis.svg": "lockup/quranlytics-lockup-stacked-tagline-lapis.svg",
  "lockup-stacked-tagline-on-lapis.svg": "lockup/quranlytics-lockup-stacked-tagline-on-lapis.svg",
  "khatam-tile.svg": "pattern/khatam-tile.svg",
};
for (const [out, src] of Object.entries(publicSvgs)) {
  writeFileSync(join(PUBLIC, out), readSvg(src) + "\n");
}
const publicPngs = {
  "icon-192.png": "app-icon/png/quranlytics-app-icon-192.png",
  "icon-512.png": "app-icon/png/quranlytics-app-icon-512.png",
  "icon-maskable-192.png": "app-icon/png/quranlytics-app-icon-maskable-192.png",
  "icon-maskable-512.png": "app-icon/png/quranlytics-app-icon-maskable-512.png",
};
for (const [out, src] of Object.entries(publicPngs)) copyFileSync(join(SRC, src), join(PUBLIC, out));

// ── app/ icons (Next.js file conventions) ────────────────────────────────
writeFileSync(join(APP, "icon.svg"), readSvg("favicon/quranlytics-favicon.svg") + "\n");
copyFileSync(join(SRC, "app-icon/png/quranlytics-apple-touch-icon-180.png"), join(APP, "apple-icon.png"));

// favicon.ico: an ICO container with PNG-encoded 16/32/48 entries.
const icoSizes = [16, 32, 48];
const pngs = icoSizes.map((s) => readFileSync(join(SRC, `favicon/png/favicon-${s}.png`)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(pngs.length, 4);
const dir = Buffer.alloc(16 * pngs.length);
let offset = 6 + dir.length;
pngs.forEach((png, i) => {
  const s = icoSizes[i];
  const o = i * 16;
  dir.writeUInt8(s, o); // width
  dir.writeUInt8(s, o + 1); // height
  dir.writeUInt8(0, o + 2); // palette
  dir.writeUInt8(0, o + 3); // reserved
  dir.writeUInt16LE(1, o + 4); // colour planes
  dir.writeUInt16LE(32, o + 6); // bits per pixel
  dir.writeUInt32LE(png.length, o + 8);
  dir.writeUInt32LE(offset, o + 12);
  offset += png.length;
});
writeFileSync(join(APP, "favicon.ico"), Buffer.concat([header, dir, ...pngs]));

// ── components/brand/generated.ts ─────────────────────────────────────────
const collect = (folder, skip = () => false) =>
  Object.fromEntries(
    readdirSync(join(SRC, folder))
      .filter((f) => f.endsWith(".svg") && !skip(f))
      .sort()
      .map((f) => [basename(f, ".svg"), entry(readSvg(join(folder, f)))]),
  );

const icons = collect("icons");
const ornaments = collect("ornaments", (f) => f.includes("sample"));
const patterns = { khatam: entry(readSvg("pattern/khatam-tile.svg")) };
const logo = {
  lockup: entry(themed(readSvg("lockup/quranlytics-lockup-horizontal-kerned-lapis.svg"))),
  symbol: entry(themed(readSvg("symbol/quranlytics-symbol-lapis.svg"))),
  symbolSmall: entry(themed(readSvg("symbol/quranlytics-symbol-small-lapis.svg"))),
};

const ts = `// GENERATED by scripts/sync-brand.mjs from design/brand/ — do not edit.
// Inline SVG markup for the brand icons, reader ornaments and logo. Colours
// use currentColor (and var(--color-gold) for the logo's gold cell) so every
// asset follows the active theme.

export interface SvgAsset {
  viewBox: string;
  props: Record<string, string>;
  body: string;
}

export const ICONS = ${JSON.stringify(icons, null, 2)} as const satisfies Record<string, SvgAsset>;

export type IconName = keyof typeof ICONS;

export const ORNAMENTS = ${JSON.stringify(ornaments, null, 2)} as const satisfies Record<string, SvgAsset>;

export type OrnamentName = keyof typeof ORNAMENTS;

export const LOGO = ${JSON.stringify(logo, null, 2)} as const satisfies Record<string, SvgAsset>;

export const PATTERNS = ${JSON.stringify(patterns, null, 2)} as const satisfies Record<string, SvgAsset>;
`;
mkdirSync(dirname(GEN), { recursive: true });
writeFileSync(GEN, ts);

console.log(
  `brand synced: ${Object.keys(icons).length} icons, ${Object.keys(ornaments).length} ornaments, ` +
    `${Object.keys(publicSvgs).length + Object.keys(publicPngs).length} public files, app icons + favicon.ico`,
);

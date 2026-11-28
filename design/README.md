# Design sources

`brand/` holds the Quranlytics brand kit exactly as exported from Claude Design (see `PROMPT-BRAND.md` for the brief that produced it). Treat these files as read-only originals. They keep their embedded C2PA content-credential metadata.

| Folder | Contents |
|---|---|
| `brand/symbol/` | The mark (rub el ḥizb star with a 3×3 data grid and one gold "found" cell), plus a `-small` variant for sizes below 32 px |
| `brand/lockup/` | Horizontal (regular and `-kerned`) and stacked lockups, with and without the tagline "Read. Understand. Memorize." |
| `brand/app-icon/`, `brand/favicon/` | App and Apple touch icons, the maskable Android icon, and favicons at 16, 32 and 48 px |
| `brand/icons/` | 35 UI icons, 24 px, 1.5 stroke, `currentColor` |
| `brand/ornaments/` | Ayah marker rings, the 3-slice surah cartouche, the section divider, and juzʾ / ḥizb / rukūʿ / sajdah markers |
| `brand/pattern/` | Khatam (eight-fold star) tile: `currentColor`, light and night |

## How the app uses them

The web app never imports from here directly. Run:

```bash
cd frontend && node scripts/sync-brand.mjs
```

It copies the files the app needs into `frontend/` with the metadata stripped:

- `public/brand/`: icons for the web manifest, logos and the pattern tile.
- `app/icon.svg`, `app/apple-icon.png` and `app/favicon.ico`.
- `components/brand/generated.ts`: icon, ornament and logo markup as inline SVG.

Commit the regenerated output. (The frontend Docker build only sees `frontend/`, so the copies have to live there.)

Brand rules, from the brief:
- No Arabic script, people, mosques or crescents in any artwork.
- Gold is for thin lines and small fills only. Gold text uses `gold-ink`.
- At most one gold moment per screen.

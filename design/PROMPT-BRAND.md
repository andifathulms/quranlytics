# Prompts for the Quranlytics logo and brand kit (Claude Design)

**What this is for:** Quranlytics is a Quran reader for reading, understanding and memorizing, with analysis tools for people who want to go deeper. The look is **"Muṣḥaf"**: the calm of a well-printed Quran. Think parchment, lapis ink, a little gold illumination, generous margins. It should be beautiful and restrained. It must never look like a flashy "Islamic app" or a SaaS dashboard.

**What exists today:** a mark in `exports/quranlytics/`. It is an eight-pointed rub el ḥizb star (two overlapping squares, gold outline) on a dark rounded square, with a 3×3 grid of small blue and gold "data" cells in the centre. Keep that idea. It needs to:
- work at small sizes (the centre grid disappears below 32 px);
- match the app's current type (the wordmark is still in Playfair Display; the app now uses Literata);
- have outlined text in the SVGs;
- carry the new tagline.

**How to use:**
1. Open a new Claude Design project.
2. Attach these so it sees the real product instead of guessing:
   - `exports/quranlytics/quranlytics-icon-primary.svg` and `quranlytics-lockup-horizontal-light.svg` (the current mark);
   - screenshots of the running app (http://localhost:3000) at 1440 px and 390 px wide: the home page, `/2` in Study mode, `/2` in Memorize mode, and `/review`. Take light and night (dark) versions of `/2`.
3. Paste **Prompt 1**. When the logo is chosen, paste Prompts 2, 3 and 4 in the same project.
4. Export as **SVG** (plus PNG where asked) and drop everything into the repo's `assets/brand/` folder. Then tell me they're there. I'll wire them into the favicon, app icon, header, empty states, reader ornaments and share images.

**Rules that apply to every prompt** (they are repeated inside each prompt, because Claude Design only sees what you paste):
- **No Arabic script anywhere in the artwork.** That means no calligraphy, no Quranic words, no "Allah", no Bismillah and no letters used as decoration. The app sets all Quranic text itself, from the verified source. Drawn Arabic risks misspelling the Quran, and sacred words don't belong on a logo that ends up on favicons and printouts.
- **No figurative imagery:** no people, faces, hands or animals; no Kaaba, no recognisable mosque (Masjid al-Ḥarām, Nabawī, al-Aqṣā), no crescent-and-star.
- **No "miracle" theatrics:** no glowing light rays, sparkles, lens flares or gradients. The app presents data and lets people draw their own conclusions.
- **Gold is illumination, not decoration.** It is used sparingly, in thin lines and small fills, at most one gold moment per screen.

---

## Prompt 1: logo refresh

```
Refine the logo for "Quranlytics", a web app for reading the Quran in Arabic with English and Indonesian translations, studying it word by word, and memorizing it with spaced review. It also has an analysis layer: word frequencies, roots, structure. Users are Muslims who read daily, students of Arabic and tajwīd, and people memorizing (ḥifẓ). The brand's job is to feel trustworthy, calm and reverent, like a well-printed muṣḥaf, while hinting at careful study. Tagline: "Read. Understand. Memorize."

I've attached the current mark and screenshots of the app; stay inside them.
- Colours: lapis #0D1B2A (ink, dark ground), parchment #F5F0E8 (paper), waraq gold #C9A84C (illumination: lines and small fills only), gold-ink #7A5D14 (gold when it must be text on paper), khatulistiwa blue #1B4F72 (accent), sand #E8D5A3 (soft surface). Night theme ground: #0D1B2A with surfaces #142435.
- Type: Literata (serif, weights 500–600) for the wordmark and headings; Inter for UI. No other fonts.

Current mark: an eight-pointed rub el ḥizb star (the muṣḥaf's own section marker, made from two overlapping squares) in a thin gold outline, with a 3×3 grid of small blue and gold cells in the centre. Keep the rub el ḥizb as the seed, because it already belongs to the muṣḥaf. Make it more ownable and make it survive small sizes. Ideas to explore:
- the star's eight points or inner octagon doubling as the cells of a heatmap;
- the centre as an open book seen from above;
- the overlap of the two squares forming a stylised page spread;
- a single gold "highlighted" cell suggesting a found pattern.
Show me 4 distinct directions before refining one.

Requirements for the mark:
- Geometric and calm. Works as ONE flat colour. Still recognisable at 16×16 px (favicon) and inside a circle (WhatsApp/Google avatar). If the inner grid can't survive 16 px, give a simplified small-size version.
- Line weights must hold up: no hairlines thinner than about 1/24 of the mark's width at app-icon size.
- No Arabic script, letters or calligraphy anywhere (no "Allah", no Bismillah, no Quranic words). No crescent, no Kaaba or mosque, no people or animals. No gradients, glow, 3D, sparkles or light rays. No generic green-and-gold "Islamic app" look. Not playful, not techy-neon.

For the chosen direction, deliver:
1. Symbol alone.
2. Horizontal lockup: symbol + "Quranlytics" in Literata 600 (also try a custom-kerned version). It must read at 18 px tall in a phone header.
3. Stacked lockup, with the tagline as an optional small line in Inter, letter-spaced.
4. Colour versions: gold on lapis, lapis on parchment, gold-ink on parchment, white on lapis, one-colour black.
5. App icon: symbol on a rounded lapis square, plus an Android maskable version (safe zone: centre 80%) and an Apple touch icon (no transparency).
6. Favicon tested at 16, 32 and 48 px, with strokes simplified for 16 px if needed.
7. Clear-space and minimum-size rules.
All logo files as clean SVG (text outlined, no embedded raster, no unnecessary groups), plus PNGs of the app icon at 180, 192, 512 and 1024 px.
```

## Prompt 2: brand kit, reader ornaments and icons (after the logo is chosen)

```
Using the chosen logo, build a one-page brand kit for Quranlytics that a developer can implement directly. Keep the palette (lapis #0D1B2A, parchment #F5F0E8, waraq gold #C9A84C, gold-ink #7A5D14, khatulistiwa #1B4F72, sand #E8D5A3, night surface #142435) and the Literata + Inter pairing exactly. Don't introduce new colours or fonts. The tone is a calm, well-printed muṣḥaf: restrained illumination, never flashy. No Arabic script in any artwork (the app sets all Arabic itself). No people, animals, Kaaba, mosques, crescents, gradients, glow or sparkles.

Include:
1. Logo usage: lockups, clear space, minimum sizes, and do/don't examples (no stretching, no recolouring outside the palette, no glow or drop shadows, never placed over Quranic text).
2. Colour: swatches with hex and roles, including the rules "gold is for lines and small fills; gold text uses gold-ink" and "at most one gold moment per screen". Show each colour on parchment, sepia (#F3E9D2) and night (#0D1B2A) grounds with WCAG contrast ratios.
3. Type specimen: Literata display 40/48 (600), h1 30/38, h2 22/30, body/translation 17/29 (400); Inter UI 14/20 and 12/16 with tabular numbers. Use English and Indonesian sample text, and leave a grey placeholder block labelled "Arabic verse — set by app" where Quranic text would go.
4. Reader ornaments, as SVGs drawn in the spirit of muṣḥaf illumination (tadhhīb) but much quieter: thin gold lines, small geometric rosettes, no colour fills beyond gold and sand. Each must work on parchment, sepia and night grounds (use currentColor where possible):
   a. Surah title cartouche: a horizontal frame for a surah heading. The inside stays EMPTY because the app sets the name. Deliver it as three slices (left cap, a repeatable middle, right cap) so it can stretch from 280 px to 720 px wide.
   b. Section divider: a short centred rule with a small rub el ḥizb or rosette in the middle, about 144×10 px.
   c. Ayah end marker: a circular rosette ring (eight or sixteen petals) about 32 px, with an EMPTY centre for the verse number that the app sets in Arabic-Indic digits. Provide a heavier variant that still reads at 22 px.
   d. Margin markers: juzʾ and ḥizb (rub el ḥizb based), rukūʿ, and sajdah (a small arch shape). Each about 20 px, with no letters inside.
5. Geometric pattern: a seamless SVG tile based on an eight-fold star (khatam/girih) lattice, used at 4–6% opacity behind headers and empty states. Provide a light variant (lapis lines on parchment) and a night variant (gold lines on lapis). It must stay quiet behind text.
6. Icon set, 24 px, one consistent style: 1.5 px stroke, round caps and joins, drawn to sit beside Inter, currentColor.
   - Tab bar: read (open book on a Quran stand / raḥl), search, review (circular arrow with a small clock), analyze (bars), me.
   - Verse actions: bookmark, bookmark-filled, listen, pause, copy, note, tafsir (book with lines), related (linked nodes), share.
   - Reader: display "Aa", fullscreen enter/exit, word-by-word, tajwīd (two dots in different weights), repeat, loop, pause-after (timer), hide/show (eye and eye-off).
   - Status: streak (an oil lamp rather than a flame, to avoid a gamified look), goal ring, check, close, chevrons, menu, and theme day/sepia/night (sun, page, moon).
   Export each icon as its own SVG.
```

## Prompt 3: quiet empty-state spots (vector)

```
With the same brand kit, draw five small spot illustrations for empty and success states. Style: flat vector, thin lines in lapis #0D1B2A (on light) with ONE small waraq gold #C9A84C accent each, a soft sand #E8D5A3 fill at most, and lots of air. They should feel like marginal drawings in a quiet book. Each about 160×120, transparent background, using currentColor for the lines so they can flip to parchment lines on the night theme. No Arabic script or letters, no people, hands, animals, mosques, Kaaba, crescents, light rays or sparkles.

1. "Nothing due for review": a closed book on a wooden Quran stand (raḥl) with a ribbon bookmark, and a small gold dot on the ribbon tip.
2. "Session complete": the same raḥl with the book closed and a small gold eight-pointed star above it.
3. "No bookmarks yet": an open book with an empty ribbon lying across the blank pages.
4. "No results": a blank page with a magnifier resting on it.
5. "Can't connect": an unlit brass lantern with a thin gold outline.
Deliver each as SVG plus a 2× PNG.
```

## Prompt 4: share images and templates

```
Using the same logo, palette and ornaments, design these templates. All text is an editable placeholder, and any Arabic is a grey placeholder block labelled "set by app" (the app renders the real Quranic text from its verified source). No Arabic script, people, mosques, crescents, gradients or glow.

1. Default link preview (Open Graph) 1200×630: parchment ground, a faint eight-fold pattern on the right third, logo lockup on the left, tagline "Read. Understand. Memorize." Keep 60 px safe margins. Also a night version (lapis ground, gold lines).
2. Surah link preview 1200×630: the surah title cartouche centred, with placeholders for the Arabic name (set by app), "2 · Al-Baqarah", "The Cow · 286 ayahs · Medinan", and a small logo bottom-right.
3. Verse share card, portrait 1080×1350 and square 1080×1080: a top zone for the Arabic verse (a large placeholder block, right-aligned, generous line height), an ayah marker ring, the translation in Literata below, the reference "Quran 112:1 · Sahih International" in Inter, and a small logo footer. Parchment, sepia and night versions.
4. Memorization progress card 1080×1350: "Al-Mulk memorized" style headline, placeholder counts (marked "example"), a thin gold progress ring, and the logo. Keep it humble: no trophies, confetti or badges.
5. WhatsApp/Telegram avatar 640×640 (app icon, circle-safe).
```

---

## Checklist before you drop files into `assets/brand/`

- [ ] No Arabic script anywhere in the artwork: no calligraphy, no "Allah", no Bismillah, no letters as decoration.
- [ ] No people, animals, Kaaba, mosques or crescents; no glow, gradients, sparkles or light rays.
- [ ] The symbol is still clear at 16 px and inside a circle.
- [ ] Gold is used as thin lines or small fills only, and gold text uses gold-ink #7A5D14.
- [ ] The ornaments look right on parchment, sepia and night; the cartouche and ayah ring have empty centres.
- [ ] SVGs have outlined text, no embedded images, and currentColor where asked.
- [ ] App icon PNGs at 180, 192, 512 and 1024 px, plus the maskable version.

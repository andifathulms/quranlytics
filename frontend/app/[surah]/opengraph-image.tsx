import { ImageResponse } from "next/og";

import { api } from "@/lib/api/client";
import { C, dividerSrc, lockupSrc, OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "A surah on Quranlytics";
export const size = OG_SIZE;
export const contentType = "image/png";

// Link preview for a surah page. The Arabic name is left to the page itself:
// the image renderer can't shape Arabic script correctly.
export default async function Image({ params }: { params: { surah: string } }) {
  const n = Number(params.surah);
  let title = `Surah ${n}`;
  let meta = "Read, understand, and memorize";
  try {
    const s = (await api.getSurah(n)).data;
    title = `${s.number} · ${s.name_transliteration}`;
    meta = `${s.name_en} · ${s.verse_count} ayahs · ${s.revelation_type}`;
  } catch {
    // keep the generic text
  }

  return new ImageResponse(
    (
      <OgFrame>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 80px 72px",
            width: 860,
            height: "100%",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lockupSrc} width={248} height={50} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dividerSrc} width={216} height={15} alt="" />
            <div style={{ marginTop: 28, fontSize: 76, lineHeight: 1.05, color: C.lapis }}>
              {title}
            </div>
            <div style={{ marginTop: 20, fontSize: 32, color: C.muted }}>{meta}</div>
          </div>
          <div style={{ fontSize: 24, color: C.goldInk }}>Read. Understand. Memorize.</div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}

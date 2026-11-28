import { ImageResponse } from "next/og";

import { C, lockupSrc, OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "Quranlytics — Read. Understand. Memorize.";
export const size = OG_SIZE;
export const contentType = "image/png";

// Default link preview for the site.
export default async function Image() {
  return new ImageResponse(
    (
      <OgFrame>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 80px",
            width: 780,
            height: "100%",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lockupSrc} width={396} height={80} alt="" />
          <div style={{ marginTop: 44, fontSize: 64, lineHeight: 1.1, color: C.lapis }}>
            Read. Understand. Memorize.
          </div>
          <div style={{ marginTop: 22, fontSize: 28, lineHeight: 1.45, color: C.muted }}>
            The Quran in Arabic with English and Indonesian translations, word by word,
            with recitation and spaced review.
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}

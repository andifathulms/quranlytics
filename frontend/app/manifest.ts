import type { MetadataRoute } from "next";

// Web app manifest — lets the reader be installed to a phone's home screen
// with the brand icon (maskable for Android's adaptive shapes).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Quranlytics",
    short_name: "Quranlytics",
    description: "Read, understand, and memorize the Quran.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F0E8",
    theme_color: "#0D1B2A",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

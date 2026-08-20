import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { THEME_COLOR, DEFAULT_THEME } from "@/lib/theme";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    start_url: "/",
    display: "standalone",
    // An installed window opens in the default theme, so both follow the
    // light palette. The running app then rewrites theme-color on toggle.
    background_color: THEME_COLOR[DEFAULT_THEME],
    theme_color: THEME_COLOR[DEFAULT_THEME],
    categories: ["business", "productivity", "developer"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        // Separate file, not the same asset reused: Android crops adaptive
        // icons to a circle, so this one keeps the mark inside an 80% safe
        // zone. Reusing the standard icon here clips the strokes.
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

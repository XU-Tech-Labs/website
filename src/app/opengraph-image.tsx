import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
import { MARK_PATHS, MARK_VIEWBOX, MARK_WIDTH, MARK_HEIGHT } from "@/lib/brand";

/**
 * Branded Open Graph card, generated at build time.
 *
 * Inherited by every route that does not define its own, so links to any page
 * unfurl as the group's own artwork rather than a blank preview.
 *
 * Deliberately dark in both themes. A share card is not part of the page —
 * it lands in someone else's feed, where the site's light/dark setting means
 * nothing, and the dark treatment is the more distinctive of the two.
 */
export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(150deg, #0d141f 0%, #05070a 62%)",
          color: "#e8eef6",
          fontFamily: "sans-serif",
        }}
      >
        {/* Cold bloom, echoing the hero's refraction field. */}
        <div
          style={{
            position: "absolute",
            top: -260,
            left: 320,
            width: 900,
            height: 700,
            background:
              "radial-gradient(circle at center, rgba(140,184,232,0.28), rgba(140,184,232,0) 68%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* The mark travels with the name, never instead of it — a share
              card is often the first time anyone sees either. */}
          <svg
            viewBox={MARK_VIEWBOX}
            width={(44 * MARK_WIDTH) / MARK_HEIGHT}
            height={44}
            fill="#e8eef6"
          >
            {MARK_PATHS.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>

          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
            {site.shortName}
          </div>
          <div
            style={{
              fontSize: 18,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#7d8fa6",
            }}
          >
            {site.wordmark}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 600,
              lineHeight: 1.04,
              letterSpacing: -3,
              maxWidth: 940,
            }}
          >
            We build the systems businesses run on.
          </div>
          <div
            style={{
              fontSize: 27,
              color: "#a7b6c9",
              maxWidth: 860,
              lineHeight: 1.4,
            }}
          >
            XU Web Studios builds software for clients. Our ventures build our
            own.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 120, height: 3, background: "#8cb8e8" }} />
          <div style={{ fontSize: 20, letterSpacing: 3, color: "#7d8fa6" }}>
            ONE COMPANY, SEPARATE NAMES
          </div>
        </div>
      </div>
    ),
    size,
  );
}

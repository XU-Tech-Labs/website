/**
 * The XU Tech Labs mark — the single source of truth for the logo geometry.
 *
 * An X and a U locked together: the X's arms reach the top corners, its lower
 * legs descend into the bowl of the U, and thin counters keep the two letters
 * legible instead of collapsing into a blob.
 *
 * Everything derives from here:
 *   - <Logo> / <MarkGlyph>        header, footer, and anywhere in the UI
 *   - src/app/opengraph-image.tsx the social card
 *   - scripts/icons.mjs           favicon, PWA and Apple icons
 *
 * `scripts/icons.mjs` parses THIS FILE to read the paths rather than keeping
 * its own copy, so the rasterised icons cannot drift away from the on-page
 * logo. Keep the `MARK_PATHS` array literal in its current shape — plain
 * double-quoted strings — or that script will fail loudly (which is the
 * intended behaviour; a silent mismatch is far worse).
 *
 * NOTE: this is a vector reconstruction of the supplied artwork. If the
 * original vector file ever turns up, replacing the two `d` strings below is
 * the entire migration — every icon, the social card and the site header all
 * regenerate from it.
 */

/** The mark's own coordinate space. Aspect ratio 640 : 805. */
export const MARK_VIEWBOX = "0 0 640 805";
export const MARK_WIDTH = 640;
export const MARK_HEIGHT = 805;

export const MARK_PATHS = [
  // The U: vertical stems with diagonally cut tops, closing into a round bowl.
  "M0 143 L0 487 A320 320 0 0 0 640 487 L640 143 L513 278 L513 487 A205 205 0 0 1 127 487 L127 278 Z",
  // The X: four arms radiating from the crossing, the lower pair reaching
  // down into the bowl.
  "M0 0 L168 0 L548 560 L424 560 L320 405 L216 560 L92 560 L472 0 L640 0 L398 348 L320 232 L242 348 Z",
];

/**
 * Fit the mark into a square canvas of `size`, occupying `coverage` of its
 * height and centred. Used by every square output — app icons, the OG card —
 * so the optical centring is computed once rather than eyeballed per asset.
 */
export function markTransform(size: number, coverage: number) {
  const scale = (size * coverage) / MARK_HEIGHT;
  const w = MARK_WIDTH * scale;
  const h = MARK_HEIGHT * scale;
  return {
    scale,
    x: (size - w) / 2,
    y: (size - h) / 2,
    width: w,
    height: h,
  };
}

/**
 * Generate the full icon set from a single source mark.
 *
 * Run: npm run icons
 *
 * One SVG is the source of truth; everything else is rasterised from it with
 * Playwright (already a dev dependency — no image library needed). Re-run
 * after any change to the mark rather than editing the outputs by hand.
 *
 * Outputs
 *   src/app/icon.svg              modern browsers, scalable
 *   src/app/favicon.ico           16/32/48 legacy + Windows
 *   src/app/apple-icon.png        180, full-bleed (iOS applies its own mask)
 *   public/icons/icon-192.png     Android / PWA
 *   public/icons/icon-512.png     PWA splash + install
 *   public/icons/icon-maskable-512.png  Android adaptive, 80% safe zone
 *   public/icons/icon-mono.svg    Safari pinned tab
 *
 * The first three use Next's file conventions, so the <link> tags are emitted
 * automatically; the rest are referenced from app/manifest.ts.
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const VOID = "#05070a";
const FROST = "#e8eef6";
const SIGNAL = "#8cb8e8";

/**
 * The mark: two crossing strokes, one frost and one signal, with the frost
 * stroke passing in front. The colour split is the refraction idea the whole
 * site is built on, reduced to something that still reads at 16px — a
 * two-letter monogram would turn to mud at that size.
 *
 * @param {object} opts
 * @param {boolean} opts.rounded  rounded square (false = full bleed square)
 * @param {number}  opts.inset    stroke inset, raised for maskable safe zones
 * @param {boolean} opts.mono     single-colour silhouette (Safari pinned tab)
 */
function markSvg({ rounded = true, inset = 0, mono = false } = {}) {
  // Base geometry on a 100x100 canvas, then push endpoints inward by `inset`.
  const a = 29 + inset;
  const b = 71 - inset;
  const w = 13 - inset * 0.35;

  if (mono) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <path d="M${a} ${a}L${b} ${b}M${b} ${a}L${a} ${b}" stroke="black" stroke-width="${w}" stroke-linecap="round" fill="none"/>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0e1620"/>
      <stop offset="0.55" stop-color="${VOID}"/>
      <stop offset="1" stop-color="${VOID}"/>
    </linearGradient>
    <radialGradient id="bloom" cx="0.32" cy="0.24" r="0.72">
      <stop offset="0" stop-color="${SIGNAL}" stop-opacity="0.30"/>
      <stop offset="1" stop-color="${SIGNAL}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="url(#bg)"/>
  <rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="url(#bloom)"/>

  <!-- signal stroke sits behind -->
  <path d="M${b} ${a}L${a} ${b}" stroke="${SIGNAL}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
  <!-- dark separator, so the crossing reads as one passing in front -->
  <path d="M${a} ${a}L${b} ${b}" stroke="${VOID}" stroke-width="${w + 7}" stroke-linecap="round" fill="none"/>
  <!-- frost stroke in front -->
  <path d="M${a} ${a}L${b} ${b}" stroke="${FROST}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
</svg>`;
}

async function rasterise(page, svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px">
       <div style="width:${size}px;height:${size}px">${svg.replace(
         "<svg ",
         `<svg width="${size}" height="${size}" `,
       )}</div>
     </body></html>`,
    { waitUntil: "load" },
  );
  return page.screenshot({ omitBackground: true });
}

/** Minimal ICO container. Modern targets all accept PNG-in-ICO. */
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(entries.length, 4);

  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + 16 * entries.length;

  entries.forEach((e, i) => {
    const o = i * 16;
    // 256 is encoded as 0 in this field.
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o);
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1);
    dir.writeUInt8(0, o + 2); // palette
    dir.writeUInt8(0, o + 3); // reserved
    dir.writeUInt16LE(1, o + 4); // colour planes
    dir.writeUInt16LE(32, o + 6); // bits per pixel
    dir.writeUInt32LE(e.buffer.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += e.buffer.length;
  });

  return Buffer.concat([header, dir, ...entries.map((e) => e.buffer)]);
}

const run = async () => {
  const appDir = path.join(process.cwd(), "src", "app");
  const iconsDir = path.join(process.cwd(), "public", "icons");
  await mkdir(iconsDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();

  const rounded = markSvg({ rounded: true });
  const square = markSvg({ rounded: false });
  const maskable = markSvg({ rounded: false, inset: 10 });

  // 1. Scalable source
  await writeFile(path.join(appDir, "icon.svg"), rounded);
  await writeFile(path.join(iconsDir, "icon-mono.svg"), markSvg({ mono: true }));

  // 2. favicon.ico — 16/32/48
  const ico = [];
  for (const size of [16, 32, 48]) {
    ico.push({ size, buffer: await rasterise(page, rounded, size) });
  }
  await writeFile(path.join(appDir, "favicon.ico"), buildIco(ico));

  // 3. Apple touch icon — full bleed, iOS rounds it itself
  await writeFile(
    path.join(appDir, "apple-icon.png"),
    await rasterise(page, square, 180),
  );

  // 4. PWA / Android
  for (const size of [192, 512]) {
    await writeFile(
      path.join(iconsDir, `icon-${size}.png`),
      await rasterise(page, rounded, size),
    );
  }
  await writeFile(
    path.join(iconsDir, "icon-maskable-512.png"),
    await rasterise(page, maskable, 512),
  );

  await browser.close();

  console.log(`icon.svg, favicon.ico (16/32/48), apple-icon.png (180),
icon-192.png, icon-512.png, icon-maskable-512.png, icon-mono.svg
written to src/app/ and public/icons/`);
};

run();

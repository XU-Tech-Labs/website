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
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const VOID = "#05070a";
const FROST = "#e8eef6";
const SIGNAL = "#8cb8e8";

/**
 * Read the mark geometry out of src/lib/brand.ts.
 *
 * Parsed rather than duplicated, so a change to the logo cannot leave the
 * rasterised icons showing the previous one. If the shape of that file
 * changes this throws — which is the point: a loud failure beats a favicon
 * that silently disagrees with the header.
 */
async function loadMark() {
  const src = await readFile(
    path.join(process.cwd(), "src", "lib", "brand.ts"),
    "utf8",
  );
  const block = src.match(/MARK_PATHS\s*=\s*\[([\s\S]*?)\];/);
  if (!block) throw new Error("brand.ts: MARK_PATHS array not found");
  const paths = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (paths.length !== 2) {
    throw new Error(`brand.ts: expected 2 mark paths, found ${paths.length}`);
  }
  const box = src.match(/MARK_VIEWBOX\s*=\s*"([^"]+)"/);
  if (!box) throw new Error("brand.ts: MARK_VIEWBOX not found");
  const [, , w, h] = box[1].split(/\s+/).map(Number);
  return { paths, w, h };
}

const MARK = await loadMark();

/**
 * Place the mark on a 100x100 icon canvas at `coverage` of its height.
 * Centred optically rather than by bounding box alone — the mark is taller
 * than it is wide, so height is what governs how big it reads.
 */
function placedMark(coverage, fill) {
  const scale = (100 * coverage) / MARK.h;
  const x = (100 - MARK.w * scale) / 2;
  const y = (100 - MARK.h * scale) / 2;
  return `<g transform="translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${scale.toFixed(5)})" fill="${fill}">
    ${MARK.paths.map((d) => `<path d="${d}"/>`).join("")}
  </g>`;
}

/**
 * The icon: the XU mark on the house tile.
 *
 * A dark tile with a light mark rather than the black-on-white artwork,
 * because a favicon has to survive both a light and a dark browser chrome.
 * Black-on-transparent disappears against a dark tab strip; this reads on
 * either.
 *
 * @param {object} opts
 * @param {boolean} opts.rounded  rounded square (false = full bleed square)
 * @param {number}  opts.coverage fraction of the tile height the mark fills
 * @param {boolean} opts.mono     single-colour silhouette (Safari pinned tab)
 */
function markSvg({ rounded = true, coverage = 0.62, mono = false } = {}) {
  if (mono) {
    // Safari tints a flat silhouette itself, so no tile and no colour.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  ${placedMark(0.86, "black")}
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

  ${placedMark(coverage, FROST)}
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
  // Android crops adaptive icons to a circle, so the mark sits well inside
  // the 80% safe zone rather than relying on the tile edges.
  const maskable = markSvg({ rounded: false, coverage: 0.46 });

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

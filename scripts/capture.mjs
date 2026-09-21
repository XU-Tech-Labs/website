/**
 * Capture the live client sites at every device viewport.
 *
 * Run: npm run capture              every client
 *      npm run capture -- <slug>...  just those clients
 *
 * Writes public/work/<slug>-<device>.webp. These are posters: the device
 * showcase paints one instantly, then swaps in a live iframe of the real site
 * once the card is in view. If a capture is missing the showcase still works —
 * it just shows the frame until the iframe loads.
 */
import { chromium, devices as pwDevices } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const TARGETS = [
  { slug: "home-bar-chicago", url: "https://www.homebarchicago.com/" },
  { slug: "greazebook", url: "https://www.greazebook.com" },
  {
    slug: "me-construction-renovations",
    url: "https://home.meconstructionrenovations.com/en",
  },
  { slug: "globex-solutions", url: "https://www.globexagency.us" },
  { slug: "globex-vaspire", url: "https://globexvaspire-website.vercel.app/" },
];

/* Must stay in lockstep with DEVICES in src/lib/devices.ts — the poster has to
   match the viewport the iframe will actually render at. */
export const DEVICE_VIEWPORTS = [
  { id: "desktop", width: 1440, height: 900, mobile: false },
  { id: "laptop", width: 1280, height: 800, mobile: false },
  { id: "tablet", width: 834, height: 1112, mobile: true },
  { id: "mobile", width: 390, height: 844, mobile: true },
];

const OUT = path.join(process.cwd(), "public", "work");

const DESKTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36";

const stripOverlays = async (page) => {
  await page.evaluate(() => {
    const patterns = /cookie|consent|gdpr|privacy-banner|onetrust|cc-window/i;
    document.querySelectorAll("div,section,aside").forEach((el) => {
      const key = `${el.id} ${typeof el.className === "string" ? el.className : ""}`;
      if (patterns.test(key)) {
        const st = getComputedStyle(el);
        if (st.position === "fixed" || st.position === "sticky") el.remove();
      }
    });
  });
};

/**
 * Optional slug filter.
 *
 * When one client redesigns, re-shooting all five re-writes four sets of
 * posters that nobody asked to change — churn in the diff, and a chance to
 * pick up an unrelated regression on someone else's live site.
 */
const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const targets = only.length
  ? TARGETS.filter((t) => only.includes(t.slug))
  : TARGETS;

if (only.length && targets.length !== only.length) {
  const known = TARGETS.map((t) => t.slug);
  const missing = only.filter((s) => !known.includes(s));
  console.error(`unknown slug(s): ${missing.join(", ")}
known: ${known.join(", ")}`);
  process.exit(1);
}

const run = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const results = [];

  for (const { slug, url } of targets) {
    for (const dev of DEVICE_VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: dev.width, height: dev.height },
        // 2x on the small frames where pixels are most visible; 1.5x on the
        // large ones, which would otherwise dominate the page weight.
        deviceScaleFactor: dev.width > 1000 ? 1.5 : 2,
        isMobile: dev.mobile,
        hasTouch: dev.mobile,
        userAgent: dev.mobile ? pwDevices["iPhone 13"].userAgent : DESKTOP_UA,
      });
      const page = await ctx.newPage();

      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
        await page.evaluate(() => window.scrollTo(0, 500));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(1400);
        await stripOverlays(page);

        await page.screenshot({
          path: path.join(OUT, `${slug}-${dev.id}.webp`),
          type: "webp",
          quality: 78,
        });
        results.push({ slug, dev: dev.id, ok: true });
        console.log(`captured  ${slug} @ ${dev.id}`);
      } catch (err) {
        results.push({ slug, dev: dev.id, ok: false });
        console.warn(`FAILED    ${slug} @ ${dev.id} — ${err.message}`);
      } finally {
        await ctx.close();
      }
    }
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(
    `\n${results.length - failed.length}/${results.length} captured into public/work/`,
  );
  if (failed.length) {
    console.log(
      "missing:",
      failed.map((f) => `${f.slug}@${f.dev}`).join(", "),
    );
  }
};

run();

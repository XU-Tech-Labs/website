/**
 * Dev-only visual review: screenshots the local site so design passes can be
 * checked without a visible browser pane.
 *
 * Run: node scripts/review.mjs [route ...]
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Where the dev server is. Next picks the next free port when 3000 is
 * taken, so this must not be hard-coded — override with PREVIEW_URL.
 */
const BASE = (process.env.PREVIEW_URL ?? "http://localhost:3000").replace(
  /\/+$/,
  "",
);

const routes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
    "/",
    "/web-studios",
    "/web-studios/work",
    "/web-studios/work/greazebook",
    "/ventures",
    "/about",
    "/blog",
    "/contact",
  ];

const OUT = path.join(process.cwd(), ".review");

const run = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];

  for (const route of routes) {
    const slug = route === "/" ? "home" : route.replace(/\//g, "-").slice(1);

    for (const [name, viewport] of [
      ["desktop", { width: 1440, height: 900 }],
      ["mobile", { width: 390, height: 844 }],
    ]) {
      const ctx = await browser.newContext({
        viewport,
        deviceScaleFactor: 1,
      });
      const page = await ctx.newPage();
      page.on("pageerror", (e) =>
        errors.push(`${route} [${name}] pageerror: ${e.message}`),
      );
      page.on("console", (m) => {
        if (m.type() === "error")
          errors.push(`${route} [${name}] console: ${m.text()}`);
      });

      try {
        const res = await page.goto(`${BASE}${route}`, {
          // Not networkidle: the work pages embed live client sites, which
          // keep connections open indefinitely and would never settle.
          waitUntil: "load",
          timeout: 45000,
        });
        if (res && res.status() >= 400) {
          errors.push(`${route} [${name}] HTTP ${res.status()}`);
        }
        // Let the entrance timelines settle.
        await page.waitForTimeout(2600);
        await page.screenshot({
          path: path.join(OUT, `${slug}-${name}.png`),
          fullPage: false,
        });

        // And a full-page pass at desktop to check rhythm end to end.
        if (name === "desktop") {
          await page.evaluate(async () => {
            // Trigger every ScrollTrigger reveal before capturing full page.
            const step = window.innerHeight * 0.8;
            for (let y = 0; y < document.body.scrollHeight; y += step) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 140));
            }
            window.scrollTo(0, 0);
          });
          await page.waitForTimeout(900);
          await page.screenshot({
            path: path.join(OUT, `${slug}-full.png`),
            fullPage: true,
          });
        }
      } catch (e) {
        errors.push(`${route} [${name}] ${e.message}`);
      } finally {
        await ctx.close();
      }
    }
    console.log(`shot ${route}`);
  }

  await browser.close();

  if (errors.length) {
    console.log(`\n--- ${errors.length} issue(s) ---`);
    // De-duplicate the noisy repeats.
    [...new Set(errors)].forEach((e) => console.log(e));
  } else {
    console.log("\nno console or page errors");
  }
};

run();

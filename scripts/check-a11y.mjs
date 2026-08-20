/**
 * Guards the two ways a motion-heavy site silently breaks:
 *   1. reduced-motion users left staring at content that never reveals
 *   2. JS-disabled / pre-hydration users seeing an empty page
 *
 * Run: node scripts/check-a11y.mjs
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

const ROUTES = [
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

const measure = (page) =>
  page.evaluate(() => {
    // Anything that motion could have left hidden.
    const suspects = document.querySelectorAll(
      "h1,h2,h3,p,li,[data-fade],[data-slit]",
    );
    let hidden = 0;
    const examples = [];
    suspects.forEach((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const invisible =
        parseFloat(s.opacity) < 0.05 ||
        s.visibility === "hidden" ||
        (r.width === 0 && r.height === 0);
      // Only count things actually in the document flow.
      if (invisible && el.offsetParent !== null) {
        hidden++;
        if (examples.length < 3)
          examples.push(el.tagName + ": " + el.textContent.slice(0, 45));
      }
    });
    return { total: suspects.length, hidden, examples };
  });

const run = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  let bad = 0;

  for (const mode of ["reduce", "no-preference"]) {
    for (const route of ROUTES) {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: mode,
      });
      const page = await ctx.newPage();
      await page.goto(`${BASE}${route}`, {
        // Live client embeds keep connections open, so networkidle never fires.
        waitUntil: "load",
      });
      await page.waitForTimeout(2000);

      // Scroll-triggered reveals have not fired for below-fold content yet.
      // Walk the page first, otherwise this reports "hidden" for everything
      // that is simply still waiting its turn.
      await page.evaluate(async () => {
        const step = window.innerHeight * 0.75;
        for (let y = 0; y < document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 160));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1600);

      const r = await measure(page);
      const flag = r.hidden > 0 ? "HIDDEN" : "ok    ";
      if (r.hidden > 0) bad++;
      console.log(
        `${flag} [${mode.padEnd(13)}] ${route.padEnd(10)} ${r.hidden}/${r.total} invisible ${r.examples.join(" | ")}`,
      );

      if (mode === "reduce" && route === "/") {
        await page.screenshot({
          path: path.join(OUT, "home-reduced-motion.png"),
        });
      }
      await ctx.close();
    }
  }

  // JS off: the server-rendered page must still carry its content.
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  const text = await page.evaluate(() => document.body.innerText.length);
  console.log(`\nJS disabled: ${text} characters of body text rendered`);
  await page.screenshot({ path: path.join(OUT, "home-nojs.png") });
  await ctx.close();

  await browser.close();
  console.log(bad === 0 ? "\nPASS" : `\n${bad} route/mode combos have hidden content`);
};

run();

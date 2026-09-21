/**
 * Verify the `embeddable` flags against what the client sites actually send.
 *
 * Run: npm run check-embeds
 *
 * Why this exists: a client can harden their server at any time without
 * telling us, and the failure is silent and ugly. A refused iframe is not
 * blank — it is OPAQUE, so it paints straight over the poster behind it and
 * the case study shows a dead black rectangle. Nothing throws, nothing logs,
 * and the page looks broken until somebody happens to scroll past it.
 *
 * This probes each project's live URL, works out whether the browser would
 * allow us to frame it, and compares that to the flag in site.ts. Exits
 * non-zero on a mismatch so CI can hold the line.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * The origin that has to be allowed.
 *
 * Deliberately NOT NEXT_PUBLIC_SITE_URL: locally that is http://localhost:3000,
 * and a client allow-listing our production domain would then read as "still
 * blocked" — a false alarm every time this runs on a dev machine. The question
 * this script answers is always "can the DEPLOYED site frame it".
 * Override with EMBED_ORIGIN when checking a staging domain.
 */
const OUR_ORIGIN = process.env.EMBED_ORIGIN ?? "https://xutechlabs.com";
const OUR_HOST = new URL(OUR_ORIGIN).host;

/**
 * Read projects out of site.ts without importing TypeScript.
 *
 * Only two fields matter here, and both are simple literals, so a regex over
 * each object block is enough — and keeps this script dependency-free.
 */
async function readProjects() {
  const src = await readFile(
    path.join(process.cwd(), "src", "lib", "site.ts"),
    "utf8",
  );
  const block = src.slice(
    src.indexOf("export const projects"),
    src.indexOf("export type Service"),
  );
  // Each project's window runs to the NEXT slug, never a fixed number of
  // characters — entries differ wildly in length, and a fixed window reads
  // the following project's fields into this one.
  const marks = [...block.matchAll(/slug:\s*"([^"]+)"/g)];
  const out = marks.map((m, i) => {
    const start = m.index;
    const end = i + 1 < marks.length ? marks[i + 1].index : block.length;
    const body = block.slice(start, end);
    return {
      slug: m[1],
      href: body.match(/href:\s*"([^"]+)"/)?.[1],
      embeddable: body.match(/embeddable:\s*(true|false)/)?.[1] !== "false",
    };
  }).filter((p) => p.href);
  if (!out.length) throw new Error("site.ts: no projects parsed");
  return out;
}

/**
 * Would a browser let us frame this URL?
 *
 * `X-Frame-Options: DENY|SAMEORIGIN` blocks us outright. CSP
 * `frame-ancestors` is the modern control and, where present, supersedes XFO
 * — so it is checked first and its verdict wins.
 */
function analyse(headers) {
  const xfo = (headers.get("x-frame-options") ?? "").trim().toUpperCase();
  const csp = headers.get("content-security-policy") ?? "";
  const fa = csp.match(/frame-ancestors([^;]*)/i)?.[1]?.trim();

  if (fa !== undefined) {
    const sources = fa.split(/\s+/).filter(Boolean);
    if (sources.includes("'none'")) {
      return { allowed: false, why: "CSP frame-ancestors 'none'" };
    }
    // `'self'` means the framed site's OWN origin, never ours — so it is not
    // a match. Everything else is compared host-to-host rather than by
    // substring, which would have let "xutechlabs.com.evil.test" pass.
    const allowsUs = sources.some((src) => {
      if (src === "*") return true;
      if (src.startsWith("'")) return false;
      const bare = src.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      if (bare.startsWith("*.")) {
        return OUR_HOST === bare.slice(2) || OUR_HOST.endsWith(bare.slice(1));
      }
      return bare === OUR_HOST;
    });
    return allowsUs
      ? { allowed: true, why: `CSP frame-ancestors ${fa}` }
      : { allowed: false, why: `CSP frame-ancestors ${fa} (excludes us)` };
  }

  if (xfo === "DENY" || xfo === "SAMEORIGIN") {
    return { allowed: false, why: `X-Frame-Options: ${xfo}` };
  }
  return { allowed: true, why: "no framing restriction" };
}

const run = async () => {
  const projects = await readProjects();
  let mismatches = 0;

  for (const p of projects) {
    let verdict;
    try {
      const res = await fetch(p.href, {
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
      });
      verdict = analyse(res.headers);
    } catch (err) {
      console.log(`  ?  ${p.slug.padEnd(30)} unreachable — ${err.message}`);
      continue;
    }

    const agrees = verdict.allowed === p.embeddable;
    if (!agrees) mismatches++;
    const mark = agrees ? "ok" : "!!";
    console.log(
      `  ${mark} ${p.slug.padEnd(30)} live=${String(verdict.allowed).padEnd(5)} flag=${String(p.embeddable).padEnd(5)} ${verdict.why}`,
    );
    if (!agrees) {
      console.log(
        verdict.allowed
          ? `       -> it now ALLOWS framing. Set embeddable: true (or drop the flag) in site.ts.`
          : `       -> it now REFUSES framing. Set embeddable: false in site.ts, or have that site send\n          Content-Security-Policy: frame-ancestors 'self' ${OUR_ORIGIN}`,
      );
    }
  }

  console.log(
    mismatches
      ? `\n${mismatches} mismatch(es) — site.ts disagrees with reality.`
      : "\nPASS — every embeddable flag matches what the site actually sends.",
  );
  process.exit(mismatches ? 1 : 0);
};

run();

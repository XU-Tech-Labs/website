/**
 * Public environment. One source of truth for the site's absolute URL.
 *
 * Every canonical, Open Graph URL, sitemap entry and JSON-LD `@id` derives
 * from SITE_URL, so changing the domain is a one-line change in `.env`.
 *
 * NEXT_PUBLIC_* is inlined at build time, so this works in server and client
 * components alike — but it also means changing it requires a rebuild.
 */
const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();

/** No trailing slash, so `${SITE_URL}${path}` never doubles up. */
export const SITE_URL = (raw && raw.length > 0
  ? raw
  : "http://localhost:3000"
).replace(/\/+$/, "");

/**
 * Absolute URL for a site-relative path.
 * Metadata generally wants relative paths (Next resolves them against
 * `metadataBase`); this is for the places that require absolute — JSON-LD,
 * sitemaps and RSS.
 */
export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Guard against shipping a build that still points at localhost. */
export const IS_PLACEHOLDER_URL = SITE_URL.includes("localhost");

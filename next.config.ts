import type { NextConfig } from "next";
import { projects } from "./src/lib/site";

const isDev = process.env.NODE_ENV === "development";

/**
 * Origins the case studies embed in the device frame.
 *
 * Derived from the project data rather than hand-listed, so adding a client
 * cannot silently produce a blank embed that only shows up as a CSP violation
 * in production. Invalid URLs are dropped rather than crashing the build.
 */
const embeddedOrigins = Array.from(
  new Set(
    projects.flatMap((p) => {
      try {
        return [new URL(p.href).origin];
      } catch {
        return [];
      }
    }),
  ),
);

/**
 * Content Security Policy.
 *
 * Honest note on `script-src`: this site is fully statically generated, and a
 * nonce-based policy would force every page to render per-request, trading all
 * of the SSG benefit for a directive that Next's own inline bootstrap payload
 * still needs an allowance for. So scripts run under 'unsafe-inline' and the
 * policy earns its keep on the directives that are absolute:
 * `frame-ancestors`, `object-src`, `base-uri` and `form-action` close off
 * clickjacking, plugin injection, base-tag hijacking and form exfiltration
 * regardless of what any inline script does.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  // Tailwind and the design system set inline styles throughout.
  "style-src 'self' 'unsafe-inline'",
  // data: for the grain texture, blob: for canvas readback.
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  // Only the client sites we actually showcase may be framed by us.
  `frame-src ${embeddedOrigins.join(" ")}`,
  // Nothing may frame us.
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Legacy companion to frame-ancestors, for browsers that predate CSP3.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), interest-cohort=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // HSTS is deliberately production-only. Sending it from localhost pins
  // https for the WHOLE localhost origin in that browser, which silently
  // breaks every other project served from http://localhost.
  ...(isDev
    ? []
    : [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]),
];

const nextConfig: NextConfig = {
  // Do not advertise the framework and version to scanners.
  poweredByHeader: false,

  images: {
    // Modern formats first; the optimiser falls back per Accept header.
    formats: ["image/avif", "image/webp"],
    // No remote patterns: every image is local, so remote optimisation stays
    // switched off and cannot be abused as an open image proxy.
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },

  async redirects() {
    return [
      {
        // /services was the services page before the brand split. It is now
        // the XU Web Studios hub.
        source: "/services",
        destination: "/web-studios",
        permanent: true,
      },
      {
        // /work sat at group level, which put one brand's portfolio above the
        // other brand's existence. It belongs to XU Web Studios.
        source: "/work",
        destination: "/web-studios/work",
        permanent: true,
      },
      // NOTE: there is deliberately NO `/work/:slug` redirect.
      //
      // Two reasons. It would be pointless — the old index was a single page
      // with in-page anchors (/work#greazebook), so per-project URLs under
      // /work never existed and nothing out there links to one. And it is
      // actively harmful: the device posters are served from
      // `public/work/<slug>-<device>.webp`, so `/work/:slug` also matches
      // `/work/greazebook-desktop.webp` and redirects the image away from
      // itself. The image optimiser then fetches a redirect instead of a
      // file, fails to detect a content type, and every card on the work
      // grid 400s. Anything added here must not collide with /public.
    ];
  },
};

export default nextConfig;

import type { MetadataRoute } from "next";
import { absoluteUrl, IS_PLACEHOLDER_URL } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  // A preview build served from localhost must never invite crawlers.
  if (IS_PLACEHOLDER_URL) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}

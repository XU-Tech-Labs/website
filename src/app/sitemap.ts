import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/env";
import { posts, projects, studio } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const routes: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] =
    [
      ["/", 1, "monthly"],
      [studio.href, 0.9, "monthly"],
      [studio.workHref, 0.9, "monthly"],
      ["/ventures", 0.7, "monthly"],
      ["/about", 0.6, "yearly"],
      ["/blog", 0.6, "weekly"],
      ["/contact", 0.8, "yearly"],
    ];

  return [
    ...routes.map(([path, priority, changeFrequency]) => ({
      url: absoluteUrl(path),
      lastModified: now,
      changeFrequency,
      priority,
    })),
    // One entry per case study. These are the deep pages that actually rank
    // for "<industry> website" style queries, so they belong in the sitemap
    // rather than being reachable only through the client-side filter.
    ...projects.map((p) => ({
      url: absoluteUrl(`${studio.workHref}/${p.slug}`),
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}

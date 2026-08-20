import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { posts } from "@/lib/site";
import { formatDate, pad } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Journal",
  description:
    "Notes from shipping — engineering decisions, case write-ups and the reasoning behind how we build web platforms, 3D tools and internal systems.",
  path: "/blog",
  keywords: [
    "web development blog",
    "3D configurator engineering",
    "ERP build notes",
    "frontend motion design",
  ],
});

export default function BlogPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Journal", path: "/blog" }])} />

      <PageHero
        label="Journal"
        title="Notes from shipping."
        intro="Decisions we had to make on real projects, written up while the reasoning was still fresh."
        density={14}
        tilt={9}
      />

      <Section>
        <ul>
          {posts.map((post, i) => (
            <Reveal
              key={post.slug}
              as="li"
              delay={i * 0.05}
              className="border-t border-line last:border-b"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group flex flex-col gap-5 py-10 md:flex-row md:items-baseline md:gap-12"
              >
                <span className="type-label shrink-0">{pad(i)}</span>

                <div className="min-w-0 flex-1">
                  <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="type-label !text-signal">
                      {post.category}
                    </span>
                    <span className="type-label">{formatDate(post.date)}</span>
                    <span className="type-label">{post.readingTime}</span>
                  </div>

                  <h2 className="type-h3 text-ink-dim transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 group-hover:text-ink">
                    {post.title}
                  </h2>

                  <p className="type-body mt-4 max-w-3xl text-[0.95rem]">
                    {post.excerpt}
                  </p>
                </div>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3 w-3 shrink-0 text-ink-faint transition-all duration-700 group-hover:translate-x-1 group-hover:text-signal"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M1 8h13M9 3l5 5-5 5" />
                </svg>
              </Link>
            </Reveal>
          ))}
        </ul>
      </Section>
    </>
  );
}

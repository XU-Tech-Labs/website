import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Section from "@/components/ui/Section";
import PageHero from "@/components/layout/PageHero";
import Reveal from "@/components/motion/Reveal";
import ActionLink from "@/components/ui/ActionLink";
import JsonLd from "@/components/seo/JsonLd";
import {
  pageMetadata,
  blogPostingLd,
  breadcrumbLd,
  DEFAULT_KEYWORDS,
} from "@/lib/seo";
import { posts } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    // Editorial headlines are long; the brand suffix would only be truncated.
    absoluteTitle: true,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.date,
    keywords: [post.category.toLowerCase(), ...DEFAULT_KEYWORDS.slice(0, 6)],
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const others = posts.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <>
      <JsonLd data={blogPostingLd(slug)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Journal", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <PageHero
        label={`${post.category} · ${formatDate(post.date)} · ${post.readingTime}`}
        title={post.title}
        intro={post.excerpt}
        density={12}
        tilt={4}
      />

      <Section>
        <Reveal className="max-w-3xl">
          {/* Placeholder body: the journal is wired end to end so posts can be
              dropped in, but no article copy has been written yet. */}
          <div className="glass rounded-lg p-9">
            <p className="type-label mb-4">Draft</p>
            <p className="type-body">
              This post has not been written yet. The journal routing, metadata
              and index are in place — add the article body here, or wire this
              route to MDX or a CMS when there is content to publish.
            </p>
          </div>
        </Reveal>
      </Section>

      {others.length > 0 && (
        <Section label="Keep reading">
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
            {others.map((p) => (
              <li key={p.slug} className="bg-surface">
                <Link
                  href={`/blog/${p.slug}`}
                  className="group block h-full p-9 transition-colors duration-700 hover:bg-surface-2"
                >
                  <span className="type-label !text-signal">{p.category}</span>
                  <h2 className="type-h3 mt-4 text-ink-dim transition-colors duration-700 group-hover:text-ink">
                    {p.title}
                  </h2>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section>
        <Reveal>
          <ActionLink href="/blog" variant="ghost">
            All posts
          </ActionLink>
        </Reveal>
      </Section>
    </>
  );
}

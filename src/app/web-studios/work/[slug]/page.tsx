import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import Reveal from "@/components/motion/Reveal";
import ActionLink from "@/components/ui/ActionLink";
import DeviceShowcase from "@/components/work/DeviceShowcase";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, projectLd, breadcrumbLd } from "@/lib/seo";
import { projects, studio } from "@/lib/site";

/**
 * One case study.
 *
 * This is where the live embed lives now. On the old single-page index every
 * project mounted its own iframe of the client's site whether or not anyone
 * looked at it; here the visitor has picked this project, so exactly one
 * third-party site is ever running, and the device switcher and fullscreen
 * expand are worth their cost.
 *
 * Prerendered per project, so a growing portfolio costs build time rather
 * than request time.
 */
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/web-studios/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  return pageMetadata({
    // Client first (that is what people search), then the sector. The
    // editorial headline is long and lives in the description instead.
    title: `${project.client} — ${project.industry}`,
    description: project.summary,
    path: `${studio.workHref}/${project.slug}`,
    keywords: [
      `${project.industry} website`,
      `${project.client} case study`,
      ...project.services.map((s) => s.toLowerCase()),
      `${project.industry.toLowerCase()} software`,
    ],
  });
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/web-studios/work/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  // Wraps, so the last case study still offers somewhere to go.
  const next = projects[(index + 1) % projects.length];
  const related = projects
    .filter((p) => p.slug !== slug && p.industry === project.industry)
    .slice(0, 2);

  return (
    <>
      <JsonLd data={projectLd(slug)} />
      <JsonLd
        data={breadcrumbLd([
          { name: studio.name, path: studio.href },
          { name: "Client work", path: studio.workHref },
          {
            name: project.client,
            path: `${studio.workHref}/${project.slug}`,
          },
        ])}
      />

      <PageHero
        label={`${project.industry} · ${project.year} · ${project.timeline}`}
        title={project.client}
        intro={project.title}
        density={18}
        tilt={-7}
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            href={studio.workHref}
            className="type-label link-draw !text-signal"
          >
            ← All client work
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-px w-10 bg-line-strong sm:block"
          />
          <p className="type-label">Delivered by {studio.name}</p>
        </div>
      </PageHero>

      {/* The live site, in a device the visitor picks — or, where the client
          refuses framing, the captured posters at the same four viewports. */}
      <Section label={project.embeddable === false ? "The site" : "The live site"}>
        <DeviceShowcase
          slug={project.slug}
          url={project.href}
          client={project.client}
          embeddable={project.embeddable !== false}
        />
      </Section>

      <Section label="Overview">
        <div className="grid gap-14 md:grid-cols-[1fr_1fr]">
          <Reveal>
            <p className="type-h3 max-w-2xl text-ink">{project.summary}</p>
          </Reveal>
          <Reveal delay={0.12}>
            <dl className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
              <div className="bg-surface p-7">
                <dt className="type-label mb-3">Timeline</dt>
                <dd className="type-body text-[0.95rem] text-ink">
                  {project.timeline}
                </dd>
              </div>
              <div className="bg-surface p-7">
                <dt className="type-label mb-3">Shipped</dt>
                <dd className="type-body text-[0.95rem] text-ink">
                  {project.year}
                </dd>
              </div>
              <div className="bg-surface p-7 sm:col-span-2">
                <dt className="type-label mb-3">Services</dt>
                <dd className="flex flex-wrap gap-x-3 gap-y-1.5">
                  {project.services.map((s) => (
                    <span key={s} className="type-body text-[0.9rem]">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </Section>

      <Section label="The case">
        <div className="grid gap-10 border-t border-line pt-12 md:grid-cols-2">
          <Reveal>
            <p className="type-label mb-4">The problem</p>
            <p className="type-body text-[0.975rem]">{project.challenge}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="type-label mb-4">What we built</p>
            <p className="type-body text-[0.975rem]">{project.solution}</p>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
            {project.results.map((r) => (
              <li key={r} className="bg-surface p-7">
                <span className="type-body block text-[0.9rem] text-ink">
                  {r}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>

        {project.testimonial && (
          <Reveal className="mt-8">
            <figure className="glass rounded-lg p-9 md:p-11">
              <blockquote className="type-body text-[1.05rem] text-ink">
                &ldquo;{project.testimonial.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex flex-wrap gap-x-4 gap-y-1">
                <span className="type-label !text-signal">
                  {project.testimonial.name}
                </span>
                <span className="type-label">{project.testimonial.role}</span>
              </figcaption>
            </figure>
          </Reveal>
        )}
      </Section>

      {/* No "Built with" section. The technologies behind the work are not
          published — see the note at the top of lib/site.ts. */}
      <Section label="See it live">
        <Reveal>
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="type-label link-draw !text-signal"
          >
            Open {project.client} in a new tab ↗
          </a>
        </Reveal>
      </Section>

      <Section
        label={related.length ? "More in this industry" : "Next case study"}
        // Not the next project's name: it is already the only thing in the
        // list directly underneath, and heading + sole item reading identically
        // looks like a rendering bug.
        title={
          related.length
            ? `More ${project.industry.toLowerCase()}.`
            : "Keep going."
        }
      >
        <Reveal>
          <ul className="flex flex-wrap gap-4">
            {(related.length ? related : [next]).map((p) => (
              <li key={p.slug}>
                <Link
                  href={`${studio.workHref}/${p.slug}`}
                  className="group flex items-baseline gap-4 rounded-full border border-line px-6 py-3.5 transition-colors duration-500 hover:border-signal"
                >
                  <span className="type-h3 !text-[1.05rem] text-ink transition-colors duration-500 group-hover:text-signal">
                    {p.client}
                  </span>
                  <span className="type-label">{p.industry}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-14">
          <ActionLink href={studio.workHref} variant="ghost">
            All client work
          </ActionLink>
        </Reveal>
      </Section>
    </>
  );
}

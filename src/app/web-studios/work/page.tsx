import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import WorkGrid from "@/components/work/WorkGrid";
import ActionLink from "@/components/ui/ActionLink";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, portfolioLd, breadcrumbLd } from "@/lib/seo";
import { projects, studio, site } from "@/lib/site";

/**
 * XU Web Studios' work index.
 *
 * Lives under /web-studios rather than at the group level: this is one brand's
 * portfolio, and hanging it off the parent implied the parent was a web
 * studio with a sideline, which is not the structure.
 */
export const metadata: Metadata = pageMetadata({
  title: "Client work",
  description:
    "Live systems built by XU Web Studios for hospitality, distribution, construction and digital services — an ERP, a 3D bathroom configurator and conversion-focused sites. Every one shipped and running.",
  path: studio.workHref,
  keywords: [
    "XU Web Studios portfolio",
    "web development portfolio",
    "custom ERP case study",
    "3D product configurator case study",
    "restaurant website case study",
    "small business website examples",
  ],
});

export default function WorkPage() {
  const industries = new Set(projects.map((p) => p.industry)).size;

  return (
    <>
      <JsonLd data={portfolioLd()} />
      <JsonLd
        data={breadcrumbLd([
          { name: studio.name, path: studio.href },
          { name: "Client work", path: studio.workHref },
        ])}
      />

      <PageHero
        label={`${studio.name} — client work`}
        title="Everything here is live."
        intro="No concepts, no unbuilt pitches. Real systems running in production for real businesses. Open any case study to use the site yourself, on any device."
        density={30}
        tilt={-6}
      >
        <dl className="flex flex-wrap gap-x-14 gap-y-6">
          {[
            [String(projects.length), "Systems shipped"],
            [String(industries), "Industries served"],
            ["100%", "Code ownership retained by clients"],
          ].map(([value, label]) => (
            <div key={label}>
              <dt className="type-label mb-2">{label}</dt>
              <dd className="font-display text-3xl font-medium text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <Section>
        <WorkGrid />
      </Section>

      <Section label="Next" title="Yours could be the next one.">
        <Reveal>
          <p className="type-body mb-10 max-w-2xl">
            Every project here started with a conversation about what the
            business needed to change. That is the whole first step.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <ActionLink href="/contact">Start a project</ActionLink>
            <ActionLink href={studio.href} variant="ghost">
              What we build
            </ActionLink>
          </div>
        </Reveal>
      </Section>

      <Section label="Elsewhere at XU" title="Not looking to commission?">
        <Reveal>
          <p className="type-body mb-10 max-w-2xl">
            Everything on this page was commissioned by a single business. The
            other half of {site.name} builds the same quality of software as
            products anyone can pick up.
          </p>
          <ActionLink href="/ventures" variant="ghost">
            See the ventures
          </ActionLink>
        </Reveal>
      </Section>
    </>
  );
}

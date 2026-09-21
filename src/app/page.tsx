import Hero from "@/components/home/Hero";
import Section from "@/components/ui/Section";
import BrandLineup from "@/components/home/BrandLineup";
import ActionLink from "@/components/ui/ActionLink";
import Reveal from "@/components/motion/Reveal";
import { projects, studio, site } from "@/lib/site";

/**
 * The parent-brand home page.
 *
 * Deliberately short. This is a holding company's front door, and its whole
 * job is to explain the structure and route people to the brand they actually
 * came for. It used to carry XU Web Studios' full portfolio, six-capability
 * list, process and testimonials — which made the parent read as a web studio
 * that also had some products, rather than a company with two equal sides.
 * All of that now lives on /web-studios where it belongs.
 *
 * What stays here is only what is true of the group: the two delivery models,
 * the brands, and the record so far.
 */
export default function HomePage() {
  const industries = new Set(projects.map((p) => p.industry)).size;
  const disciplines = new Set(projects.flatMap((p) => p.services)).size;

  return (
    <>
      <Hero />

      {/* The mission leads, before any explanation of structure. A parent
          brand has to say what it is for before it says what it owns. */}
      <Section label="Mission">
        <Reveal variant="slit">
          <blockquote className="type-h2 max-w-5xl text-ink">
            &ldquo;{site.mission}&rdquo;
          </blockquote>
        </Reveal>
      </Section>

      <Section label="What we do" title="Two ways technology reaches people.">
        <div className="grid gap-14 md:grid-cols-[1fr_1fr]">
          <Reveal>
            <p className="type-h3 max-w-2xl text-ink">
              Some problems belong to one business. Others are carried by an
              entire industry. They demand different engineering, so we do
              both — and hold both to the same standard.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="space-y-6">
              <p className="type-body">
                When a problem is specific to how a business operates, it needs
                a system engineered around it: its workflows, its constraints,
                its people. Websites, applications, internal platforms,
                whatever the business actually runs on. That is {studio.name}.
              </p>
              <p className="type-body">
                When an entire sector carries the same problem, solving it one
                company at a time moves one company. It needs a platform built
                once and built properly, serving every business and every
                person in that industry. That is our ventures — each launching
                under its own brand.
              </p>
              <p className="type-body">{site.purpose}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section
        label="The brands"
        title="One company, separate names."
      >
        <Reveal>
          <p className="type-body mb-12 max-w-2xl">
            {site.name} is the parent. These two arms are what it builds
            through, and they sit at the same level as each other — neither is
            a sideline of the other, and both are engineered to the same
            standard.
          </p>
        </Reveal>
        <BrandLineup />
      </Section>

      <Section
        label="So far"
        title="The record, in production."
        aside={
          <ActionLink href={studio.workHref} variant="ghost">
            See the work
          </ActionLink>
        }
      >
        <Reveal>
          <p className="type-body mb-12 max-w-2xl">
            Every number below comes from systems running in production right
            now, open for anyone to use — not concepts, not mockups. All of it
            delivered by {studio.name}. The platforms are in build.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <dl className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
            {[
              [String(projects.length), "Systems live in production"],
              [String(industries), "Industries served"],
              [String(disciplines), "Disciplines delivered in-house"],
            ].map(([value, label]) => (
              <div key={label} className="bg-surface p-9">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <p className="font-display text-4xl font-medium text-ink">
                    {value}
                  </p>
                  <p className="type-label mt-3">{label}</p>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Section>

      <Section label="Start here" title="Which half do you need?">
        <div className="grid gap-10 md:grid-cols-2">
          <Reveal>
            <p className="type-body">
              Need software engineered around your business? That starts with
              a conversation about what it has to change.
            </p>
            <div className="mt-8">
              <ActionLink href="/contact">Start a project</ActionLink>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="type-body">
              Watching for a platform instead? The ventures page is where they
              are announced, and it states plainly what is still in build.
            </p>
            <div className="mt-8">
              <ActionLink href="/ventures" variant="ghost">
                See the ventures
              </ActionLink>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}

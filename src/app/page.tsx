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

      <Section label="What we do" title="Two ways to put software in someone's hands.">
        <div className="grid gap-14 md:grid-cols-[1fr_1fr]">
          <Reveal>
            <p className="type-h3 max-w-2xl text-ink">
              Some problems belong to one business. Some are shared by
              thousands. Those need different kinds of software, so we build
              both.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="space-y-6">
              <p className="type-body">
                A business with a problem specific to how it operates needs a
                system shaped around it — commissioned, scoped and built for
                them. That is {studio.name}.
              </p>
              <p className="type-body">
                A problem that hundreds of businesses share does not need to be
                solved hundreds of separate times. It needs one product, built
                properly, that any of them can pick up. That is our ventures —
                and each one ships under its own brand.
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
            {site.name} is the parent. It does not sell anything itself — these
            do, and they sit at the same level as each other. Neither is a
            sideline of the other.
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
            Every number below is derived from systems that are live right now
            and open to anyone — not a portfolio of concepts. All of it
            delivered by {studio.name}; the ventures are still being built.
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
              Need something built around your business? That is a
              conversation about what the software has to change.
            </p>
            <div className="mt-8">
              <ActionLink href="/contact">Start a project</ActionLink>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="type-body">
              Waiting on a product instead? The ventures page is where they get
              announced, and it stays honest about what is not ready yet.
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

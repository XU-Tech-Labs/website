import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import ProcessList from "@/components/home/ProcessList";
import Principles from "@/components/home/Principles";
import Testimonial from "@/components/home/Testimonial";
import WorkCard from "@/components/work/WorkCard";
import ActionLink from "@/components/ui/ActionLink";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, studioLd, breadcrumbLd } from "@/lib/seo";
import { services, studio, site, projects } from "@/lib/site";
import { pad } from "@/lib/utils";

/**
 * The XU Web Studios hub.
 *
 * This is the only page that sells commissioned work, and it is the brand's
 * home rather than a generic /services list. Everything specific to how this
 * brand operates — the capabilities, the process, the commitments, the client
 * testimonials, the portfolio — lives here or below here, because at group
 * level it made the parent read as a web studio with a product sideline.
 */
export const metadata: Metadata = pageMetadata({
  // Just the brand: layout's template appends " — XU Tech Labs", which is
  // the parent/child relationship stated exactly once. Anything longer here
  // renders a title with two em-dashes in it.
  title: studio.name,
  description:
    "Websites, web and mobile apps, ERPs, internal platforms and 3D product tools — engineered around your business and delivered by one team. From XU Tech Labs.",
  path: studio.href,
  keywords: [
    "XU Web Studios",
    "custom web application development",
    "3D product configurator development",
    "custom ERP development",
    "internal tools development",
    "API integration services",
    "UI UX design services",
    "mobile app development",
  ],
});

/* Three on the hub; the rest live on the work index. */
const featured = projects.slice(0, 3);

export default function WebStudiosPage() {
  return (
    <>
      <JsonLd data={studioLd()} />
      <JsonLd data={breadcrumbLd([{ name: studio.name, path: studio.href }])} />

      <PageHero
        label={`${studio.kind} — ${studio.status}`}
        title="XU Web Studios."
        intro={studio.description}
        density={22}
        tilt={5}
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <p className="type-label">A brand of {site.name}</p>
          <span
            aria-hidden="true"
            className="hidden h-px w-10 bg-line-strong sm:block"
          />
          <p className="type-label">
            {projects.length} systems live in production
          </p>
        </div>
      </PageHero>

      <Section label="What it is">
        <div className="grid gap-14 md:grid-cols-[1fr_1fr]">
          <Reveal>
            <p className="type-h3 max-w-2xl text-ink">
              Whatever software your business runs on, this is the team that
              engineers it.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="space-y-6">
              <p className="type-body">
                Websites, web and mobile applications, internal platforms,
                ERPs, real-time 3D product tools and the interface design
                around all of it — taken from the first conversation to the
                production deploy by one team. No account managers, no
                subcontractors you have never spoken to.
              </p>
              <p className="type-body">
                If your business runs on it, we engineer it to fit: your
                workflows, your constraints, your people. Not a template bent
                into shape, and not a product you have to adapt to.
              </p>
              <p className="type-body">
                XU Web Studios sits under {site.name} alongside our technology
                ventures. The two share a team and a standard; they do not
                share a client list. Nothing you pay us to build is folded
                into something we later sell.
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section label="Capabilities" title="What we take on, and how far.">
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
          {services.map((s, i) => (
            <Reveal
              key={s.id}
              as="article"
              id={s.id}
              className="edge-light group scroll-mt-32 bg-surface p-9 transition-colors duration-700 hover:bg-surface-2 md:p-12"
              delay={(i % 2) * 0.08}
            >
              <div className="flex items-baseline gap-5">
                <span className="type-label text-signal!">{pad(i)}</span>
                <h2 className="type-h3 text-ink">{s.title}</h2>
              </div>

              <p className="type-body mt-5 text-[0.975rem] text-ink">
                {s.promise}
              </p>
              <p className="type-body mt-3 text-[0.95rem]">{s.detail}</p>

              <ul className="mt-8 space-y-2.5 border-t border-line pt-6">
                {s.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-px w-4 shrink-0 bg-signal opacity-60 transition-all duration-700 group-hover:w-7 group-hover:opacity-100"
                    />
                    <span className="type-body text-[0.9rem]">{d}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section
        label="Selected work"
        title="Every capability above has shipped."
        aside={
          <ActionLink href={studio.workHref} variant="ghost">
            All client work
          </ActionLink>
        }
      >
        <Reveal>
          <p className="type-body mb-12 max-w-2xl">
            {projects.length} systems running in production for real
            businesses. Open any case study to use the live site yourself, on
            any device.
          </p>
        </Reveal>

        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <WorkCard key={p.slug} project={p} />
          ))}
        </div>
      </Section>

      <Section label="Process" title="The same five stages, every engagement.">
        <ProcessList />
      </Section>

      <Section label="Commitments" title="The terms are the same for everyone.">
        <Principles />
      </Section>

      <Section label="Clients" title="In their words.">
        <Testimonial />
      </Section>

      <Section label="Engagement" title="How pricing works.">
        <div className="grid gap-10 md:grid-cols-2">
          <Reveal>
            <p className="type-body max-w-xl">
              Scope comes out of discovery, so a quote does too. Most projects
              on the work page ran between one and eight weeks, fixed-scope and
              fixed-price. Longer platform builds run in monthly cycles you can
              stop at the end of any one.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="glass rounded-lg p-9">
              <p className="type-label mb-5">What is always included</p>
              <ul className="space-y-3">
                {[
                  "Every repository and deployment in your account",
                  "Staging URL from the first week",
                  "Direct access to the people building it",
                  "Post-launch support, not a cliff at handover",
                ].map((x) => (
                  <li key={x} className="type-body text-[0.95rem] text-ink">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16">
          <ActionLink href="/contact">Get a quote</ActionLink>
        </Reveal>
      </Section>
    </>
  );
}

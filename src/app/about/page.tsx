import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import Principles from "@/components/home/Principles";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { projects, site, studio, ventures } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "XU Tech Labs is a small software company with two sides: XU Web Studios, which builds client software end to end, and a product line of our own. One team scopes, designs, builds and deploys — and hands every client repository to the client.",
  path: "/about",
  keywords: [
    "XU Tech Labs",
    "small software company",
    "boutique web development agency",
    "software development partner",
    "who owns the code agency",
  ],
});

/* Derived from the work itself rather than asserted, so these numbers cannot
   drift away from what is actually on the site. */
const industries = new Set(projects.map((p) => p.industry)).size;
const disciplines = new Set(projects.flatMap((p) => p.services)).size;

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "About", path: "/about" }])} />

      <PageHero
        label="About"
        title="Small on purpose."
        intro="The people who scope the work build the work. That is the whole operating model, and it is why nothing gets lost between a proposal and a production deploy."
        density={18}
        tilt={-11}
      />

      <Section label="Structure" title="What sits under the name.">
        <Reveal>
          <p className="type-body mb-12 max-w-2xl">
            {site.name} is a holding brand, not a trading one. Two things
            operate underneath it, and they are kept separate so that a client
            engagement and a product launch never have to share a roadmap.
          </p>
        </Reveal>

        <dl className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
          <div className="bg-surface p-9 md:p-11">
            <dt className="type-label mb-4">
              {studio.kind} — {studio.status}
            </dt>
            <dd>
              <p className="type-h3 text-ink">{studio.name}</p>
              <p className="type-body mt-4 text-[0.95rem]">
                {studio.description}
              </p>
            </dd>
          </div>

          <div className="bg-surface p-9 md:p-11">
            <dt className="type-label mb-4">
              Products — {ventures.length === 1 ? "1 in development" : `${ventures.length} in development`}
            </dt>
            <dd>
              <p className="type-h3 text-ink">Ventures</p>
              <p className="type-body mt-4 text-[0.95rem]">
                Our own SaaS, built out of problems the client work keeps
                surfacing. Each ships under its own brand rather than this
                one, and none is announced yet.
              </p>
            </dd>
          </div>
        </dl>
      </Section>

      <Section label="How we operate">
        <div className="grid gap-14 md:grid-cols-[1fr_1fr]">
          <Reveal>
            <p className="type-h3 max-w-2xl text-ink">
              Most software goes wrong in the gaps — between the person who
              sold it, the person who designed it, and the person who has to
              make it run.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="space-y-6">
              <p className="type-body">
                We keep the team small enough that those gaps do not exist. One
                group takes a project from the first conversation to the
                production deploy and stays on afterwards. Nothing is
                translated through an account manager on the way to a
                developer, and nothing is handed to a subcontractor you have
                never spoken to.
              </p>
              <p className="type-body">
                It also means we say no to work we cannot do properly. The
                projects on this site are the complete list, not a curated
                slice of a much larger one.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
          {[
            [String(projects.length), `Systems live — ${studio.name}`],
            [String(industries), "Industries served"],
            [String(disciplines), "Disciplines delivered in-house"],
          ].map(([value, label]) => (
            <div key={label} className="bg-surface p-9">
              <p className="font-display text-4xl font-medium text-ink">
                {value}
              </p>
              <p className="type-label mt-3">{label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section label="Commitments" title="What you get, on every project.">
        <Principles />
      </Section>

      {/* This used to be a wall of technology names. Removed deliberately —
          how the work is built is not published. Disciplines are the useful
          half of that claim anyway: they say what we can take on. */}
      <Section label="Capability" title="What we take on in-house.">
        <Reveal>
          <p className="type-body mb-10 max-w-2xl">
            Not a list of everything that exists — the disciplines actually
            delivered on the systems on the work page, by this team.
          </p>
        </Reveal>
        <Reveal stagger={0.03} className="flex flex-wrap gap-2.5">
          {[...new Set(projects.flatMap((p) => p.services))].map((t) => (
            <span
              key={t}
              className="rounded-full border border-line px-5 py-2.5 text-sm text-ink-dim transition-colors duration-500 hover:border-signal hover:text-ink"
            >
              {t}
            </span>
          ))}
        </Reveal>
      </Section>

      {/* No closing CTA here on purpose — the footer already ends every page
          with "Tell us what the software has to change about your business",
          and a second near-identical ask directly above it reads as a bug. */}
    </>
  );
}

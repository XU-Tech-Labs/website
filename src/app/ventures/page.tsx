import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import ActionLink from "@/components/ui/ActionLink";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { ventures, site, studio } from "@/lib/site";
import { cn, pad } from "@/lib/utils";

/**
 * Ventures — the product side of the company.
 *
 * The framing to hold onto: these are NOT products we build for ourselves,
 * and this page must never say so. A venture is off-the-shelf software for
 * whoever shares the problem. The difference from commissioned work is reach
 * — one build serving everyone with the problem, instead of one build per
 * business that can afford to commission it.
 *
 * Nothing here is named yet, and the page says so rather than dressing an
 * empty pipeline up as a product line. An unnamed venture renders as a
 * redacted card — the shape of the thing without a fabricated name, logo or
 * screenshot. When `named` flips true in site.ts the same card carries the
 * real brand with no markup change.
 */
export const metadata: Metadata = pageMetadata({
  title: "Ventures",
  description:
    "The platform side of XU Tech Labs: technology built to serve entire industries and the people in them, not one client at a time. Each under its own brand.",
  path: "/ventures",
  keywords: [
    "XU Tech Labs ventures",
    "industry technology platform",
    "vertical SaaS platform",
    "technology platform development",
    "software product company",
  ],
});

export default function VenturesPage() {
  const unnamed = ventures.filter((v) => !v.named).length;

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Ventures", path: "/ventures" }])} />

      <PageHero
        label="Ventures — in development"
        title="Built once. To move an industry."
        intro="Custom software solves one business's problem, for that business. A platform solves a problem an entire sector carries, for everyone in it. This is the second one — and each venture launches under its own brand."
        density={20}
        tilt={-9}
      />

      <Section label="The model" title="Why build products at all.">
        <div className="grid gap-14 md:grid-cols-[1fr_1fr]">
          <Reveal>
            <p className="type-h3 max-w-2xl text-ink">
              An industry does not change because one company inside it gets
              better software. It changes when the tools change for everyone.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="space-y-6">
              <p className="type-body">
                Engineering custom systems for a living shows you an industry
                from the inside. The same structural gaps appear at company
                after company, and closing one of them per engagement moves
                one company — while the sector carries the problem unchanged.
              </p>
              <p className="type-body">
                Where the problem belongs to the industry rather than to one
                business, the answer is a platform: built once, built to the
                same standard as anything we deliver under contract, and made
                available to every organisation and every person that sector
                depends on.
              </p>
              <p className="type-body">
                That is what this side of the company is for — the same
                engineering, aimed at everyone the problem touches.
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section
        label="In the pipeline"
        title={
          unnamed === ventures.length
            ? "Not announced yet."
            : "What we are building."
        }
      >
        <Reveal>
          <p className="type-body mb-12 max-w-2xl">
            {unnamed > 0
              ? "We would rather show an empty box than a name we have not committed to. This page updates when there is something real to point at."
              : "Each of these runs as its own product, with its own brand."}
          </p>
        </Reveal>

        {/* Two columns only once there is a second venture. The gap-px +
            bg-line trick draws cell borders from the background, so an empty
            grid cell renders as a solid block rather than nothing — with one
            entry a two-column grid looks like a broken image. */}
        <ul
          className={cn(
            "grid gap-px overflow-hidden rounded-lg border border-line bg-line",
            ventures.length > 1 && "md:grid-cols-2",
          )}
        >
          {ventures.map((v, i) => (
            <Reveal
              key={v.slug}
              as="li"
              className="edge-light group bg-surface p-9 md:p-12"
              delay={(i % 2) * 0.08}
            >
              <div className="flex items-baseline gap-5">
                <span className="type-label text-signal!">{pad(i)}</span>
                <p className="type-label">
                  {v.category} — {v.status}
                </p>
              </div>

              {v.named ? (
                <h2 className="type-h3 mt-6 text-ink">{v.name}</h2>
              ) : (
                /* No invented name and no logo. The redaction bar IS the
                   statement: there is a product here, it does not have a
                   public name yet. */
                <div className="mt-6 flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="h-7 w-40 rounded-sm bg-surface-3 transition-colors duration-700 group-hover:bg-surface-2"
                  />
                  <h2 className="type-label">Name to be announced</h2>
                </div>
              )}

              <p className="type-body mt-5 text-[0.975rem] text-ink">
                {v.summary}
              </p>

              <div className="mt-8 space-y-5 border-t border-line pt-6">
                <div>
                  <p className="type-label mb-2.5">Who it is for</p>
                  <p className="type-body text-[0.925rem]">{v.audience}</p>
                </div>
                <div>
                  <p className="type-label mb-2.5">Where it came from</p>
                  <p className="type-body text-[0.925rem]">{v.origin}</p>
                </div>
              </div>

              {v.href && (
                <div className="mt-8">
                  {/* ActionLink takes a single string child so it can split
                      the label for the hover animation. */}
                  <ActionLink href={v.href} variant="ghost">
                    {`Visit ${v.name}`}
                  </ActionLink>
                </div>
              )}
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section label="Meanwhile" title="Need it built for you instead?">
        <Reveal>
          <p className="type-body mb-10 max-w-2xl">
            If the problem is specific to how your business runs, a platform
            is the wrong shape for it — that is what {studio.name} is for, and
            it is shipping now. Both sides of {site.name} are the same team.
          </p>
          <ActionLink href={studio.href}>See what we build</ActionLink>
        </Reveal>
      </Section>
    </>
  );
}

import Link from "next/link";
import Image from "next/image";
import { studio, type Project } from "@/lib/site";
import { posterFor } from "@/lib/devices";

/**
 * One project, as an index card.
 *
 * Deliberately a STATIC poster rather than the live embed. At index scale the
 * poster does the same job — "is this the kind of thing you build?" — for the
 * cost of one lazily-loaded image instead of a third-party page load. The
 * live site, the device switcher and the fullscreen expand all live on the
 * case study, where the visitor has actually chosen this project.
 *
 * A server component: nothing here needs state, so a grid of these ships no
 * JavaScript of its own no matter how long it gets.
 */

/** Matches the card's rendered width across the grid's breakpoints. */
const CARD_SIZES = "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw";

export default function WorkCard({
  project: p,
  /**
   * Heading level for the client name.
   *
   * Cards sit directly under the page <h1> on the work index, so there they
   * are level 2. On the /web-studios hub they sit under a Section whose
   * title is already an <h2>, so there they are level 3. Hard-coding either
   * one leaves a skipped level on the other page.
   */
  headingLevel = 3,
}: {
  project: Project;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article data-card className="group">
      <Link href={`${studio.workHref}/${p.slug}`} className="block">
        <div className="edge-light relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-surface-2 transition-colors duration-700 group-hover:border-line-strong">
          <Image
            src={posterFor(p.slug, "desktop")}
            alt={`${p.client} — ${p.title}`}
            fill
            loading="lazy"
            sizes={CARD_SIZES}
            className="object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            style={{
              background:
                "linear-gradient(180deg, transparent 55%, var(--fade-mid))",
            }}
          />

          <span className="type-label absolute bottom-4 left-4 z-10 rounded-full border border-line-strong bg-canvas/80 px-3.5 py-1.5 !text-[0.625rem] !text-ink opacity-0 backdrop-blur-md transition-opacity duration-700 group-hover:opacity-100">
            View case study
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <Heading className="type-h3 text-ink transition-colors duration-700 group-hover:text-signal">
            {p.client}
          </Heading>
          <span className="type-label">{p.year}</span>
        </div>

        <p className="type-label mt-2">{p.industry}</p>

        <p className="type-body mt-4 text-[0.95rem]">{p.summary}</p>
      </Link>

      {/* Services, not technologies. What the engagement covered is useful to
          a buyer; what it was built with is not published — see site.ts. */}
      <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-1.5">
        {p.services.slice(0, 3).map((t) => (
          <li key={t} className="type-label !text-ink-faint">
            {t}
          </li>
        ))}
        {p.services.length > 3 && (
          <li className="type-label !text-ink-faint">
            +{p.services.length - 3}
          </li>
        )}
      </ul>
    </article>
  );
}

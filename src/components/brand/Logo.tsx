import { MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The bare mark.
 *
 * Inherits `currentColor`, so it picks up the surrounding text colour and
 * flips with the theme for free. `aria-hidden` by default: the mark is a
 * picture of the name that always sits beside the name, so announcing it
 * would make screen readers say "XU Tech Labs" twice.
 */
export function MarkGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
      className={className}
    >
      {MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * The lockup: mark + wordmark.
 *
 * The name is deliberately spelled out next to the mark rather than replaced
 * by it. A monogram only becomes recognisable after people have already
 * learned the name, so until then the symbol has to travel with the words —
 * otherwise a first-time visitor leaves knowing the shape and not the brand.
 *
 * Typography follows the wordmark convention already on the site: the
 * initials in the display face, the rest as a spaced mono label, so the two
 * halves read as one lockup rather than two labels that happen to be adjacent.
 */
export default function Logo({
  className,
  markClassName,
  /** Hide the words below `sm`, where the bar is too tight for both. */
  responsive = false,
}: {
  className?: string;
  markClassName?: string;
  responsive?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <MarkGlyph
        className={cn(
          // Sized off the lockup's own font-size so the mark and the words
          // scale together. 1.7em puts the mark a little above cap height,
          // which is what stops a tall, narrow monogram reading as smaller
          // than the type beside it.
          "h-[1.7em] w-auto shrink-0 transition-colors duration-500",
          markClassName,
        )}
      />

      <span
        className={cn(
          "flex items-baseline gap-2",
          responsive && "hidden sm:flex",
        )}
      >
        <span className="font-display text-xl font-semibold tracking-tight text-ink">
          {site.shortName}
        </span>
        <span className="type-label transition-colors">{site.wordmark}</span>
      </span>
    </span>
  );
}

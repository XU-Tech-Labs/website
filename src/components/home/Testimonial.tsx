"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/lib/site";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";

const quoted = projects.filter((p) => p.testimonial);

/**
 * Client words, set large.
 *
 * Each quote wipes in on its own line mask as it enters, so the section reads
 * as a sequence of statements rather than a wall of praise.
 */
export default function Testimonial() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-quote]").forEach((q) => {
        gsap.fromTo(
          q.querySelectorAll("[data-quote-line]"),
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 1.15,
            ease: EASE,
            stagger: 0.09,
            scrollTrigger: { trigger: q, start: "top 84%", once: true },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="space-y-20 md:space-y-28">
      {quoted.map((p) => (
        <figure key={p.slug} data-quote className="max-w-5xl">
          <blockquote>
            <span className="line-mask">
              <span
                data-quote-line
                className="type-h3 block font-display text-ink"
              >
                &ldquo;{p.testimonial!.quote}&rdquo;
              </span>
            </span>
          </blockquote>
          <figcaption className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="type-label !text-signal">
              {p.testimonial!.name}
            </span>
            <span className="type-label">{p.testimonial!.role}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

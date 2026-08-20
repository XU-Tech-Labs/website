"use client";

import { useEffect, useRef } from "react";
import { process as steps } from "@/lib/site";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import { pad } from "@/lib/utils";

/**
 * The five stages of an engagement.
 *
 * This one IS numbered, and the numbering is load-bearing: discovery genuinely
 * precedes design, and launch genuinely comes last. A progress rail fills as
 * you scroll, so the sequence is legible from motion alone.
 */
export default function ProcessList() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-rail]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top",
          scrollTrigger: {
            trigger: el,
            start: "top 70%",
            end: "bottom 80%",
            scrub: 0.6,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
        gsap.fromTo(
          step,
          { opacity: 0, x: -22 },
          {
            opacity: 1,
            x: 0,
            duration: 0.95,
            ease: EASE,
            scrollTrigger: { trigger: step, start: "top 86%", once: true },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="relative pl-8 md:pl-16">
      {/* Rail: a hairline that fills with accent as the section is read. */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-2 bottom-2 w-px bg-line"
      />
      <div
        data-rail
        aria-hidden="true"
        className="absolute left-0 top-2 bottom-2 w-px origin-top"
        style={{
          background:
            "linear-gradient(180deg, var(--color-signal), var(--color-signal-deep))",
          transform: "scaleY(0)",
        }}
      />

      <ol>
        {steps.map((s, i) => (
          <li
            key={s.step}
            data-step
            // 16rem, not 10: the index plus "Development" at the h3 size
            // overruns a narrower column and collides with the body copy.
            className="relative grid gap-4 py-9 md:grid-cols-[16rem_1fr] md:gap-12"
          >
            <span
              aria-hidden="true"
              className="absolute -left-8 top-[2.9rem] h-px w-5 bg-line-strong md:-left-16 md:w-11"
            />
            <div className="flex items-baseline gap-4">
              <span className="type-label !text-signal">{pad(i)}</span>
              <h3 className="type-h3 text-ink">{s.step}</h3>
            </div>
            <p className="type-body max-w-2xl text-[0.975rem]">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

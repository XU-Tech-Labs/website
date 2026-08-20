"use client";

import { useEffect, useRef } from "react";
import { principles } from "@/lib/site";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";

/**
 * Three commitments, set as glass panels that lift on approach.
 *
 * Not numbered: these are simultaneous promises, not a sequence, and
 * numbering them would imply an order that does not exist.
 */
export default function Principles() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-panel]",
        { opacity: 0, y: 40, rotateX: -6 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 1.15,
          ease: EASE,
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      className="grid gap-5 md:grid-cols-3"
      style={{ perspective: "1200px" }}
    >
      {principles.map((p) => (
        <article
          key={p.title}
          data-panel
          className="glass edge-light group relative overflow-hidden rounded-lg p-8 transition-transform duration-700 hover:-translate-y-1.5 md:p-10"
          style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
        >
          {/* Cold bloom that follows the panel's own corner on hover. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
            style={{ background: "var(--glow-panel)" }}
          />
          <h3 className="type-h3 relative text-ink">{p.title}</h3>
          <p className="type-body relative mt-4 text-[0.975rem]">{p.body}</p>
        </article>
      ))}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { brands } from "@/lib/site";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import { pad } from "@/lib/utils";

/**
 * The group's brands, as two panels.
 *
 * This is the one section that has to make the parent/sub-brand structure
 * legible in a glance, so it is the only place on the home page that uses
 * full cards rather than the site's usual rows: rows read as a list of
 * things we do, and these are not things we do — they are separate names a
 * visitor might arrive already looking for.
 *
 * `status` is shown rather than hidden. A brand that is still being built
 * says so, because the alternative is a visitor clicking through expecting a
 * product and finding a page that says "in development" anyway.
 */
export default function BrandLineup() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-brand]",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.95,
          ease: EASE,
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="grid gap-6 md:grid-cols-2">
      {brands.map((b, i) => {
        const live = b.status === "Live";
        return (
          <Link
            key={b.slug}
            href={b.href}
            data-brand
            className="glass edge-light group relative flex flex-col rounded-lg p-9 transition-transform duration-700 hover:-translate-y-1.5 md:p-11"
            style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
          >
            <div className="flex items-baseline justify-between gap-6">
              <span className="type-label">
                {pad(i)} — {b.kind}
              </span>

              <span className="flex items-center gap-2.5">
                {/* Lit for what is running, hollow for what is not. One dot
                    carries the distinction that the label then names. */}
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full border transition-colors duration-700"
                  style={{
                    background: live ? "var(--color-signal)" : "transparent",
                    borderColor: live
                      ? "var(--color-signal)"
                      : "var(--color-line-strong)",
                  }}
                />
                <span className="type-label">{b.status}</span>
              </span>
            </div>

            <h3 className="type-h3 mt-8 text-ink transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
              {b.name}
            </h3>
            <p className="type-body mt-3 text-[0.975rem] text-ink">
              {b.tagline}
            </p>
            <p className="type-body mt-5 text-[0.95rem]">{b.summary}</p>

            <span className="mt-10 flex items-center gap-3 border-t border-line pt-6 type-label transition-colors duration-700 group-hover:!text-signal">
              {live ? "Explore" : "What we are building"}
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3 w-3 transition-transform duration-700 group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M1 8h13M9 3l5 5-5 5" />
              </svg>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

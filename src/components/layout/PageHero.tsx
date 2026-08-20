"use client";

import { useEffect, useRef, type ReactNode } from "react";
import SplitHeading from "@/components/motion/SplitHeading";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Inner-page hero.
 *
 * Every page opens on the same three-beat sequence — rule draws, label fades,
 * headline rises — so the site has one voice. What changes per page is the
 * ambient line field behind it: `density` and `tilt` give each section its own
 * horizon without inventing a new visual language for each one.
 */
export default function PageHero({
  label,
  title,
  intro,
  children,
  density = 26,
  tilt = -8,
}: {
  label: string;
  title: string;
  intro?: string;
  children?: ReactNode;
  density?: number;
  tilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        "[data-hero-rule]",
        { scaleX: 0 },
        { scaleX: 1, duration: 1.3, ease: EASE, transformOrigin: "left" },
      )
        .fromTo(
          "[data-hero-label]",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8, ease: EASE },
          0.15,
        )
        .fromTo(
          "[data-hero-intro]",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.9, ease: EASE },
          0.55,
        )
        .fromTo(
          "[data-hero-extra]",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.9, ease: EASE },
          0.7,
        );

      // The horizon lines drift apart on scroll — depth without parallaxing
      // the type, which would hurt legibility.
      gsap.to("[data-hero-lines]", {
        yPercent: 22,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const lines = Array.from({ length: density });

  return (
    <section
      ref={ref}
      className={cn(
        "relative overflow-hidden pt-36 md:pt-44",
        // Without a stat row underneath, the same bottom padding leaves a dead
        // band above the fold. Let the hero close up when there is nothing else.
        children ? "pb-20 md:pb-28" : "pb-14 md:pb-20",
      )}
      style={{ paddingInline: "var(--shell)" }}
    >
      {/* Ambient horizon: hairlines whose spacing eases outward. */}
      <div
        data-hero-lines
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{ transform: `rotate(${tilt}deg) scale(1.6)` }}
      >
        {lines.map((_, i) => {
          const t = i / (density - 1);
          const eased = t * t;
          return (
            <span
              key={i}
              className="absolute left-0 right-0 h-px"
              style={{
                top: `${eased * 100}%`,
                background:
                  "linear-gradient(90deg, transparent, var(--color-line-strong) 26%, var(--glow-rule) 50%, var(--color-line-strong) 74%, transparent)",
                opacity: 0.22 + t * 0.78,
              }}
            />
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(90% 60% at 50% 0%, var(--glow-soft), transparent 65%)",
        }}
      />

      <div className="mx-auto max-w-[120rem]">
        <div
          data-hero-rule
          className="rule mb-8 w-full"
          style={{ transform: "scaleX(0)" }}
        />
        <p data-hero-label className="type-label mb-10">
          {label}
        </p>

        <SplitHeading
          as="h1"
          text={title}
          immediate
          delay={0.25}
          className="type-hero max-w-[18ch] text-ink"
        />

        {intro && (
          <p
            data-hero-intro
            className="type-body mt-10 max-w-2xl text-balance"
          >
            {intro}
          </p>
        )}

        {children && (
          <div data-hero-extra className="mt-12">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import RefractionField from "@/components/webgl/RefractionField";
import ActionLink from "@/components/ui/ActionLink";
import SplitHeading from "@/components/motion/SplitHeading";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import { site, studio } from "@/lib/site";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.15 })
        .fromTo(
          "[data-hero-eyebrow]",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.9, ease: EASE },
        )
        .fromTo(
          "[data-hero-sub]",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, ease: EASE },
          0.75,
        )
        .fromTo(
          "[data-hero-cta]",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, ease: EASE },
          0.9,
        )
        .fromTo(
          "[data-hero-meta]",
          { opacity: 0 },
          { opacity: 1, duration: 1.2, ease: "none", stagger: 0.08 },
          1.05,
        );

      // The whole hero lifts and dims as the next section takes over.
      gsap.to("[data-hero-content]", {
        yPercent: -14,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      // Bottom-aligned, but with the nav's height reserved at the top.
      // Without that reservation the hero still measures 100svh while its
      // content is taller — and because the content is justified to the END,
      // the overflow escapes UPWARDS and slides under the fixed header.
      // Measured at 390px: the eyebrow sat at y=0, behind a 72px bar.
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-[calc(var(--nav-h)+1.5rem)] pb-14"
      style={{ paddingInline: "var(--shell)" }}
    >
      <RefractionField className="absolute inset-0 -z-10" />

      {/* Grade the bottom so type never sits on a live, moving field. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3"
        style={{
          background:
            "linear-gradient(180deg, transparent, var(--fade-mid) 55%, var(--color-canvas))",
        }}
      />

      <div data-hero-content className="mx-auto w-full max-w-[120rem]">
        <p data-hero-eyebrow className="type-label mb-8">
          {site.name} — software company, remote, shipping worldwide
        </p>

        <SplitHeading
          as="h1"
          text="We build the systems businesses run on."
          immediate
          delay={0.3}
          className="type-hero max-w-[15ch] text-ink"
        />

        {/*
          xl, not lg. Side-by-side at 1024 left the buttons ~300px, which wrapped
          "XU Web Studios" onto two lines inside its own pill. The copy keeps the
          full measure and the CTAs stay stacked beneath it until 1280, where
          both genuinely fit.
        */}
        <div className="mt-12 flex flex-col gap-10 xl:flex-row xl:items-end xl:justify-between">
          <p data-hero-sub className="type-body max-w-xl text-balance">
            {studio.name} builds systems commissioned by a single business.
            Our ventures build products that anyone with the same problem can
            pick up. Same team, same standard — the difference is how many
            people a build reaches.
          </p>

          <div data-hero-cta className="flex shrink-0 flex-wrap items-center gap-4">
            <ActionLink href={studio.href}>XU Web Studios</ActionLink>
            <ActionLink href="/ventures" variant="ghost">
              Our ventures
            </ActionLink>
          </div>
        </div>

        <div className="rule mt-14 mb-6" />

        <div className="flex flex-wrap gap-x-12 gap-y-3">
          {[
            "Web Studios — built for one business",
            "Ventures — built for many",
            "One team behind both",
          ].map((m) => (
            <p key={m} data-hero-meta className="type-label">
              {m}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

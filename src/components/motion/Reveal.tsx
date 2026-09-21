"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, EASE, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Anchor target, e.g. /web-studios#platform. */
  id?: string;
  /** "slit" opens a light gap; "fade" lifts into place. */
  variant?: "slit" | "fade";
  delay?: number;
  /** Stagger direct children instead of animating the wrapper as one block. */
  stagger?: number;
};

/**
 * The house reveal. Content arrives through a widening light slit — the
 * refraction idea applied to layout rather than pixels.
 *
 * Initial state lives in CSS (`[data-slit]` / `[data-fade]`) so the reveal is
 * armed before first paint rather than flashing in and snapping back.
 *
 * Those rules are scoped to `html.motion` — see lib/motion.ts. That scoping
 * is what keeps the hidden state safe: without it, any failure of the client
 * JS leaves this content invisible permanently, at full height.
 */
export default function Reveal({
  children,
  className,
  as: Tag = "div",
  id,
  variant = "fade",
  delay = 0,
  stagger,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      gsap.set(el, { clipPath: "none", opacity: 1, y: 0 });
      gsap.set(el.children, { clipPath: "none", opacity: 1, y: 0 });
      return;
    }

    const targets = stagger ? Array.from(el.children) : el;

    const ctx = gsap.context(() => {
      const from =
        variant === "slit"
          ? { clipPath: "inset(0 0 100% 0)" }
          : { opacity: 0, y: 24 };
      const to =
        variant === "slit"
          ? { clipPath: "inset(0 0 0% 0)" }
          : { opacity: 1, y: 0 };

      gsap.fromTo(targets, from, {
        ...to,
        duration: variant === "slit" ? 1.2 : 0.95,
        ease: EASE,
        delay,
        stagger: stagger ?? 0,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [variant, delay, stagger]);

  const dataAttr =
    variant === "slit" && !stagger
      ? { "data-slit": "" }
      : !stagger
        ? { "data-fade": "" }
        : {};

  return (
    <Tag ref={ref} id={id} className={cn(className)} {...dataAttr}>
      {children}
    </Tag>
  );
}

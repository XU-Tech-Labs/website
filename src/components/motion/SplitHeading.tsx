"use client";

import { useEffect, useRef, type ElementType } from "react";
import {
  gsap,
  EASE,
  splitChars,
  prefersReducedMotion,
} from "@/lib/gsap";
import { cn } from "@/lib/utils";

type Props = {
  text: string;
  className?: string;
  as?: ElementType;
  delay?: number;
  /** Fire on mount (hero) rather than on scroll. */
  immediate?: boolean;
};

/**
 * Per-character rise. The characters are the only thing that moves — the
 * headline itself never slides, which keeps it feeling set rather than swept.
 *
 * The real string stays on `aria-label`, so assistive tech reads one heading
 * and not a stream of single letters.
 */
export default function SplitHeading({
  text,
  className,
  as: Tag = "h2",
  delay = 0,
  immediate = false,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;

    const chars = splitChars(el);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          ease: EASE,
          delay,
          stagger: { each: 0.016, from: "start" },
          ...(immediate
            ? {}
            : {
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
              }),
        },
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, immediate]);

  return (
    <Tag ref={ref} className={cn("line-mask", className)}>
      {text}
    </Tag>
  );
}

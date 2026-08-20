"use client";

import { useEffect, useState } from "react";
import { scrollToTop } from "@/lib/lenis";
import { cn } from "@/lib/utils";

/**
 * Return to top.
 *
 * Appears only once returning is actually a chore — one and a half viewports
 * down — so it never sits there competing with content on a short page. The
 * ring reads scroll depth, which on mobile is the only progress cue there is.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(window.scrollY > window.innerHeight * 1.5);
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const r = 21;
  const circumference = 2 * Math.PI * r;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      // Hidden from the tab order while invisible, so keyboard users never
      // land on a control they cannot see.
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        "group fixed bottom-6 right-6 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-line-strong bg-canvas/80 backdrop-blur-md transition-all duration-500 hover:border-signal md:bottom-8 md:right-8",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
      )}
      style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
    >
      <span className="sr-only">Back to top</span>

      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="absolute inset-0 h-full w-full -rotate-90"
      >
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-line"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-signal transition-[stroke-dashoffset] duration-200"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: circumference * (1 - progress),
          }}
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="relative h-3.5 w-3.5 text-ink transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:text-signal"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M8 14V3M3 8l5-5 5 5" />
      </svg>
    </button>
  );
}

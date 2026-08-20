"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registration is idempotent in GSAP, but the module-level guard keeps it to
// a single call across every client component that imports this.
let registered = false;
if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

/** Single source for easing so motion feels like one system, not many. */
export const EASE = "expo.out";
export const EASE_IO = "power4.inOut";

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Split an element's text into per-character spans for staggered motion,
 * keeping the original string available to screen readers.
 *
 * GSAP ships SplitText, but rolling this keeps the dependency surface small
 * and lets us guarantee the a11y fallback.
 */
export function splitChars(el: HTMLElement) {
  const original = el.textContent ?? "";
  if (el.dataset.split === "done") {
    return Array.from(el.querySelectorAll<HTMLElement>("[data-char]"));
  }

  const words = original.split(" ");
  el.setAttribute("aria-label", original);
  el.dataset.split = "done";
  el.textContent = "";

  const chars: HTMLElement[] = [];

  words.forEach((word, wi) => {
    const wordEl = document.createElement("span");
    wordEl.style.display = "inline-block";
    wordEl.style.whiteSpace = "nowrap";
    wordEl.setAttribute("aria-hidden", "true");

    Array.from(word).forEach((ch) => {
      const span = document.createElement("span");
      span.dataset.char = "";
      span.textContent = ch;
      wordEl.appendChild(span);
      chars.push(span);
    });

    el.appendChild(wordEl);
    if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
  });

  return chars;
}

export { gsap, ScrollTrigger };

import type Lenis from "lenis";

/**
 * Module-level handle on the single Lenis instance.
 *
 * A modal must stop page scrolling underneath it. `overflow: hidden` on body
 * is not enough here — Lenis drives scroll with transforms of its own and will
 * happily keep going, so it has to be told to stop.
 */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function lockScroll() {
  instance?.stop();
}

export function unlockScroll() {
  instance?.start();
}

/**
 * Smooth return to the top.
 *
 * Falls back to native scrolling when Lenis is absent — which is the case
 * under prefers-reduced-motion, where `behavior: "auto"` is also the correct
 * answer rather than a long animated glide.
 */
export function scrollToTop() {
  if (instance) {
    instance.scrollTo(0, { duration: 1.2 });
    return;
  }
  window.scrollTo({ top: 0, behavior: "auto" });
}

/**
 * Bring an element into view, centred.
 *
 * Needed whenever a tall block is replaced by a much shorter one: the page
 * suddenly gets shorter under the visitor, and on a phone that can leave them
 * looking at blank space where the form used to be, with the confirmation
 * off screen entirely.
 *
 * Goes through Lenis when it is driving, because a native scroll is fought by
 * its own transform loop and lands in the wrong place.
 */
export function scrollIntoView(el: HTMLElement) {
  if (instance) {
    instance.scrollTo(el, { duration: 0.9, offset: -120 });
    return;
  }
  // No Lenis means reduced motion, where an instant jump is also the right
  // behaviour rather than a long glide.
  el.scrollIntoView({ block: "center", behavior: "auto" });
}

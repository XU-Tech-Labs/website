/**
 * The motion gate.
 *
 * Reveal animations start from a hidden state — `opacity: 0` for fades, a
 * closed `clip-path` for slits. That state HAS to be set before first paint,
 * or every section flashes in at full opacity and then jumps back to hidden
 * when GSAP takes over.
 *
 * The trap is that a hidden-by-default CSS rule is only safe if something is
 * guaranteed to un-hide it. It is not: if the client JS never finishes — a
 * chunk that failed to load, an error during hydration, an extension blocking
 * a script — those sections stay invisible forever while still occupying
 * their full height. The page renders as a correct-looking hero followed by
 * enormous blank bands, with no error anywhere to explain it.
 *
 * So the hidden state is gated behind `html.motion`, and this script is the
 * only thing that adds it:
 *
 *   - no JavaScript at all  -> class never added -> everything visible
 *   - reduced motion        -> class never added -> everything visible
 *   - JS runs but the app later dies -> the failsafe below strips the class
 *   - normal                -> the providers set `data-motion-ready`, which
 *                              cancels the failsafe, and GSAP drives reveals
 */

/** How long to wait for the app to prove it is alive before un-hiding. */
export const MOTION_FAILSAFE_MS = 4000;

/**
 * Runs in <head>, before first paint.
 *
 * Deliberately tiny and dependency-free — it is render-blocking on every page
 * load. The `matchMedia` guard means reduced-motion users never get the
 * hidden state at all, rather than getting it and relying on JS to undo it.
 */
export const MOTION_INIT_SCRIPT = `(function(){try{var d=document.documentElement;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("motion");window.setTimeout(function(){if(!d.hasAttribute("data-motion-ready"))d.classList.remove("motion")},${MOTION_FAILSAFE_MS})}catch(e){}})();`;

/**
 * Tell the failsafe the app is alive.
 *
 * Called from the provider that owns motion, as early as its effect runs —
 * which is proof that React hydrated and our client code is executing. After
 * this the hidden state is GSAP's responsibility, which is the only thing
 * that can animate it away.
 */
export function markMotionReady() {
  document.documentElement.setAttribute("data-motion-ready", "");
}

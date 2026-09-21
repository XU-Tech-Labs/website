"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { setLenis, resetScroll } from "@/lib/lenis";
import { markMotionReady } from "@/lib/motion";

/**
 * Momentum scrolling, driven from GSAP's ticker so Lenis and ScrollTrigger
 * advance on the same frame. Running them on separate loops is what produces
 * the classic one-frame lag between pinned elements and the page.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // First thing, before any early return: reaching here proves React
    // hydrated and our client code is running, so the un-hide failsafe in
    // lib/motion.ts can stand down and let GSAP own the reveals.
    markMotionReady();

    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.15,
      // Expo-out curve: fast pickup, long settle. Matches --ease-out-expo.
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.9,
      touchMultiplier: 1.6,
      // Native scrolling on touch — momentum there is already good and
      // hijacking it costs more than it gains.
      smoothWheel: true,
      autoRaf: false,
    });

    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Lenis owns the scroll position, so a native hash jump fights it and
    // lands in the wrong place. Route in-page anchors through Lenis instead.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const anchor = (e.target as HTMLElement)?.closest?.("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("#") || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      // Clear the fixed header, matching the scroll-mt-28 on jump targets.
      lenis.scrollTo(target as HTMLElement, { offset: -112, duration: 1.1 });
      history.replaceState(null, "", href);
      // Keyboard users must land on the target, not back at the top.
      (target as HTMLElement).setAttribute("tabindex", "-1");
      (target as HTMLElement).focus({ preventScroll: true });
    };

    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Route changes must reset scroll position and re-measure every trigger,
  // otherwise triggers keep the previous page's coordinates.
  useEffect(() => {
    // A hash target owns where the page lands, so do not fight it. `pathname`
    // does not change on hash-only navigation, so this only guards the case
    // of arriving at /page#anchor directly.
    if (!window.location.hash) resetScroll();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return <>{children}</>;
}

"use client";

import { useCallback, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { applyTheme, readTheme, DEFAULT_THEME, type Theme } from "@/lib/theme";

/**
 * Light/dark switch.
 *
 * A two-state control, so it is a `switch` rather than a pair of radios or a
 * three-way menu: there is no "system" option to represent, because light is
 * the brand default and dark is an explicit opt-in (see lib/theme.ts).
 *
 * The source of truth is `document.documentElement`, not React state — the
 * head script writes it before React exists, and it has to stay authoritative.
 * `useSyncExternalStore` is the supported way to read that: it renders the
 * server snapshot during hydration, then swaps to the real value, so there is
 * no mount effect calling setState and no hydration mismatch. It also means
 * the control tracks the attribute if anything else ever changes it.
 */

/** Re-read whenever the attribute the head script and `applyTheme` both write. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

/** The server has no document; light is what it rendered. */
const getServerSnapshot = (): Theme => DEFAULT_THEME;

export default function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, readTheme, getServerSnapshot);
  const isDark = theme === "dark";

  const toggle = useCallback(() => {
    applyTheme(isDark ? "light" : "dark");
  }, [isDark]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark theme"
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink-dim transition-colors duration-500 hover:border-signal hover:text-signal",
        className,
      )}
      style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
    >
      {/* Both icons are always mounted and driven by transform/opacity, so the
          swap animates. Conditional rendering would pop. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="absolute h-[15px] w-[15px] transition-all duration-700"
        style={{
          opacity: isDark ? 0 : 1,
          transform: isDark ? "rotate(-70deg) scale(0.5)" : "none",
          transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 1.8v2.4M12 19.8v2.4M4.0 4.0l1.7 1.7M18.3 18.3l1.7 1.7M1.8 12h2.4M19.8 12h2.4M4.0 20.0l1.7-1.7M18.3 5.7l1.7-1.7" />
      </svg>

      {/* Moon — the same aperture, closed. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute h-[15px] w-[15px] transition-all duration-700"
        style={{
          opacity: isDark ? 1 : 0,
          transform: isDark ? "none" : "rotate(70deg) scale(0.5)",
          transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" />
      </svg>
    </button>
  );
}

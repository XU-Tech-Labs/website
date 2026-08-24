"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Logo from "@/components/brand/Logo";
import { lockScroll, unlockScroll } from "@/lib/lenis";

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const [progress, setProgress] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  // The bar tightens and frosts once you leave the hero, and carries a
  // progress hairline — these pages are long, and knowing how much is left is
  // the cheapest orientation cue there is.
  useEffect(() => {
    const onScroll = () => {
      setCondensed(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Route change closes the menu. Links also close it directly on click,
  // because tapping the page you are already on does not change `pathname`
  // and would otherwise leave the menu sitting open.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    // Lenis drives scrolling, so body overflow alone does not hold it. Set
    // both: overflow covers the reduced-motion case where Lenis never starts.
    if (open) {
      lockScroll();
      document.body.style.overflow = "hidden";
    } else {
      unlockScroll();
      document.body.style.overflow = "";
    }
    return () => {
      unlockScroll();
      document.body.style.overflow = "";
    };
  }, [open]);

  // Links stagger in through the same light-slit language as the page reveals.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !open || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-mobile-link]",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          ease: EASE,
          stagger: 0.055,
          delay: 0.08,
        },
      );
    }, panel);
    return () => ctx.revert();
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          condensed && !open
            ? "border-b border-line bg-canvas/70 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent",
        )}
        style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
      >
        <div
          className="mx-auto flex items-center justify-between"
          style={{
            paddingInline: "var(--shell)",
            height: "var(--nav-h)",
            maxWidth: "120rem",
          }}
        >
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="group relative z-10 flex items-center"
            aria-label={`${site.name} — home`}
          >
            <Logo
              responsive
              markClassName="text-ink group-hover:text-signal"
              className="[&_.type-label]:group-hover:text-signal"
            />
          </Link>

          {/*
            lg, not md. Six links plus the lockup and the right-hand cluster
            need ~1030px before they stop competing; at md the cluster wanted
            772px inside a 691px bar. The gap opens back up at xl where there
            is genuinely room for it.
          */}
          <nav
            className="hidden items-center gap-6 lg:flex xl:gap-9"
            aria-label="Primary"
          >
            {nav.map((item) => {
              // Prefix matching keeps the parent lit on child routes, but "/"
              // is a prefix of everything so it has to match exactly.
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "type-label link-draw !text-[0.7rem] transition-colors",
                    active ? "!text-signal" : "hover:!text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />

            <Link
              href="/contact"
              className="hidden rounded-full border border-line-strong px-5 py-2 type-label !text-[0.7rem] !text-ink transition-colors duration-500 hover:border-signal hover:!text-signal sm:block"
            >
              Start a project
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="relative z-10 flex h-10 w-10 flex-col items-center justify-center gap-[5px] lg:hidden"
            >
              <span className="sr-only">
                {open ? "Close menu" : "Open menu"}
              </span>
              <span
                className={cn(
                  "h-px w-5 bg-ink transition-transform duration-500",
                  open && "translate-y-[3px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "h-px w-5 bg-ink transition-transform duration-500",
                  open && "-translate-y-[3px] -rotate-45",
                )}
              />
            </button>
          </div>
        </div>

        {/* Reading progress. Hidden from assistive tech — it duplicates
            information the scrollbar already conveys non-visually. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-signal transition-opacity duration-500"
          style={{
            transform: `scaleX(${progress})`,
            opacity: condensed && !open ? 0.9 : 0,
          }}
        />
      </header>

      {/*
        Deliberately a SIBLING of <header>, not a child.

        Once scrolled, the header carries `backdrop-blur`, and a
        backdrop-filter makes an element the containing block for any `fixed`
        descendant. As a child, this panel's `inset-0` resolved against the
        72px header box instead of the viewport — it collapsed into the bar and
        spilled out of it. Measured: 844px tall at the top of the page, 72px
        once condensed. Outside the header there is no filtered ancestor, so
        `fixed` means the viewport again.
      */}
      <div
        id="mobile-nav"
        ref={panelRef}
        className={cn(
          "fixed inset-0 z-40 flex flex-col overflow-y-auto bg-canvas/97 backdrop-blur-2xl transition-opacity duration-500 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        style={{
          paddingInline: "var(--shell)",
          paddingTop: "calc(var(--nav-h) + 2rem)",
          paddingBottom: "2.5rem",
        }}
        aria-hidden={!open}
      >
        <nav className="flex flex-col gap-1" aria-label="Mobile">
          {nav.map((item, i) => (
            <span key={item.href} className="line-mask">
              <Link
                data-mobile-link
                href={item.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="type-h2 block py-2 text-ink"
              >
                <span className="type-label mr-4 align-middle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {item.label}
              </Link>
            </span>
          ))}
        </nav>

        <div className="mt-auto pt-10">
          <div className="rule mb-6" />
          <div className="flex flex-col gap-3">
            <a
              href={`mailto:${site.email}`}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="type-label link-draw !text-signal"
            >
              {site.email}
            </a>
            <a
              href={`tel:${site.phone}`}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="type-label link-draw"
            >
              {site.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

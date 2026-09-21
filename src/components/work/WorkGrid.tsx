"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/lib/site";
import WorkCard from "./WorkCard";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * The work index, built to survive a portfolio that keeps growing.
 *
 * The previous version rendered every project in full on one page — each with
 * a live <iframe> of the client's site running inside a device frame. That is
 * fine at five projects and impossible at a few hundred: every entry costs a
 * third-party page load, and the only way to reach the last one is to scroll
 * past all of the others.
 *
 * So the index does three things instead:
 *   1. shows a STATIC poster per project (the same capture the device frame
 *      uses as its own poster), lazily loaded — no third-party embeds here
 *      at all, so cost per card is one image;
 *   2. filters, because past ~30 entries browsing stops working and people
 *      arrive looking for "someone who has done a restaurant before";
 *   3. renders in batches, so the initial DOM is bounded no matter how long
 *      the list gets.
 *
 * The live embed, the device switcher and the fullscreen expand all still
 * exist — they moved to the case study, where the visitor has actually chosen
 * that project and the cost is worth paying.
 */

/** How many cards to add per "Load more". Two full rows on a wide screen. */
const BATCH = 12;

export default function WorkGrid() {
  const [industry, setIndustry] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(BATCH);
  const gridRef = useRef<HTMLDivElement>(null);

  /* Industries come from the data, so a new project with a new industry adds
     its own filter without anyone maintaining a list. */
  const industries = useMemo(
    () => ["All", ...[...new Set(projects.map((p) => p.industry))].sort()],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (industry !== "All" && p.industry !== industry) return false;
      if (!q) return true;
      // Deliberately no technology terms in the corpus — the site does not
      // publish them, so searching for one must not quietly reveal it.
      return [p.client, p.title, p.summary, p.industry, ...p.services]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [industry, query]);

  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  /* Narrowing the list resets the window, otherwise a new filter inherits a
     large `visible` from the previous one and dumps everything at once.

     Done in the handlers rather than an effect on [industry, query]: this is
     a consequence of a user action, not state that needs synchronising after
     the fact, and an effect would render the over-long list first and then
     immediately re-render to trim it. */
  function chooseIndustry(name: string) {
    setIndustry(name);
    setVisible(BATCH);
  }

  function search(value: string) {
    setQuery(value);
    setVisible(BATCH);
  }

  function clearFilters() {
    setIndustry("All");
    setQuery("");
    setVisible(BATCH);
  }

  useEffect(() => {
    const el = gridRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-card]:not([data-revealed])",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: EASE,
          stagger: 0.05,
          // Marked so a "Load more" only animates the newly added cards
          // rather than replaying the whole grid.
          onStart() {
            (this.targets() as HTMLElement[]).forEach((t) =>
              t.setAttribute("data-revealed", ""),
            );
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [shown.length]);

  return (
    <div>
      {/* ---------------- Controls ---------------- */}
      <div className="mb-12 flex flex-col gap-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label htmlFor="work-search" className="type-label mb-3 block">
              Search the work
            </label>
            <input
              id="work-search"
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Client, industry, or service"
              className="w-full max-w-md border-b border-line bg-transparent pb-3 text-ink outline-none transition-colors duration-500 placeholder:text-ink-faint focus:border-signal"
            />
          </div>

          {/* Live region: filtering with no feedback leaves screen-reader
              users unaware the list underneath them changed. */}
          <p aria-live="polite" className="type-label shrink-0">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"}
            {industry !== "All" && ` — ${industry}`}
          </p>
        </div>

        <div>
          <p className="type-label mb-4">Filter by industry</p>
          <ul className="flex flex-wrap gap-2.5">
            {industries.map((name) => {
              const active = name === industry;
              return (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseIndustry(name)}
                    className={cn(
                      "rounded-full border px-4 py-2.5 text-sm transition-colors duration-500",
                      active
                        ? "border-signal text-ink"
                        : "border-line text-ink-dim hover:border-line-strong hover:text-ink",
                    )}
                  >
                    {name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* ---------------- Grid ---------------- */}
      {shown.length === 0 ? (
        <div className="border-t border-line py-20">
          <p className="type-h3 text-ink">Nothing matches that.</p>
          <p className="type-body mt-4 max-w-lg">
            Try a different industry, or clear the search — the whole list is
            only {projects.length}{" "}
            {projects.length === 1 ? "project" : "projects"} long.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-8 type-label link-draw !text-signal"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div
          ref={gridRef}
          className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          {shown.map((p) => (
            <WorkCard key={p.slug} project={p} headingLevel={2} />
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div className="mt-16 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => setVisible((v) => v + BATCH)}
            className="rounded-full border border-line-strong px-7 py-3.5 type-label !text-ink transition-colors duration-500 hover:border-signal hover:!text-signal"
          >
            Load {Math.min(remaining, BATCH)} more
          </button>
          <p className="type-label">
            Showing {shown.length} of {filtered.length}
          </p>
        </div>
      )}
    </div>
  );
}

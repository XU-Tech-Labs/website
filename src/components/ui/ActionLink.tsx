"use client";

import Link from "next/link";
import Magnetic from "@/components/motion/Magnetic";
import { cn } from "@/lib/utils";

/**
 * Primary action. The label slides up and out while a duplicate slides in
 * from below — the same "arrives through a slit" language as the reveals,
 * at component scale.
 */
export default function ActionLink({
  href,
  children,
  variant = "solid",
  className,
  external,
}: {
  href: string;
  children: string;
  variant?: "solid" | "ghost";
  className?: string;
  external?: boolean;
}) {
  const inner = (
    <span
      className={cn(
        "group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-7 py-3.5 transition-colors duration-500",
        variant === "solid"
          ? "bg-signal text-canvas hover:bg-ink"
          : "border border-line-strong text-ink hover:border-signal",
        className,
      )}
      style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
    >
      <span className="relative block overflow-hidden">
        <span className="block text-sm font-medium transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full text-sm font-medium transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="h-3 w-3 transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M1 8h13M9 3l5 5-5 5" />
      </svg>
    </span>
  );

  return (
    <Magnetic strength={0.22}>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <Link href={href}>{inner}</Link>
      )}
    </Magnetic>
  );
}

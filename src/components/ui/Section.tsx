import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Reveal from "@/components/motion/Reveal";

/**
 * One spacing rhythm for the whole site. Sections own their vertical space;
 * nothing inside a section sets its own top margin against the section edge,
 * which is where competing-margin bugs usually start.
 */
export default function Section({
  label,
  title,
  children,
  className,
  id,
  aside,
}: {
  label?: string;
  title?: string;
  children: ReactNode;
  className?: string;
  id?: string;
  aside?: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn("relative py-24 md:py-36", className)}
      style={{ paddingInline: "var(--shell)" }}
    >
      <div className="mx-auto max-w-[120rem]">
        {(label || title) && (
          <Reveal variant="slit" className="mb-16 md:mb-24">
            <div className="rule mb-8" />
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                {label && <p className="type-label mb-6">{label}</p>}
                {title && (
                  <h2 className="type-h2 max-w-[20ch] text-ink">{title}</h2>
                )}
              </div>
              {aside && <div className="shrink-0">{aside}</div>}
            </div>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

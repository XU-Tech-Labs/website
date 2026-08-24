import Link from "next/link";
import { nav, site, brands } from "@/lib/site";
import Reveal from "@/components/motion/Reveal";
import ActionLink from "@/components/ui/ActionLink";
import { MarkGlyph } from "@/components/brand/Logo";

/**
 * The footer is where the brand structure gets stated plainly.
 *
 * A visitor who skimmed the home page and landed deep in the site still ends
 * every page here, so the "Brands" column exists specifically to answer
 * "what is XU Tech Labs and how does XU Web Studios relate to it" without
 * requiring a trip back to /.
 */
export default function SiteFooter() {
  return (
    <footer
      className="relative overflow-hidden border-t border-line bg-surface"
      style={{ paddingInline: "var(--shell)" }}
    >
      <div className="mx-auto max-w-[120rem] py-24 md:py-32">
        <Reveal variant="slit">
          <p className="type-label mb-8">Start a project</p>
          <p className="type-h2 max-w-4xl text-ink">
            Tell us what the software has to change about your business.
          </p>
        </Reveal>

        <Reveal className="mt-10" delay={0.15}>
          <ActionLink href="/contact">Get in touch</ActionLink>
        </Reveal>

        <div className="rule mt-20 mb-12" />

        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-sm">
            <p className="flex items-center gap-3 font-display text-lg font-semibold text-ink">
              <MarkGlyph className="h-[1.4em] w-auto shrink-0" />
              {site.name}
            </p>
            <p className="type-body mt-3 text-sm">{site.description}</p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <nav aria-label="Brands">
              <p className="type-label mb-5">Brands</p>
              <ul className="space-y-3">
                {brands.map((b) => (
                  <li key={b.slug}>
                    <Link
                      href={b.href}
                      className="link-draw text-sm text-ink-dim transition-colors hover:text-ink"
                    >
                      {b.name}
                    </Link>
                    {/* The status is the point of this column — a brand that
                        is not shipping yet should say so here too. */}
                    {b.status !== "Live" && (
                      <span className="type-label ml-2 align-middle">
                        {b.status}
                      </span>
                    )}

                    {/* A brand's own pages nest under it, so the hierarchy the
                        site is built on is visible in the footer too. */}
                    {b.children.length > 0 && (
                      <ul className="mt-3 space-y-3 border-l border-line pl-4">
                        {b.children.map((c) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              className="link-draw text-sm text-ink-dim transition-colors hover:text-ink"
                            >
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Footer">
              <p className="type-label mb-5">Pages</p>
              <ul className="space-y-3">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="link-draw text-sm text-ink-dim transition-colors hover:text-ink"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="type-label mb-5">Contact</p>
              <ul className="space-y-3">
                <li>
                  <a
                    href={`mailto:${site.email}`}
                    className="link-draw text-sm text-ink-dim transition-colors hover:text-ink"
                  >
                    {site.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${site.phone}`}
                    className="link-draw text-sm text-ink-dim transition-colors hover:text-ink"
                  >
                    {site.phoneDisplay}
                  </a>
                </li>
              </ul>

              {/* Rendered only when there are real profile URLs. It previously
                  linked bare github.com / linkedin.com homepages, which are
                  dead ends for a visitor and a false identity claim in
                  `sameAs` for a crawler. */}
              {site.socials.length > 0 && (
                <>
                  <p className="type-label mt-8 mb-5">Elsewhere</p>
                  <ul className="space-y-3">
                    {site.socials.map((s) => (
                      <li key={s.label}>
                        <a
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-draw text-sm text-ink-dim transition-colors hover:text-ink"
                        >
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-4 sm:flex-row">
          <p className="type-label">
            © {new Date().getFullYear()} {site.name}
          </p>
          <p className="type-label">Built in-house</p>
        </div>
      </div>
    </footer>
  );
}

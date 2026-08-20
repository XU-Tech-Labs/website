import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Section from "@/components/ui/Section";
import ContactForm from "@/components/contact/ContactForm";
import Reveal from "@/components/motion/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { site, studio, process as steps } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Tell us what the software has to change about your business. Project enquiries go to XU Web Studios, the services division of XU Tech Labs. Fixed scope, fixed price, reply within one working day.",
  path: "/contact",
  keywords: [
    "hire web development studio",
    "request a web development quote",
    "custom software quote",
  ],
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Contact", path: "/contact" }])} />

      <PageHero
        label="Contact"
        title="Start with the problem."
        intro="Not a spec, not a wireframe — just what the business needs to be different once this is live. Scope comes out of that conversation."
        density={16}
        tilt={7}
      />

      <Section>
        {/* items-start matters: the default `stretch` made the short
            success panel grow to the full height of the aside column beside
            it, so a two-line confirmation occupied as much screen as the
            whole form it replaced. */}
        <div className="grid items-start gap-16 lg:grid-cols-[1.35fr_1fr] lg:gap-24">
          <ContactForm />

          <aside className="space-y-12">
            <Reveal>
              <p className="type-label mb-5">Who picks this up</p>
              <p className="type-body text-[0.95rem]">
                Project enquiries go to {studio.name}, the services division
                of {site.name}. Press, partnership or anything about the
                ventures reaches the same inbox — just say so in the message.
              </p>
            </Reveal>

            <div className="rule" />

            <Reveal delay={0.04}>
              <p className="type-label mb-5">Rather talk first?</p>
              {/* `tel:` must carry E.164; the grouped form is for reading.
                  Both come from site.ts so they cannot drift apart. */}
              <a
                href={`tel:${site.phone}`}
                className="type-h3 link-draw text-ink"
              >
                {site.phoneDisplay}
              </a>
              <p className="type-body mt-4 text-[0.95rem]">
                Call or message. No pitch deck — we will tell you plainly if we
                are the wrong fit for it.
              </p>
            </Reveal>

            <div className="rule" />

            <Reveal delay={0.08}>
              <p className="type-label mb-5">Email</p>
              <a href={`mailto:${site.email}`} className="link-draw text-ink">
                {site.email}
              </a>
            </Reveal>

            <div className="rule" />

            <Reveal delay={0.16}>
              <p className="type-label mb-6">What happens next</p>
              <ol className="space-y-5">
                {steps.slice(0, 3).map((s, i) => (
                  <li key={s.step} className="flex gap-4">
                    <span className="type-label !text-signal">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="type-body text-[0.925rem]">
                      {i === 0
                        ? "We read it properly and reply within one working day."
                        : i === 1
                          ? "A short call to work out what the software actually has to do."
                          : "A fixed scope and a fixed price, in writing."}
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </aside>
        </div>
      </Section>
    </>
  );
}

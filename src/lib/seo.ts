import type { Metadata } from "next";
import { absoluteUrl } from "./env";
import { site, studio, projects, services, posts } from "./site";

/**
 * SEO helpers.
 *
 * Two rules hold everywhere:
 *   1. Metadata paths stay RELATIVE. Next resolves them against
 *      `metadataBase`, so the domain is defined once in env and nowhere else.
 *   2. JSON-LD uses ABSOLUTE urls, because the spec requires resolvable @ids.
 */

/**
 * Terms real buyers actually type. Deliberately problem- and stack-shaped
 * rather than a list of adjectives — "custom ERP development" is a search
 * someone makes; "innovative solutions" is not.
 */
export const DEFAULT_KEYWORDS = [
  "XU Tech Labs",
  "XU Web Studios",
  "technology company",
  "software development company Philippines",
  "custom software development",
  "custom web application development",
  "web design and development company",
  "3D product configurator development",
  "custom ERP development",
  "internal business software development",
  "inventory management system development",
  "hospitality website development",
  "business web development",
  "UI UX design agency",
  "mobile app development company",
  "industry technology platforms",
];

type PageMeta = {
  title: string;
  /**
   * Skip the " — XU Tech Labs" suffix the layout template appends.
   *
   * For an article the headline IS the title, and it is already long; adding
   * 15 characters of brand only pushes the end of the headline past where
   * Google truncates. The brand is still on the OG title and in the JSON-LD.
   */
  absoluteTitle?: boolean;
  description: string;
  /** Site-relative, e.g. "/web-studios/work". */
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
};

/**
 * The generated card from app/opengraph-image.tsx.
 *
 * It has to be named explicitly. Next only auto-attaches the file-convention
 * image when a route does not declare its own `openGraph` object — and every
 * page here declares one to set a canonical URL, which silently dropped the
 * image on all of them. Verified: og:image was null on /work, /web-studios and
 * the blog posts until this was added.
 */
const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name} — ${site.tagline}`,
};

export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  keywords,
  type = "website",
  publishedTime,
}: PageMeta): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords?.length ? keywords : DEFAULT_KEYWORDS,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title: `${title} — ${site.name}`,
      description,
      siteName: site.name,
      locale: "en_US",
      images: [OG_IMAGE],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${site.name}`,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/* ------------------------------------------------------------------
   JSON-LD
   ------------------------------------------------------------------ */

const ORG_ID = absoluteUrl("/#organization");
const STUDIO_ID = absoluteUrl("/web-studios#organization");
const SITE_ID = absoluteUrl("/#website");

/**
 * The parent. XU Tech Labs is an `Organization` rather than a
 * `ProfessionalService` because it does not itself sell a service — its
 * divisions do. `subOrganization` is what ties the graph together, and it is
 * the reason /web-studios emits its own node with a matching
 * `parentOrganization` back-reference.
 */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.name,
    alternateName: site.shortName,
    url: absoluteUrl("/"),
    email: site.email,
    telephone: site.phone,
    description: site.description,
    // Remote company: areaServed rather than a street address, which would be
    // invented. A fabricated PostalAddress is worse than none.
    areaServed: "Worldwide",
    knowsAbout: DEFAULT_KEYWORDS,
    // Omitted entirely rather than emitted empty: `sameAs: []` is noise, and
    // the placeholder homepages that used to be here were an identity claim
    // for the wrong sites. Add real profiles in site.socials to restore it.
    ...(site.socials.length
      ? { sameAs: site.socials.map((s) => s.href) }
      : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: site.email,
        telephone: site.phone,
        areaServed: "Worldwide",
        availableLanguage: ["en"],
      },
    ],
    subOrganization: [{ "@id": STUDIO_ID }],
  };
}

/**
 * The services division. This is the node that actually carries the offer
 * catalogue, because XU Web Studios is what a buyer engages — search engines
 * should attach "who provides this service" to the sub-brand, not the parent.
 */
export function studioLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": STUDIO_ID,
    name: studio.name,
    url: absoluteUrl(studio.href),
    email: site.email,
    telephone: site.phone,
    description: studio.description,
    areaServed: "Worldwide",
    parentOrganization: { "@id": ORG_ID },
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: s.title,
        description: s.promise,
        serviceType: s.title,
        provider: { "@id": STUDIO_ID },
        areaServed: "Worldwide",
      },
    })),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    url: absoluteUrl("/"),
    name: site.name,
    description: site.description,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** The work index as a list of delivered projects. */
export function portfolioLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    // Credited to the brand, not the parent: XU Web Studios built these.
    name: `${studio.name} — client work`,
    itemListElement: projects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      // Points at OUR case study, not the client's live site. The live URL is
      // on the case study node itself as `sameAs`, which is the honest
      // relationship: we made it, they own it.
      url: absoluteUrl(`${studio.workHref}/${p.slug}`),
      name: `${p.client} — ${p.title}`,
    })),
  };
}

/** A single case study. */
export function projectLd(slug: string) {
  const p = projects.find((x) => x.slug === slug);
  if (!p) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": absoluteUrl(`${studio.workHref}/${p.slug}#project`),
    name: `${p.client} — ${p.title}`,
    description: p.summary,
    url: absoluteUrl(`${studio.workHref}/${p.slug}`),
    sameAs: p.href,
    dateCreated: p.year,
    creator: { "@id": STUDIO_ID },
    about: p.industry,
    keywords: [...p.services, p.industry].join(", "),
    isPartOf: { "@id": SITE_ID },
  };
}

export function blogPostingLd(slug: string) {
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    inLanguage: "en",
  };
}

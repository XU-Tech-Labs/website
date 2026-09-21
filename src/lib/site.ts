/**
 * Single source of truth for site content.
 *
 * Client work, testimonials and timelines below are taken from the live
 * client sites — they are real and verified.
 *
 * DO NOT reintroduce a `stack` field or name specific technologies, vendors
 * or infrastructure anywhere in this file. That is a deliberate business
 * decision, not an oversight: how the work is built is not public. Describe
 * outcomes and capabilities instead. Everything here ships to the browser, so
 * "hidden but still in the data" is not hidden.
 *
 * NOTE: an earlier version of this site carried About-page numbers that read
 * as unedited template placeholders (40+ staff, 150+ products, Fortune 500
 * clients, a six-person leadership team of names that appear nowhere else).
 * Those are NOT reproduced here. Anything still unverified is collected in
 * `NEEDS_INPUT` at the bottom so it is impossible to ship by accident.
 */
import { SITE_URL } from "./env";

/* ==================================================================
   BRAND ARCHITECTURE

   XU Tech Labs is the parent. It owns this site, the domain, the
   contact routes and the visual system. It does not itself sell
   anything — its brands do, and they sit at the SAME level as each
   other:

     XU Web Studios   custom     engineered for one business
     <ventures>       platforms  built to serve an industry      (building)

   The distinction is REACH, not ambition. One is engineered around a
   single business because the problem is theirs alone; the other is
   built as a platform because an entire sector shares it. Both are held
   to the same standard.

   Never describe ventures as software we build "for ourselves" — they
   are built for the industries, businesses and people who share the
   problem, and reach is the entire point of the model.

   TONE: write with authority. This company is not positioned as small,
   scrappy or selective-by-necessity, and nothing here should hedge,
   apologise or volunteer a limitation. State what is true, plainly and
   with confidence. Never claim capability, scale or a track record that
   cannot be evidenced — confidence is not invention, and a boast that
   does not survive checking is the fastest way to lose the trust this
   copy exists to earn.

   Every sub-brand is data, never hard-coded markup, so adding the next
   one is an object in this file rather than a new set of pages. The
   rule the whole site follows: client work and services live under
   XU Web Studios; products live under their own brands; the company,
   journal and contact routes belong to XU Tech Labs.
   ================================================================== */

/** The parent. `site` is the identity every page's metadata resolves to. */
export const site = {
  name: "XU Tech Labs",
  shortName: "XU",
  /** Second half of the wordmark lockup, set beside `shortName`. */
  wordmark: "Tech Labs",
  tagline: "Technology company",
  description:
    "XU Tech Labs builds technology two ways: custom software engineered for a single business, and platforms built to serve entire industries. One standard across both.",
  /**
   * The mission. Rendered verbatim on the home page and the About page, so
   * it reads identically everywhere — a mission that gets paraphrased per
   * page is not a mission.
   */
  mission:
    "To revolutionise industries through technology, and to put real value in the hands of the businesses and people they serve.",
  /** Why both models exist. Stated once, rendered on the home page. */
  purpose:
    "Industries do not move because a single company gets better software. They move when the tools change for everyone in them. That is why we build both ways — engineered around one business when the problem is theirs alone, and built as a platform when the whole sector shares it.",
  /** Never hard-code the domain — see src/lib/env.ts. */
  url: SITE_URL,
  /**
   * The PUBLIC address. Shown on the site, in the JSON-LD, and used as the
   * Reply-To on the acknowledgement the enquirer receives.
   *
   * An alias, not the mailbox itself: enquiries are delivered to the personal
   * inbox via CONTACT_TO_EMAIL, which is server-side config and never
   * rendered. That keeps the personal address off every public page and out
   * of enquirer-facing mail, while both still land in the same place.
   */
  email: "hello@xutechlabs.com",
  /** E.164 — the only form `tel:` links and schema.org should ever carry. */
  phone: "+639945266314",
  /** Grouped the way a Philippine mobile number is actually read aloud. */
  phoneDisplay: "+63 994 526 6314",
  /**
   * Empty until real profile URLs exist.
   *
   * This previously held https://github.com / https://linkedin.com — bare
   * homepages, not profiles. They rendered as dead "Elsewhere" links and,
   * worse, went into the organisation's `sameAs`, which tells search engines
   * "this company IS github.com". An empty array is strictly better than a
   * wrong identity claim; the footer column hides itself when this is empty.
   */
  socials: [] as { label: string; href: string }[],
} as const;

/**
 * The commissioned-software brand. Everything under /web-studios — including
 * the client work — belongs to it, so the attribution is written once here.
 */
export const studio = {
  slug: "web-studios",
  name: "XU Web Studios",
  wordmark: "Web Studios",
  parent: site.name,
  href: "/web-studios",
  workHref: "/web-studios/work",
  kind: "Custom software",
  status: "Live",
  tagline: "Engineered around your business",
  description:
    "The custom-software arm of XU Tech Labs. Websites, web and mobile applications, internal platforms, ERPs and real-time 3D product tools — whatever software a business runs on, engineered to fit it exactly and delivered by the team that scoped it.",
  summary:
    "Websites, applications and internal systems engineered around how a business actually works — delivered end to end, owned outright by the client.",
} as const;

/* ------------------------------------------------------------------
   Ventures — products, each with its own brand.

   These are not internal tools and not side projects. They are
   technology platforms built to serve an entire industry and the
   people in it, which is what separates them from custom work: a
   venture is built once and reaches everyone, instead of being rebuilt
   one client at a time.

   Nothing here is named yet. Entries stay deliberately unnamed rather
   than carrying a working title that would leak as if it were the real
   thing; `named: false` is what the UI keys off to render a redacted
   card. Filling one in is setting the fields and flipping `named`.
   ------------------------------------------------------------------ */

export type Venture = {
  slug: string;
  /** The public brand. Empty until announced — never a placeholder name. */
  name: string;
  named: boolean;
  status: "In development" | "Private beta" | "Live";
  category: string;
  /** What it does, in one line. Safe to show before the name exists. */
  summary: string;
  /** Who it is for, and what it changes for them. */
  audience: string;
  /** The problem it came out of. */
  origin: string;
  href?: string;
};

export const ventures: Venture[] = [
  {
    slug: "venture-01",
    name: "",
    named: false,
    status: "In development",
    category: "Industry platform",
    summary:
      "A platform for a problem we have solved repeatedly, one business at a time, and that an entire sector carries.",
    audience:
      "Built for the businesses, organisations and end users across that industry — including everyone who needs the capability but was never going to commission a bespoke system for it.",
    origin:
      "Custom work shows you an industry from the inside. The same structural gaps appear at company after company, and solving them one engagement at a time moves one business. Built once as a platform, the same work moves the sector.",
  },
];

/**
 * The lineup, for the group-level rundown on the home page and in the footer.
 * Order is not a ranking — these are siblings under the parent.
 */
export const brands = [
  {
    slug: studio.slug,
    name: studio.name,
    kind: studio.kind,
    status: studio.status,
    tagline: studio.tagline,
    summary: studio.summary,
    href: studio.href,
    /* Surfaced in the footer. Work left the primary nav when it moved under
       this brand, so the footer is where it stays discoverable from anywhere. */
    children: [{ label: "Client work", href: studio.workHref }],
  },
  {
    slug: "ventures",
    name: "Ventures",
    kind: "Technology platforms",
    status: "In development",
    tagline: "Built to move an industry",
    summary:
      "Technology platforms and systems built to serve entire industries and the people in them — not one client at a time. Each launches under its own brand.",
    href: "/ventures",
    children: [],
  },
] as const;

export const nav = [
  // Home is listed explicitly: relying on the wordmark alone is a convention
  // designers know and visitors routinely miss.
  //
  // Work is deliberately NOT here. It belongs to XU Web Studios, and putting
  // it at group level put one brand's portfolio above the other brand's
  // existence. It is reachable from /web-studios, from the footer, and from
  // every case study's breadcrumb.
  { label: "Home", href: "/" },
  { label: "Web Studios", href: studio.href },
  { label: "Ventures", href: "/ventures" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

/* ------------------------------------------------------------------
   Client work — every entry links to a live, shipped site.
   Ordered newest first; `year` is the ship year.
   ------------------------------------------------------------------ */

export type Project = {
  slug: string;
  client: string;
  title: string;
  summary: string;
  industry: string;
  year: string;
  timeline: string;
  href: string;
  services: string[];
  /**
   * Whether the live site permits being framed.
   *
   * Defaults to true. Set false when a client's server sends
   * `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'` — the browser
   * then refuses to render the embed, and because the refused frame is
   * opaque it paints a black rectangle straight over the poster behind it.
   * The showcase reads this and shows the captured posters instead, which
   * still demonstrate the responsive design at all four viewports.
   *
   * Verify with `npm run check-embeds` rather than by eye.
   */
  embeddable?: boolean;
  challenge: string;
  solution: string;
  results: string[];
  testimonial?: { quote: string; name: string; role: string };
};

export const projects: Project[] = [
  {
    slug: "home-bar-chicago",
    client: "HOME Bar Chicago",
    title: "A neighbourhood venue that fills its own calendar",
    summary:
      "Sports bar, live music room and golf-simulator venue in Arlington Heights, trading since 2012. The site had to sell an in-person experience and take the booking without a phone call.",
    industry: "Hospitality & entertainment",
    year: "2026",
    timeline: "4 weeks",
    href: "https://www.homebarchicago.com/",
    services: ["Web design", "Web development", "Integrations", "Local SEO"],
    challenge:
      "A venue with eight golf simulators, eight billiards tables, live bands and UFC nights was flattening into one undifferentiated page. Guests could not see what a given night actually looked like, and every reservation cost the floor staff a phone call.",
    solution:
      "A venue-first site built around what changes: an events calendar, a full food and drink menu, a gallery that carries the room's atmosphere, and online booking wired straight into the reservation flow. Built to rank for the local searches that actually convert.",
    results: [
      "Reservations taken online, off the phone",
      "Events, menus and gallery editable without a developer",
      "Built to be found in local search",
    ],
  },
  {
    slug: "greazebook",
    client: "GreazeBook",
    title: "Five disconnected systems, folded into one ERP",
    summary:
      "A lightweight ERP for oil and lubricants distributors — real-time inventory, POS, accounting, role-based access and order management in a single dashboard.",
    industry: "Oil & lubricants distribution",
    year: "2026",
    timeline: "8 weeks",
    href: "https://www.greazebook.com",
    services: ["Product design", "Platform engineering", "Real-time systems"],
    challenge:
      "Inventory, accounting, sales and orders each lived in a separate system. Stock records drifted out of true, workflows were manual, and nobody could see the state of the business without stitching exports together by hand.",
    solution:
      "One platform with five integrated modules. Stock moves propagate in real time, so a sale on the POS is visible in inventory and accounting the moment it lands. Role-based access keeps floor staff, accounting and ownership in the same system without stepping on each other.",
    results: [
      "5 integrated modules replacing fragmented tooling",
      "Real-time inventory shared across POS, accounting and orders",
      "100% web-based — no desktop install per branch",
    ],
    testimonial: {
      quote:
        "GreazeBook has significantly improved the way we manage our operations. Everything from inventory and sales to accounting is now connected in one place.",
      name: "Xyron Uy",
      role: "Owner, GreazeBook",
    },
  },
  {
    slug: "me-construction-renovations",
    client: "M&E Construction & Renovations",
    title: "Let customers stand inside the renovation before they buy it",
    summary:
      "An interactive 3D bathroom configurator: enter a fully rendered room, browse products, place them in the scene, and save the design to email.",
    industry: "Construction & renovation",
    year: "2026",
    timeline: "6 weeks",
    href: "https://home.meconstructionrenovations.com/en",
    services: ["UI/UX design", "3D tool development", "Web development"],
    challenge:
      "A brochure site was failing to convert. Renovation is a high-consideration purchase and customers could not picture the outcome, so the decision stalled at exactly the point where the business needed it to move.",
    solution:
      "A real-time 3D configurator that runs in the browser with nothing to install. Customers walk into a rendered bathroom, swap fixtures and finishes from the live product catalogue, and place items directly into the scene. Finished designs are saved against an email so the conversation continues after the tab closes.",
    results: [
      "Interactive 3D configurator shipped in 6 weeks",
      "Improved conversion from browsing to enquiry",
      "Self-serve campaign and subscriber management",
    ],
    testimonial: {
      quote:
        "Everything we want and need was provided, even exceeded our expectations. The design tool is very useful for prospect clients.",
      name: "Marc Nussbaum",
      role: "Owner, M&E Construction & Renovations",
    },
  },
  {
    slug: "globex-solutions",
    client: "GlobeX Solutions",
    title: "From referral-only to a front door that sells",
    summary:
      "A digital services agency with no online presence at all. Brand identity and a conversion-focused site, shipped in three weeks.",
    industry: "Digital services",
    year: "2026",
    timeline: "3 weeks",
    href: "https://www.globexagency.us",
    services: ["Brand identity", "Web design", "Web development"],
    challenge:
      "The business ran entirely on referrals and direct outreach. With nothing to point a prospect at, every conversation started from zero credibility.",
    solution:
      "A brand identity and a responsive site that states the offering plainly and routes interest into a single enquiry form — positioning them as a partner worth trusting rather than a vendor worth pricing.",
    results: [
      "Shipped inside a 3-week window",
      "Fully responsive across devices",
      "Deployed and actively managed",
    ],
    testimonial: {
      quote:
        "I'm very happy with the website. The design looks great and everything works perfectly.",
      name: "Christine Gonzales",
      role: "Founder & CEO, GlobeX Solutions",
    },
  },
  {
    slug: "globex-vaspire",
    client: "GlobeXVAspire",
    title: "A virtual assistant agency, made legible in a week",
    summary:
      "A portfolio site that shows what the agency actually does and turns interest into an enquiry — built and live in seven days.",
    industry: "Virtual assistant services",
    year: "2026",
    timeline: "1 week",
    href: "https://globexvaspire-website.vercel.app/",
    services: ["Web design", "Web development", "Responsive design"],
    challenge:
      "No dedicated online presence, so the agency could not demonstrate capability or convert the interest it was already generating.",
    solution:
      "A clean, fast portfolio site presenting services, company background and contact routes — enough credibility to make the first conversation easy.",
    results: [
      "Live inside a 1-week timeline",
      "Fully responsive",
      "Deployed with ongoing management",
    ],
    testimonial: {
      quote:
        "The website exceeded our expectations. It presents our agency professionally and gives potential clients confidence in our services.",
      name: "Christine Gonzales",
      role: "Founder & CEO, GlobeXVAspire",
    },
  },
];

/* ------------------------------------------------------------------
   Services
   ------------------------------------------------------------------ */

export type Service = {
  id: string;
  title: string;
  promise: string;
  detail: string;
  deliverables: string[];
};

export const services: Service[] = [
  {
    id: "web",
    title: "Web development",
    promise: "Web applications built to scale with your business.",
    detail:
      "The core of what we do. Applications that stay fast under real traffic, cheap to run, and stable enough that nobody has to babysit them.",
    deliverables: [
      "Custom web application development",
      "Progressive web apps",
      "E-commerce platforms",
    ],
  },
  {
    id: "3d",
    title: "3D & interactive",
    promise: "Product experiences customers can move through, not just look at.",
    detail:
      "Real-time configurators and visualisers for products where seeing it is the difference between a maybe and a deposit. Runs in the browser, on a mid-range phone, with nothing to install.",
    deliverables: [
      "Product configurators",
      "Real-time 3D scenes on the web",
      "Smooth performance on everyday phones",
    ],
  },
  {
    id: "platform",
    title: "Internal platforms",
    promise: "Connect your systems and automate the workflows between them.",
    detail:
      "ERPs, dashboards and back-office tools that replace the spreadsheet layer. Real-time where it matters, role-based so the whole company can live in one system.",
    deliverables: [
      "API design and documentation",
      "Third-party service integration",
      "Automated, event-driven workflows",
    ],
  },
  {
    id: "design",
    title: "UI/UX design",
    promise: "Research-driven design that delights users and drives conversions.",
    detail:
      "Interface design that starts from the job the product has to do. Design systems that survive contact with a codebase.",
    deliverables: [
      "User research & personas",
      "Wireframing & prototyping",
      "Design systems & style guides",
    ],
  },
  {
    id: "mobile",
    title: "Mobile apps",
    promise: "High-performance mobile experiences on any platform.",
    detail:
      "Native and cross-platform builds, taken through store review and launch rather than handed over at the repo.",
    deliverables: [
      "iOS & Android native apps",
      "One build across both platforms where it fits",
      "App store optimisation & launch",
    ],
  },
  {
    id: "cloud",
    title: "Cloud & QA",
    promise: "Infrastructure that scales, releases that hold.",
    detail:
      "Cloud architecture and the testing discipline behind it. The unglamorous half of shipping, which is the half that decides whether it stays up.",
    deliverables: [
      "Cloud architecture and scaling",
      "Automated release pipelines",
      "Automated, performance and security testing",
    ],
  },
];

/* The process is a genuine sequence, so it earns its numbering. */
export const process = [
  {
    step: "Discovery",
    body: "We work out what the software has to change about the business. Scope follows from that, not the other way round.",
  },
  {
    step: "Design",
    body: "Interface and system design in parallel, so what gets drawn is what can actually be built in the timeline.",
  },
  {
    step: "Development",
    body: "Built in visible increments against a staging URL you can open at any point.",
  },
  {
    step: "Testing",
    body: "Automated coverage, real-device checks, load and security passes before anything touches production.",
  },
  {
    step: "Launch",
    body: "Deployed, monitored and handed over with the code in your account. We stay on for what comes after.",
  },
];

export const principles = [
  {
    title: "You own the code",
    body: "Every repository, every deployment, every credential sits in your account from day one. There is no version of this where leaving us is expensive.",
  },
  {
    title: "No handoffs, no middlemen",
    body: "The people who scope the work build the work. You talk directly to the engineers responsible for what ships, start to finish.",
  },
  {
    title: "End to end",
    body: "Discovery, design, build, launch and the maintenance after it — one team accountable for the whole line, from the first conversation to the system running in production.",
  },
];

/* ------------------------------------------------------------------
   Journal
   ------------------------------------------------------------------ */

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readingTime: string;
  category: string;
};

export const posts: Post[] = [
  {
    slug: "3d-configurators-that-sell",
    title: "What a 3D configurator has to do before it is worth building",
    excerpt:
      "Real-time product tools convert when they remove a specific doubt. Notes from shipping a bathroom configurator that had to run on a six-year-old phone.",
    date: "2026-07-22",
    readingTime: "8 min",
    category: "Engineering",
  },
  {
    slug: "erp-in-eight-weeks",
    title: "Building an ERP in eight weeks without cutting the parts that matter",
    excerpt:
      "Five modules, one real-time inventory model, and the scoping decisions that kept a distribution platform shippable inside two months.",
    date: "2026-06-14",
    readingTime: "11 min",
    category: "Case notes",
  },
  {
    slug: "motion-that-earns-its-place",
    title: "Motion that earns its place",
    excerpt:
      "Most interface animation is decoration with a performance cost. A working test for whether a transition is carrying information or just moving pixels.",
    date: "2026-05-30",
    readingTime: "6 min",
    category: "Design",
  },
  {
    slug: "local-business-search",
    title: "Why local businesses lose the search they should win",
    excerpt:
      "Fast pages, structured data and the boring fundamentals that decide whether a venue shows up when someone two suburbs away goes looking.",
    date: "2026-05-02",
    readingTime: "7 min",
    category: "Growth",
  },
];

/* ------------------------------------------------------------------
   Confirm before launch — deliberately not rendered anywhere.
   ------------------------------------------------------------------ */

export const NEEDS_INPUT = [
  // --- Group ---
  "Founding year — the old site said 2016; confirm before putting it on About.",
  "Team size and structure — the old site's '40+ globally' looks like template copy.",
  "Products shipped / users served — '150+ products, millions of users' is unverified.",
  "Set NEXT_PUBLIC_SITE_URL=https://xutechlabs.com in the production environment before the first deploy — canonicals, Open Graph URLs, the sitemap and JSON-LD all derive from it.",
  "Social profile URLs — `site.socials` is intentionally empty. Add real profile URLs (not bare homepages) to bring the footer column and the JSON-LD sameAs back.",
  "Set MAIL_API_KEY, CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL in the production environment, and verify xutechlabs.com with the email provider (SPF + DKIM). Until then /api/contact answers 503 and the form correctly reports failure instead of losing enquiries.",
  "Send one real test enquiry after deploying, and confirm both the notification and the auto-reply arrive and are not filtered as spam.",
  "CONTACT_FROM_EMAIL must be a REAL, MONITORED mailbox. It shipped as noreply@xutechlabs.com, which does not exist, so enquirers replying to their acknowledgement got 'address not found'. Now the hello@ alias.",
  "DNS — add an SPF record on the ROOT domain: `v=spf1 include:_spf.google.com ~all`. It is currently missing entirely, so every reply you send from Gmail evaluates as SPF 'none'. Do NOT add Resend here; Resend's return path is on send.xutechlabs.com, which has its own SPF.",
  "DNS — add DMARC at _dmarc.xutechlabs.com: `v=DMARC1; p=none; rua=mailto:hello@xutechlabs.com; fo=1`. Start at p=none (monitor only, changes no delivery), then tighten to quarantine and reject once reports show only your own senders passing.",
  "Headshots, names and roles for anyone who should appear on About.",
  // --- Brand architecture ---
  "Legal entity name — is 'XU Tech Labs' the registered company, or a trading name over something else? Affects the JSON-LD legalName and the footer copyright line.",
  "Whether XU Web Studios keeps its own domain, or lives only at /web-studios under the parent.",
  // --- Ventures ---
  "Venture 01: product name, category and one-line summary. Until `named` is true it renders as an unnamed card.",
  "Venture 01: confirm the `audience` line — who it is for is the claim that separates a product from commissioned work, so it should be specific rather than 'businesses'.",
  "Venture 01: target ship window, and whether you want a waitlist or notify-me capture on /ventures.",
  "Any further ventures — each is one object in the `ventures` array.",
  // --- Client sites ---
  "M&E Construction allows framing from https://xutechlabs.com and www, but NOT from localhost — so its embed is refused during local development and the device shows a black frame while the status line still says 'Live site'. Production is unaffected. To make it work locally too, add http://localhost:3000 to that site's frame-ancestors list. Run `npm run check-embeds` after any change.",
];

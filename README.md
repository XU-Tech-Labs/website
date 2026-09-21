# XU Tech Labs

The website for XU Tech Labs — the parent company — and the brands under it.

## Brand architecture

XU Tech Labs is a holding brand. It owns the site, the domain and the contact
routes, and it does not sell anything itself. Its brands do:

| Brand | Model | Status | Route |
| --- | --- | --- | --- |
| **XU Web Studios** | Commissioned — built for one business | Live | `/web-studios` |
| **Ventures** | Products — built for many, each separately branded | In development | `/ventures` |

The two are **siblings, not a main act and a sideline**. What separates them is
the delivery model, not who benefits: one is commissioned by a single business
and shaped to it, the other is off-the-shelf software for anyone who shares the
problem. Reach is the entire point of the product model.

> Never describe ventures as software built "for ourselves." They are built for
> the businesses, organisations and communities that have the problem — most of
> whom would never commission custom software for it.

The rule the whole site follows: **client work and services live under XU Web
Studios; products live under their own brands; the company, journal and contact
routes belong to XU Tech Labs.** Sub-brands are data, not markup — adding the
next one is an object in `src/lib/site.ts`, not a new set of pages.

The parent home page is deliberately short. It explains the structure and routes
people to the brand they came for; it does **not** carry one brand's portfolio,
capability list or testimonials, which is what made it read as a web studio with
a product sideline.

- `site` — the parent identity that all page metadata resolves to
- `studio` — XU Web Studios, referenced anywhere work or services are credited
- `ventures` — the product line; an entry with `named: false` renders as a
  redacted card rather than inventing a product name
- `brands` — the lineup shown on the home page and in the footer

Anything unconfirmed lives in `NEEDS_INPUT` at the bottom of `site.ts`, which is
deliberately not rendered anywhere so it cannot ship by accident. **Read it
before the first production deploy.**

## The mark

`src/lib/brand.ts` holds the logo geometry and is the **single source of
truth**. Everything else derives from it:

| Consumer | What it renders |
| --- | --- |
| `<Logo>` / `<MarkGlyph>` | header, footer, anywhere in the UI |
| `src/app/opengraph-image.tsx` | the social card |
| `scripts/icons.mjs` (`npm run icons`) | favicon, PWA, Apple and Safari icons |

`scripts/icons.mjs` **parses `brand.ts`** rather than keeping its own copy, so
the rasterised icons cannot drift away from the on-page logo. If that file's
`MARK_PATHS` array literal changes shape, the script throws — deliberately. A
loud failure beats a favicon that quietly disagrees with the header.

Changing the logo is therefore: edit the two `d` strings in `brand.ts`, run
`npm run icons`, rebuild. Nothing else needs touching.

> The current paths are a **vector reconstruction** of the supplied artwork. If
> the original vector file turns up, swapping those two strings is the whole
> migration.

### The name always travels with the mark

The lockup is mark **+** wordmark, never the mark alone. A monogram only
becomes recognisable after someone has already learned the name, so until the
brand is established the symbol has to carry the words with it — otherwise a
first-time visitor leaves remembering a shape and not a company. `<Logo>`
hides only the words below `sm`, where the bar genuinely cannot fit both.

`MarkGlyph` is `aria-hidden` and inherits `currentColor`: it sits beside the
name in every usage, so announcing it would make screen readers say
"XU Tech Labs" twice, and inheriting colour means it themes for free.

### Why the icons are a dark tile

The supplied artwork is black on white, but a favicon has to survive both a
light and a dark browser chrome — black-on-transparent disappears against a
dark tab strip. The app icons put the mark in frost on the house tile, which
reads in either. The Safari pinned-tab icon is the flat silhouette, because
Safari tints that itself.

## Theming

Light is the default and the server-rendered state; dark is an opt-in the
visitor makes and we remember. It is deliberately not wired to
`prefers-color-scheme` — light is the brand's default presentation.

- Palettes live in `src/app/globals.css`. The `--c-*` values are the only place
  a literal colour is written; `@theme` maps them onto the `--color-*` names
  Tailwind builds utilities from.
- Token names are role-based so one name describes both palettes: `canvas`,
  `surface`/`-2`/`-3`, `ink`/`-dim`/`-faint`, `signal`, `line`.
- `src/lib/theme.ts` holds the storage key, the no-flash head script and
  `applyTheme`. The script runs render-blocking in `<head>`.
- `--device-screen` is deliberately theme-independent: it draws physical
  hardware in the device mockups, and a phone bezel is dark in a lit room too.
- The WebGL hero reads the live palette off the document rather than keeping
  its own copy, and swaps via uniforms on a `MutationObserver`.

Both palettes are held above WCAG AA, including the 11px mono labels, which are
the smallest type on the site.

## Getting started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Set `NEXT_PUBLIC_SITE_URL` before any production deploy — every canonical, Open
Graph URL, sitemap entry and JSON-LD `@id` derives from it. See `.env.example`.

## Checks

```bash
npm run check-a11y
```

Guards the two ways a motion-heavy site silently breaks: reduced-motion users
left staring at content that never reveals, and JS-disabled users seeing an
empty page.

```bash
npm run review
```

Screenshots every route at desktop and mobile into `.review/`, and reports
console and page errors.

> Resolved: the old single-page `/work` intermittently logged React hydration
> error #418 (4-6 of 6 runs). It predated the theming work — it reproduced with
> the theme system removed entirely — and went away when the index stopped
> mounting five `DeviceShowcase` embeds at once. The case study, which mounts
> one, measures 0 of 6. Worth re-checking if several embeds ever share a page
> again.

## Routes

```
/                          XU Tech Labs — parent. Structure and routing only.
/web-studios               XU Web Studios hub: capabilities, process, pricing
/web-studios/work          Work index — filterable, batched, static posters
/web-studios/work/[slug]   Case study — live embed, device switcher, expand
/ventures                  Products, each separately branded
/about  /blog  /contact    Parent-level
```

`/services` → `/web-studios` and `/work` → `/web-studios/work`, both permanent.

There is deliberately **no `/work/:slug` redirect**. Per-project URLs under
`/work` never existed (the old index used in-page anchors), and such a rule
would also match `public/work/<slug>-<device>.webp` and redirect the device
posters away from themselves — which breaks every card on the work grid with a
400 from the image optimiser. Any redirect added here must not collide with
`/public`.

## Contact form

Posts to `/api/contact`, a server route that mails the enquiry from our own
verified domain and sends the enquirer an acknowledgement. Nothing is stored —
the enquiry becomes an email and is forgotten.

What a request has to get past, in order:

1. body size cap, enforced before parsing
2. a honeypot field that must arrive empty
3. a minimum time-on-page (bots submit instantly)
4. a per-IP rate limit
5. **full server-side revalidation** — the form's own checks are a courtesy to
   the visitor, never a control, since anyone can POST straight at the URL

Checks 2 and 3 answer `200 ok` rather than an error. Telling a bot exactly
which trap caught it is free tuning information, and no human can trip either.

No CAPTCHA: the above stops drive-by spam without a third-party script, a
privacy cost, or a puzzle for a real customer.

**Failure is loud.** An earlier version faked success after 700ms with no
request at all, silently losing every enquiry. The form now only shows the
success state on a `200`, and otherwise shows the error banner with the direct
email and phone. Do not reintroduce an optimistic success state here.

### Public alias vs private mailbox

Two addresses, deliberately:

| | Value | Where it appears |
| --- | --- | --- |
| `site.email` | `hello@xutechlabs.com` | Public — the site, the JSON-LD, and the Reply-To on the enquirer's acknowledgement |
| `CONTACT_TO_EMAIL` | the personal mailbox | Server config only. Never rendered, never sent to an outsider. |

`hello@` is a Google Workspace alias, so both land in the same inbox. The split
exists so the personal mailbox stays off every public page and out of any mail
an enquirer receives, while replies still arrive normally.

The acknowledgement's Reply-To is `site.email`, **not** `CONTACT_TO_EMAIL` —
that message goes to an outsider, so it must not carry the private address.

### The From address must be a real mailbox

`CONTACT_FROM_EMAIL` is the sender on **both** emails, including the
acknowledgement the enquirer receives. Many mail clients reply to `From`
rather than honouring `Reply-To`, so if it points at a mailbox that does not
exist, those replies bounce with "address not found" — and the bounce notice
goes nowhere either, because there is no mailbox to receive it.

This is not hypothetical: it shipped as `noreply@xutechlabs.com`, which was
never created, and the first enquirer who tried to reply hit exactly that.

`src/lib/mailer.ts` now warns once per process if the sender looks like an
unmonitored mailbox (`noreply@`, `do-not-reply@`, `bounce@`, …). It warns
rather than refuses, because a team can legitimately run a real, monitored
`noreply@` and turning a deliverability smell into an outage would be worse.

Both messages still set `Reply-To` as well — the notification to the enquirer,
so hitting Reply reaches them; the acknowledgement to `CONTACT_TO_EMAIL`.

**Secrets** live in `MAIL_API_KEY`, read only by `src/lib/mailer.ts`, which is
marked `server-only` — importing it from a client component fails the build
rather than leaking the key. See `.env.example`.

The rate limiter is an in-memory `Map`, so it is per-instance and resets on
cold start. That is deliberate and documented in the route: it costs nothing
and blunts naive floods. If it ever needs to be authoritative, move it to the
host's WAF or a shared store rather than trying to make the Map durable.

### When a client blocks the embed

A client can harden their server at any time without telling us. If they send
`X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`, the browser refuses
our iframe — and a refused frame is **opaque**, so it paints straight over the
poster behind it and the case study shows a dead black rectangle. Nothing
throws and nothing logs.

Set `embeddable: false` on that project in `site.ts`. The showcase then skips
the iframe entirely and runs on the captured posters: the device switcher
still works, so the responsive design is still demonstrated, the status line
says so plainly, and the stage becomes a link to the live site.

```bash
npm run check-embeds
```

probes every client URL, works out whether a browser would let us frame it,
and fails if any flag disagrees with reality — in either direction, so a
client who *re-allows* framing gets picked up too.

To restore a live embed, the client site needs to allow this origin:

```
Content-Security-Policy: frame-ancestors 'self' https://xutechlabs.com
```

and drop `X-Frame-Options` (it has no allow-list — `ALLOW-FROM` is dead — and
where both headers are present, browsers that support `frame-ancestors` ignore
XFO anyway).

## The motion gate

Reveal animations start hidden — `opacity: 0` for fades, a closed `clip-path`
for slits — and that state must exist before first paint or every section
flashes in and snaps back.

A hidden-by-default CSS rule is only safe if something is **guaranteed** to
un-hide it, and nothing is: a chunk that fails to load, an error during
hydration, or an extension blocking a script leaves those sections invisible
forever while still occupying their full height. The page then renders as a
correct-looking hero followed by enormous blank bands, with no error anywhere
to explain it. Measured on this site: **2123px of invisible content** on the
home page alone.

So the hidden state is scoped to `html.motion`, added only by the head script
in `src/lib/motion.ts`:

| Situation | `html.motion` | Result |
| --- | --- | --- |
| No JavaScript | never added | everything visible |
| Reduced motion | never added | everything visible |
| JS runs, app dies | added, then **stripped after 4s** | everything visible |
| Normal | added, `data-motion-ready` cancels the failsafe | GSAP drives reveals |

`SmoothScroll` calls `markMotionReady()` as the first line of its effect —
reaching there proves React hydrated and our client code is running.

**Never drop the `.motion` prefix** from `[data-fade]` / `[data-slit]` in
`globals.css`. Without it those two rules are a trapdoor.

If the failsafe fires early on a very slow connection the only cost is an
un-animated reveal: GSAP sets its own `from` state inline when a trigger
fires, so animations still work if the JS arrives later.

## Not published

The technologies behind the work are **not disclosed anywhere in the site** —
no stack lists, no framework names in copy, metadata or search. This is a
business decision, not an oversight. When adding content:

- describe outcomes and capabilities, never implementations
- do not reintroduce a `stack` field to `projects`; everything in `site.ts`
  ships to the browser, so "in the data but not rendered" is still published
- work cards and case studies show **services**, not technologies

Honest limit: a bundled front-end library is still identifiable to anyone who
reads the JavaScript, and `package.json` reveals the stack if this repo is
public. What is removed is all deliberate disclosure.

## Deploying

Set in the host's environment before the first deploy:

| Variable | Why it matters |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonicals, OG URLs, sitemap and JSON-LD derive from it. While it points at localhost the site serves `noindex`, so getting this wrong means never being indexed. |
| `MAIL_API_KEY` | Secret. Without it `/api/contact` returns 503 and enquiries are not delivered. |
| `CONTACT_FROM_EMAIL` | Must be on a domain verified with the provider (SPF + DKIM). |
| `CONTACT_TO_EMAIL` | Where enquiries land. |

Security headers are set in `next.config.ts`: CSP (with `frame-ancestors
'none'`, `object-src 'none'`, `base-uri` and `form-action` locked to self),
HSTS, `nosniff`, `X-Frame-Options`, Referrer-Policy and Permissions-Policy.
`poweredByHeader` is off. HSTS is production-only on purpose — sending it from
localhost pins HTTPS for every project on `http://localhost` in that browser.

`frame-src` is derived automatically from the client sites in `projects`, so
adding a case study cannot silently produce a blank embed.

## Scaling the work

The work index is built for a portfolio that keeps growing. The previous version
rendered every project in full on one page, each with a live `<iframe>` of the
client's site — fine at five, impossible at a few hundred.

- The index shows a **static poster** per project (the same capture the device
  frame uses), lazily loaded. No third-party embeds on the index at all.
- It **filters** by industry and searches across client, title, summary,
  services and stack.
- It renders in **batches of 12**, so initial DOM is bounded regardless of list
  length.
- The first batch is **server-rendered**, so the cards and their links are
  crawlable and work without JavaScript.
- The **live embed, device switcher and fullscreen expand moved to the case
  study**, where the visitor has chosen that project and exactly one
  third-party site is ever running.

Adding a project is one object in `projects` in `src/lib/site.ts`, plus running
`npm run capture -- <slug>` for its posters (omit the slug to re-shoot every
client; pass one to avoid churning the other four). The case study route, the sitemap entry and
the industry filter all follow automatically.

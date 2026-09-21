import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { SITE_URL, IS_PLACEHOLDER_URL } from "@/lib/env";
import { DEFAULT_KEYWORDS, organizationLd, websiteLd } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import SmoothScroll from "@/components/providers/SmoothScroll";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import BackToTop from "@/components/layout/BackToTop";
import { THEME_INIT_SCRIPT, THEME_COLOR, DEFAULT_THEME } from "@/lib/theme";
import { MOTION_INIT_SCRIPT } from "@/lib/motion";

/* Display face carries a width axis — hero type is set wide and quiet. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  // Everything else in the app uses RELATIVE paths; Next resolves them
  // against this single base, which comes from NEXT_PUBLIC_SITE_URL.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} — software services & products`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords: DEFAULT_KEYWORDS,
  applicationName: site.name,
  authors: [{ name: site.name, url: "/" }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name} — software services & products`,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
  robots: {
    // A localhost build must not be indexable if it ever reaches a crawler.
    index: !IS_PLACEHOLDER_URL,
    follow: !IS_PLACEHOLDER_URL,
    googleBot: {
      index: !IS_PLACEHOLDER_URL,
      follow: !IS_PLACEHOLDER_URL,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { telephone: false, address: false, email: false },
  // Every icon is listed explicitly. Declaring an `icons` object at all —
  // even just for Safari's mask-icon, which has no file convention —
  // suppresses the file-convention links Next would otherwise emit: verified
  // that icon.svg and apple-touch-icon vanished from the head until these
  // were spelled out. Same trap as og:image.
  // favicon.ico is the one exception — Next emits it from the file convention
  // no matter what, so listing it here only produced a duplicate <link>.
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    other: [
      // Safari tints this itself against its own chrome, so it takes the
      // deep end of the accent — the pale dark-theme blue washes out on a
      // light toolbar.
      { rel: "mask-icon", url: "/icons/icon-mono.svg", color: "#2b62a8" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: site.shortName,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  // Static default matching the light palette, which is what a first-time
  // visitor gets. `applyTheme` rewrites this meta tag when the theme changes;
  // a media-query pair would be wrong here because the switch is a stored
  // user choice, not a system preference.
  themeColor: THEME_COLOR[DEFAULT_THEME],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The server always renders light. The head script below promotes it to
      // dark before first paint when that is the stored preference, which
      // makes this attribute a legitimate client/server difference.
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        {/* Render-blocking and deliberately so: it has to settle the theme
            before the first pixel, or a dark-mode visitor gets a white flash
            on every navigation that hits the server. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* Arms the reveal animations' hidden state — and, critically, the
            failsafe that un-hides everything if the app never comes up. */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_INIT_SCRIPT }} />
      </head>
      <body className="grain min-h-full">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:bg-signal focus:px-4 focus:py-2 focus:text-canvas"
        >
          Skip to content
        </a>
        {/* Site-wide structured data. Lives in the layout so the identity
            graph is present on every route for crawlers to resolve @ids
            against. */}
        <JsonLd data={organizationLd()} />
        <JsonLd data={websiteLd()} />

        <SmoothScroll>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <BackToTop />
        </SmoothScroll>
      </body>
    </html>
  );
}

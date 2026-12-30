import type { Metadata, Viewport } from "next";
import "./globals.css";
import { env } from "@/lib/env";
import { company } from "@/content/site";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "Human intelligence powering better AI — Noventra Technologies",
    template: "%s — Noventra Technologies",
  },
  description: company.description,
  applicationName: company.name,
  authors: [{ name: company.name, url: env.siteUrl }],
  creator: company.name,
  publisher: company.name,
  formatDetection: { telephone: false, address: false, email: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: company.name,
    locale: company.locale,
    url: "/",
  },
  // Large card: app/opengraph-image.tsx supplies the preview for every page.
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f1ec" },
    { media: "(prefers-color-scheme: dark)", color: "#121416" },
  ],
};

/**
 * Self-hosted brand fonts (declared in globals.css, served from /public/fonts).
 * Preloading the four faces used above the fold avoids a flash of fallback text.
 */
const preloadedFonts = [
  "/fonts/Newsreader_normal_300-500.woff2",
  "/fonts/Newsreader_italic_300-500.woff2",
  "/fonts/IBMPlexSans_normal_400.woff2",
  "/fonts/IBMPlexMono_normal_400.woff2",
] as const;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the inline theme script (and browser extensions)
    // may set `data-theme` / `class` on <html> before React hydrates.
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <ThemeScript />
        {preloadedFonts.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

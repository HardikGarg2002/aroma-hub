import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

import { DEFAULT_OG_IMAGE, OG_DEFAULTS, SITE_URL } from "@/lib/site";
import { RevealScript } from "@/components/providers/RevealScript";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Aromahub — Extrait de Parfum, made in Canada",
    template: "%s · Aromahub",
  },
  description:
    "Extrait-strength fragrances built around single olfactive families. Explore floral, woody, amber and fresh compositions, shipped across Canada.",
  keywords: ["perfume", "fragrance", "extrait de parfum", "eau de parfum", "Canada"],
  openGraph: {
    ...OG_DEFAULTS,
    title: "Aromahub — Extrait de Parfum",
    description:
      "Extrait-strength fragrances built around single olfactive families.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-CA"
      // Lets Next switch off the CSS smooth scrolling during route changes.
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${inter.variable} antialiased`}
      // RevealScript adds a `js` class here before React hydrates, which
      // React would otherwise report as a server/client attribute mismatch.
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col bg-bone text-ink">
        {/* Must stay the first child of <body>: it runs during parsing, before
            the sections below it paint, and never waits on the JS bundle. */}
        <RevealScript />

        {/* Storefront chrome lives in app/(site)/layout.tsx; the admin panel
            brings its own in app/admin. */}
        {children}
      </body>
    </html>
  );
}

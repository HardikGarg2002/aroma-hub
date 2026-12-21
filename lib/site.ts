/**
 * The public origin, for absolute URLs in the sitemap, canonical links and
 * social cards. Set NEXT_PUBLIC_SITE_URL in production; on Vercel the
 * production domain is used when it's unset.
 */
const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "").trim();

if (!configured && process.env.NODE_ENV === "production") {
  console.warn(
    "NEXT_PUBLIC_SITE_URL is not set: canonical links, social cards, robots.txt and the sitemap will point to http://localhost:3000.",
  );
}

/** The origin of a configured address; a bare domain like "aromahub.ca" gets https://. */
function toOrigin(value: string): string {
  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  if (!URL.canParse(url)) {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not a valid address: "${value}". Use e.g. https://aromahub.ca`);
  }
  return new URL(url).origin;
}

export const SITE_URL = configured ? toOrigin(configured) : "http://localhost:3000";

export const SITE_NAME = "Aromahub";

/** Public contact details. `phone.href` is the dialable form of `phone.label`. */
export const CONTACT = {
  email: "info.aromahub@gmail.com",
  phone: { label: "778-345-4001", href: "tel:+17783454001" },
} as const;

/** Absolute URL for a site path, e.g. absoluteUrl("/shop"). */
export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Open Graph fields every page shares. A page that sets its own `openGraph`
 * replaces the parent's whole object, so spread these into it.
 */
export const OG_DEFAULTS = {
  siteName: SITE_NAME,
  type: "website",
  locale: "en_CA",
} as const;

/** Social card for pages without an image of their own: the hero bottle, cropped to 1200x630. */
export const DEFAULT_OG_IMAGE = {
  url: "https://images.unsplash.com/photo-1733660227163-01bc46e0d7d7?auto=format&fit=crop&w=1200&h=630&q=80",
  width: 1200,
  height: 630,
  alt: "An Aromahub bottle on cream silk",
};

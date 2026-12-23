/**
 * Storefront settings, edited under /admin/settings and stored as one JSON
 * row (site_settings). Stored values are merged over SETTINGS_DEFAULTS key by
 * key, so adding a field here never needs a migration.
 *
 * Client-safe: no server imports.
 */
export interface SiteSettings {
  whatsapp: {
    enabled: boolean;
    /** Digits only, with country code, e.g. "14165551234". */
    number: string;
    /** Floating chat button on every storefront page. */
    floating: boolean;
    /** Pre-filled text for the floating button. */
    general_message: string;
    /** Pre-filled text on product pages. Placeholders: {product}, {size}, {link}. */
    product_message: string;
  };
  announcement: {
    enabled: boolean;
    /** Rotates in the bar above the header. */
    messages: string[];
  };
  promo_banner: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    body: string;
    cta_label: string;
    cta_href: string;
    /** Shown with a copy button; should match an active coupon. */
    coupon_code: string;
    image_url: string;
    /** ISO-8601. When set, shows a countdown and hides the banner afterwards. */
    ends_at: string;
  };
  popup: {
    enabled: boolean;
    title: string;
    body: string;
    coupon_code: string;
    cta_label: string;
    cta_href: string;
    image_url: string;
    /** Seconds after landing before it opens. */
    delay_seconds: number;
  };
  homepage: {
    /** "Shop by mood" tiles: the tags of the group with slug "mood". */
    mood_title: string;
    mood_intro: string;
    /** Collection shown as Signature Scents; "" = the one with slug "signature". */
    signature_collection_id: string;
    signature_title: string;
    signature_intro: string;
    bestsellers_title: string;
    bestsellers_intro: string;
  };
}

export const SETTINGS_DEFAULTS: SiteSettings = {
  whatsapp: {
    enabled: false,
    number: "",
    floating: true,
    general_message: "Hi Aromahub! I have a question.",
    product_message: "Hi Aromahub! I'm interested in {product} ({size}). {link}",
  },
  announcement: {
    enabled: true,
    messages: [
      // {free_shipping} is filled from Admin > Shipping (lib/shipping/rules.ts).
      "Complimentary shipping on orders over {free_shipping}",
      "Four 2 ml samples free with every order",
      "New — Golden Hour, now in 50 ml",
    ],
  },
  promo_banner: {
    enabled: false,
    eyebrow: "Limited time",
    title: "The Season Sale",
    body: "Every fragrance at its best price of the year.",
    cta_label: "Shop the sale",
    cta_href: "/shop",
    coupon_code: "",
    image_url: "",
    ends_at: "",
  },
  popup: {
    enabled: false,
    title: "A welcome gift",
    body: "Take $10 off your first order.",
    coupon_code: "",
    cta_label: "Start shopping",
    cta_href: "/shop",
    image_url: "",
    delay_seconds: 6,
  },
  homepage: {
    mood_title: "Shop by mood",
    mood_intro: "Start with how you want to feel. We'll take it from there.",
    signature_collection_id: "",
    signature_title: "Signature scents",
    signature_intro: "The compositions that define the house — the ones people come back for.",
    bestsellers_title: "What is actually selling",
    bestsellers_intro: "The fragrances our customers reorder most.",
  },
};

/**
 * Coerce stored JSON into SiteSettings: each key keeps its stored value only
 * if it has the same type as the default, so a malformed or partial row can
 * never break the storefront.
 */
export function normalizeSettings(raw: unknown): SiteSettings {
  const stored = isRecord(raw) ? raw : {};
  const out = structuredClone(SETTINGS_DEFAULTS) as unknown as Record<string, Record<string, unknown>>;

  for (const [section, defaults] of Object.entries(out)) {
    const from = stored[section];
    if (!isRecord(from)) continue;
    for (const [key, fallback] of Object.entries(defaults)) {
      const value = from[key];
      if (Array.isArray(fallback)) {
        if (Array.isArray(value)) defaults[key] = value.filter((v): v is string => typeof v === "string");
      } else if (typeof value === typeof fallback) {
        defaults[key] = value;
      }
    }
  }
  return out as unknown as SiteSettings;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** wa.me link with pre-filled text, or null when WhatsApp isn't set up. */
export function whatsappLink(settings: SiteSettings["whatsapp"], text: string): string | null {
  const digits = settings.number.replace(/\D/g, "");
  if (!settings.enabled || digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

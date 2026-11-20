export type NavLink = { label: string; href: string };

/** Always in the primary nav, after the gender links. */
export const BASE_NAV_LINKS: readonly NavLink[] = [
  { label: "Shop All", href: "/shop" },
  { label: "Collections", href: "/collections" },
];

/**
 * Primary navigation: the Gender tags first (Women, Men, Unisex -- managed
 * under Admin > Tags, group slug "gender"), then the base links.
 */
export function buildNavLinks(gender: { slug: string; tags: { name: string; slug: string }[] } | null): NavLink[] {
  const genderLinks = (gender?.tags ?? []).map((t) => ({ label: t.name, href: `/shop?${gender!.slug}=${t.slug}` }));
  return [...genderLinks, ...BASE_NAV_LINKS];
}

export const FOOTER_COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Fragrances", href: "/shop" },
      { label: "Discovery Set", href: "/shop/discovery-set" },
      { label: "New Arrivals", href: "/shop?sort=new" },
      { label: "Bestsellers", href: "/shop?sort=popular" },
      { label: "Gift Cards", href: "/gift-cards" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Olfactive Families", href: "/families" },
      { label: "The Journal", href: "/journal" },
      { label: "Find Your Scent", href: "/quiz" },
      { label: "Our Perfumers", href: "/about#perfumers" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping & Returns", href: "/help/shipping" },
      { label: "Track an Order", href: "/help/track" },
      { label: "Contact Us", href: "/help/contact" },
      { label: "FAQ", href: "/help/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Aromahub", href: "/about" },
      { label: "Sustainability", href: "/sustainability" },
      { label: "Stockists", href: "/stockists" },
      { label: "Careers", href: "/careers" },
    ],
  },
] as const;

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "TikTok", href: "https://tiktok.com" },
  { label: "Pinterest", href: "https://pinterest.com" },
] as const;

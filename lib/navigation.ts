export type NavLink = { label: string; href: string };

/** Always in the primary nav, after the gender links. */
export const BASE_NAV_LINKS: readonly NavLink[] = [
  { label: "Shop All", href: "/shop" },
  { label: "Collections", href: "/collections" },
];

type TagLinkGroup = { slug: string; tags: { name: string; slug: string }[] } | null;

/** One filtered-shop link per tag, e.g. /shop?gender=women. */
const tagLinks = (group: TagLinkGroup): NavLink[] =>
  group ? group.tags.map((t) => ({ label: t.name, href: `/shop?${group.slug}=${t.slug}` })) : [];

/**
 * Primary navigation: the Gender tags first (Women, Men, Unisex -- managed
 * under Admin > Tags, group slug "gender"), then the base links.
 */
export function buildNavLinks(gender: TagLinkGroup): NavLink[] {
  return [...tagLinks(gender), ...BASE_NAV_LINKS];
}

export type FooterColumn = { title: string; links: NavLink[] };

/**
 * Footer columns, limited to destinations that exist. The mood and occasion
 * columns follow Admin > Tags and drop out when their group has no tags;
 * "Contact Us" needs WhatsApp to be set up in Admin > Settings.
 */
export function buildFooterColumns({
  mood,
  occasion,
  season,
  contactHref,
}: {
  mood: TagLinkGroup;
  occasion: TagLinkGroup;
  season: TagLinkGroup;
  contactHref: string | null;
}): FooterColumn[] {
  return [
    {
      title: "Shop",
      links: [
        { label: "All Fragrances", href: "/shop" },
        { label: "Bestsellers", href: "/shop?sort=popular" },
        { label: "New Arrivals", href: "/shop?sort=new" },
        { label: "Collections", href: "/collections" },
      ],
    },
    { title: "Shop by Mood", links: tagLinks(mood) },
    { title: "Shop by Occasion", links: [...tagLinks(occasion), ...tagLinks(season)] },
    {
      title: "Help",
      links: [
        { label: "Find Your Scent", href: "/find-your-scent" },
        { label: "How It Works", href: "/#how-it-works" },
        { label: "Shipping", href: "/help#shipping" },
        { label: "FAQ", href: "/help" },
        ...(contactHref ? [{ label: "Contact Us", href: contactHref }] : []),
      ],
    },
  ].filter((column) => column.links.length > 0);
}

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/aromahub.official" },
  { label: "TikTok", href: "https://tiktok.com" },
  { label: "Pinterest", href: "https://pinterest.com" },
] as const;

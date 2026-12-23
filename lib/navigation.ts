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
 * Primary navigation, from Admin > Tags. Categories lead (Perfumes, Car
 * Perfumes, Oud & Attar -- group slug "category"), then the base links.
 *
 * The desktop header has room for one tag group, so the gender links
 * (Women, Men, Unisex -- group slug "gender") stay in the mobile menu and the
 * shop filters. Without a category group the header shows gender instead.
 */
export function buildNavLinks({
  category,
  gender,
}: {
  category: TagLinkGroup;
  gender: TagLinkGroup;
}): { desktop: NavLink[]; mobile: NavLink[] } {
  const categories = tagLinks(category);
  const genders = tagLinks(gender);
  return {
    desktop: [...(categories.length ? categories : genders), ...BASE_NAV_LINKS],
    mobile: [...categories, ...genders, ...BASE_NAV_LINKS],
  };
}

export type FooterColumn = { title: string; links: NavLink[] };

/**
 * Footer columns, limited to destinations that exist. The mood and occasion
 * columns follow Admin > Tags and drop out when their group has no tags;
 * "Contact Us" needs WhatsApp to be set up in Admin > Settings.
 */
export function buildFooterColumns({
  category,
  mood,
  occasion,
  season,
  contactHref,
}: {
  category: TagLinkGroup;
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
        ...tagLinks(category),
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
] as const;

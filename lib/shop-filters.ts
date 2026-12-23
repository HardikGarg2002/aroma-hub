import type { ShopProduct, ShopTagGroup } from "@/lib/catalog";

/**
 * Shop filtering, shared by the server (which filters) and the filter UI
 * (which builds URLs). Pure and client-safe.
 *
 * URL: /shop?gender=women&mood=fresh-clean,romantic-soft&min=20&max=60&sort=price-asc
 *  - one key per tag group (its slug), comma-separated tag slugs; repeated
 *    keys (mood=a&mood=b, what a plain form submission sends) work too
 *  - within a group, any selected tag matches (OR); across groups, all must (AND)
 *  - a universal tag (Unisex) matches every selection in its group
 */

/** `short` fits the half-width sort button on phones. */
export const SORTS = [
  { value: "featured", label: "Featured", short: "Featured" },
  { value: "newest", label: "Newest", short: "Newest" },
  { value: "price-asc", label: "Price: low to high", short: "Lowest price" },
  { value: "price-desc", label: "Price: high to low", short: "Highest price" },
  { value: "discount", label: "Biggest discount", short: "Discount" },
] as const;

export type SortValue = (typeof SORTS)[number]["value"];

/** Older links in the footer use these. */
const SORT_ALIASES: Record<string, SortValue> = { popular: "featured", new: "newest" };

export interface ShopFilters {
  /** group slug -> selected tag slugs */
  tags: Record<string, string[]>;
  min: number | null;
  max: number | null;
  sort: SortValue;
}

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const every = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).flatMap((s) => s.split(","));

/** Read filters from search params, keeping only groups and tags that exist. */
export function parseFilters(params: Params, groups: ShopTagGroup[]): ShopFilters {
  const tags: Record<string, string[]> = {};
  for (const g of groups) {
    if (!g.show_in_filters) continue;
    const known = new Set(g.tags.map((t) => t.slug));
    const picked = every(params[g.slug])
      .map((s) => s.trim())
      .filter((s) => known.has(s));
    if (picked.length) tags[g.slug] = [...new Set(picked)];
  }

  const money = (v: string) => {
    const n = Number(v);
    return v !== "" && Number.isFinite(n) && n >= 0 ? n : null;
  };

  const rawSort = first(params.sort);
  const sort = (SORTS.some((s) => s.value === rawSort) ? rawSort : SORT_ALIASES[rawSort] ?? "featured") as SortValue;

  let min = money(first(params.min).trim());
  let max = money(first(params.max).trim());
  if (min !== null && max !== null && min > max) [min, max] = [max, min];

  return { tags, min, max, sort };
}

/** The query string for a set of filters ("" when nothing is set). */
export function filtersToQuery(f: ShopFilters): string {
  const q = new URLSearchParams();
  for (const [group, slugs] of Object.entries(f.tags)) if (slugs.length) q.set(group, slugs.join(","));
  if (f.min !== null) q.set("min", String(f.min));
  if (f.max !== null) q.set("max", String(f.max));
  if (f.sort !== "featured") q.set("sort", f.sort);
  const s = q.toString();
  // Keep commas readable in the address bar.
  return s ? `?${s.replace(/%2C/g, ",")}` : "";
}

/** Whether a product passes one group's selection. */
function matchesGroup(p: ShopProduct, group: ShopTagGroup, slugs: string[]): boolean {
  if (!slugs.length) return true;
  return p.tags.some(
    (t) =>
      t.group_id === group.id &&
      (slugs.includes(t.slug) || group.tags.some((g) => g.id === t.id && g.is_universal)),
  );
}

/** Apply every filter except, optionally, one group (for that group's counts). */
function passes(p: ShopProduct, groups: ShopTagGroup[], f: ShopFilters, skipGroup?: string): boolean {
  if (f.min !== null && p.price < f.min) return false;
  if (f.max !== null && p.price > f.max) return false;
  return groups.every((g) => g.slug === skipGroup || matchesGroup(p, g, f.tags[g.slug] ?? []));
}

const discount = (p: ShopProduct) => (p.mrp > p.price && p.mrp > 0 ? 1 - p.price / p.mrp : 0);

function sortProducts(products: ShopProduct[], sort: SortValue): ShopProduct[] {
  const newest = (a: ShopProduct, b: ShopProduct) => b.created_at.localeCompare(a.created_at);
  const list = [...products];
  switch (sort) {
    case "newest":
      return list.sort(newest);
    case "price-asc":
      return list.sort((a, b) => a.price - b.price || newest(a, b));
    case "price-desc":
      return list.sort((a, b) => b.price - a.price || newest(a, b));
    case "discount":
      return list.sort((a, b) => discount(b) - discount(a) || newest(a, b));
    default:
      // Featured: bestsellers first, then newest.
      return list.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller) || newest(a, b));
  }
}

export interface FacetGroup {
  slug: string;
  name: string;
  selection: "single" | "multi";
  options: { slug: string; name: string; count: number; selected: boolean }[];
}

export interface FilterResult {
  products: ShopProduct[];
  facets: FacetGroup[];
  /** Lowest and highest "from" price across the whole catalogue. */
  priceRange: { min: number; max: number };
}

/**
 * Filter and sort the catalogue, plus per-tag counts. Each group's counts
 * ignore that group's own selection, so ticking "Women" still shows how many
 * "Men" there are rather than zero.
 */
export function applyFilters(all: ShopProduct[], groups: ShopTagGroup[], f: ShopFilters): FilterResult {
  const visible = groups.filter((g) => g.show_in_filters && g.tags.length > 0);

  const facets = visible.map((g) => {
    const pool = all.filter((p) => passes(p, visible, f, g.slug));
    const selected = f.tags[g.slug] ?? [];
    return {
      slug: g.slug,
      name: g.name,
      selection: g.selection,
      options: g.tags.map((t) => ({
        slug: t.slug,
        name: t.name,
        count: pool.filter((p) => matchesGroup(p, g, [t.slug])).length,
        selected: selected.includes(t.slug),
      })),
    };
  });

  const prices = all.map((p) => p.price);
  return {
    products: sortProducts(
      all.filter((p) => passes(p, visible, f)),
      f.sort,
    ),
    facets,
    priceRange: { min: prices.length ? Math.floor(Math.min(...prices)) : 0, max: prices.length ? Math.ceil(Math.max(...prices)) : 0 },
  };
}

/**
 * Tick or untick one tag. In a single-select group, ticking a tag replaces
 * the previous one, and ticking the ticked one clears the group.
 */
export function toggleTag(f: ShopFilters, group: Pick<FacetGroup, "slug" | "selection">, slug: string): ShopFilters {
  const picked = f.tags[group.slug] ?? [];
  const next = picked.includes(slug)
    ? picked.filter((s) => s !== slug)
    : group.selection === "single"
      ? [slug]
      : [...picked, slug];
  return { ...f, tags: { ...f.tags, [group.slug]: next } };
}

/** Every filter removed; the sort order is kept. */
export const clearFilters = (f: ShopFilters): ShopFilters => ({ tags: {}, min: null, max: null, sort: f.sort });

export const activeFilterCount = (f: ShopFilters) =>
  Object.values(f.tags).reduce((n, s) => n + s.length, 0) + (f.min !== null || f.max !== null ? 1 : 0);

import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { listCollections } from "@/lib/admin/collections";
import { listProducts } from "@/lib/admin/products";
import { listTagGroups, listTags } from "@/lib/admin/tags";
import type { AdminProduct } from "@/types/admin";
import { CATALOG_TAG } from "@/lib/cache-tags";

/**
 * Storefront reads of the admin-managed catalogue (mock or Supabase, per
 * lib/admin/data-source.ts). Only active collections and products are exposed.
 *
 * The reads that touch the data source are cached with `use cache: remote`,
 * which on Vercel is shared by every server instance (plain `use cache` lives
 * in one instance's memory and is lost with it), and tagged CATALOG_TAG. The catalogue rarely changes, and
 * admin saves expire the tag at once, so the lifetime is long: "days" only
 * bounds how stale an edit made directly in the database (outside the admin)
 * can get -- it shows within a day. Everything else here derives from those
 * cached reads, so filtering, sorting and paging cost no queries. The admin
 * panel reads lib/admin/* directly and is never cached.
 */

/** Opens a cached catalogue read. Call first thing inside a `use cache: remote` function. */
function catalogCache() {
  cacheLife("days");
  cacheTag(CATALOG_TAG);
}

export interface CollectionSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  /** Collection image, falling back to its first product's image. */
  image_url: string | null;
  product_count: number;
}

export async function getCollectionSummaries(): Promise<CollectionSummary[]> {
  const [collections, products] = await Promise.all([getLiveCollections(), getShopProducts()]);

  return collections.map((c) => {
    const members = products.filter((p) => p.collections.some((ref) => ref.id === c.id));
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image_url: c.image_url ?? members.find((p) => p.image_url)?.image_url ?? null,
      product_count: members.length,
    };
  });
}

/** An active collection by slug, with its active products; null if there's no such live collection. */
export async function getCollectionBySlug(
  slug: string,
): Promise<{ collection: Omit<CollectionSummary, "product_count">; products: ShopProduct[] } | null> {
  const collection = (await getLiveCollections()).find((c) => c.slug === slug);
  if (!collection) return null;

  const products = (await getShopProducts()).filter((p) => p.collections.some((c) => c.id === collection.id));
  return {
    collection: {
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      description: collection.description,
      image_url: collection.image_url,
    },
    products,
  };
}

export interface CollectionRef {
  id: string;
  name: string;
  slug: string;
}

/** An active tag as products carry it. */
export interface TagRef {
  id: string;
  name: string;
  slug: string;
  group_id: string;
  group_slug: string;
}

export interface ShopTag extends TagRef {
  description: string | null;
  image_url: string | null;
  /** Also matches every other tag in its group (Unisex). */
  is_universal: boolean;
}

export interface ShopTagGroup {
  id: string;
  name: string;
  slug: string;
  selection: "single" | "multi";
  show_in_filters: boolean;
  /** Active tags only, in admin order. */
  tags: ShopTag[];
}

/**
 * Tag groups with their active tags, for filters, header links and mood
 * tiles. Empty (rather than an error) before 0007_tags.sql has been run.
 */
export async function getTagTaxonomy(): Promise<ShopTagGroup[]> {
  try {
    return await loadTagTaxonomy();
  } catch (error) {
    // Outside the cached scope, so a failed read is retried rather than cached.
    console.error("[catalog] tags unavailable:", error);
    return [];
  }
}

async function loadTagTaxonomy(): Promise<ShopTagGroup[]> {
  "use cache: remote";
  catalogCache();

  const [groups, tags] = await Promise.all([listTagGroups(), listTags()]);
  return groups.map((g) => ({
      id: g.id,
      name: g.name,
      slug: g.slug,
      selection: g.selection,
      show_in_filters: g.show_in_filters,
      tags: tags
        .filter((t) => t.group_id === g.id && t.is_active)
        .map((t) => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          group_id: g.id,
          group_slug: g.slug,
          description: t.description,
          image_url: t.image_url,
          is_universal: t.is_universal,
        })),
  }));
}

/** Active tags by id, for attaching to products. */
export async function activeTagMap(): Promise<Map<string, TagRef>> {
  const groups = await getTagTaxonomy();
  return new Map(
    groups.flatMap((g) =>
      g.tags.map((t): [string, TagRef] => [
        t.id,
        { id: t.id, name: t.name, slug: t.slug, group_id: t.group_id, group_slug: t.group_slug },
      ]),
    ),
  );
}

/** The active tags of one group, e.g. "gender" for the header links. */
export async function getTagGroupBySlug(slug: string): Promise<ShopTagGroup | null> {
  return (await getTagTaxonomy()).find((g) => g.slug === slug) ?? null;
}

/** A purchasable size as the storefront needs it. */
export interface ShopVariant {
  id: string;
  size: string;
  /** Selling price -- what checkout bills. */
  price: number;
  /** Maximum retail price, >= price; struck through when higher. */
  mrp: number;
  /** Out-of-stock sizes still render, but can't be added to the cart. */
  in_stock: boolean;
}

export interface ShopProduct {
  id: string;
  name: string;
  inspired_by: string | null;
  /** Lowest active price -- an entry point, not what any given size costs. */
  price: number;
  /** MRP of that cheapest size. */
  mrp: number;
  currency: string;
  /** Active sizes, cheapest first. Price comes from the chosen one. */
  variants: ShopVariant[];
  size_options: string[];
  image_url: string | null;
  /** Active collections only. */
  collections: CollectionRef[];
  /** Active tags only. */
  tags: TagRef[];
  is_bestseller: boolean;
  /** ISO-8601, for "newest" sorting. */
  created_at: string;
}

export interface ProductDetail extends ShopProduct {
  product_code: string;
  description: string | null;
  /** Cover first, then the gallery. Empty when the product has no images. */
  images: string[];
  notes: { top: string[]; heart: string[]; base: string[] };
}

/** Every active product with all its fields: the one product query behind the shop, product pages, search and checkout. */
export async function getActiveProducts(): Promise<AdminProduct[]> {
  "use cache: remote";
  catalogCache();

  return (await listProducts()).filter((p) => p.is_active);
}

/** Active collections, in admin order. */
export async function getLiveCollections() {
  "use cache: remote";
  catalogCache();

  return (await listCollections()).filter((c) => c.is_active);
}

/**
 * Oldest first. A product's first collection is its breadcrumb and "More from"
 * heading, so the main collections win over edits like "Gifts for Her".
 */
async function activeCollectionMap() {
  const collections = [...(await getLiveCollections())].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return new Map<string, CollectionRef>(collections.map((c) => [c.id, { id: c.id, name: c.name, slug: c.slug }]));
}

function toShopProduct(
  p: AdminProduct,
  live: Map<string, CollectionRef>,
  tags: Map<string, TagRef>,
): ShopProduct {
  return shopProductWith(p, [...live.values()].filter((c) => p.collection_ids.includes(c.id)), tags);
}

/** Storefront shape of a product, given its (already filtered) collections and the active tags. */
export function shopProductWith(
  p: AdminProduct,
  collections: CollectionRef[],
  tags: Map<string, TagRef> = new Map(),
): ShopProduct {
  const variants = toShopVariants(p);
  return {
    id: p.id,
    name: p.name,
    inspired_by: p.inspired_by,
    price: variants[0]?.price ?? 0,
    mrp: variants[0]?.mrp ?? 0,
    currency: p.currency,
    variants,
    size_options: variants.map((v) => v.size),
    image_url: p.image_url,
    collections,
    tags: p.tag_ids.flatMap((id) => tags.get(id) ?? []),
    is_bestseller: p.is_bestseller,
    created_at: p.created_at,
  };
}

/** Active sizes only, cheapest first -- shoppers can't buy a disabled size. */
export function toShopVariants(p: AdminProduct): ShopVariant[] {
  return p.variants
    .filter((v) => v.is_active)
    .map((v) => ({
      id: v.id,
      size: v.size,
      price: v.price,
      mrp: v.mrp,
      in_stock: v.stock_quantity > 0,
    }))
    .sort((a, b) => a.price - b.price);
}

/** Every active product, newest first. */
export async function getShopProducts(): Promise<ShopProduct[]> {
  "use cache: remote";
  catalogCache();

  const [products, live, tags] = await Promise.all([getActiveProducts(), activeCollectionMap(), activeTagMap()]);
  return products.map((p) => toShopProduct(p, live, tags));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One active product, or null if it doesn't exist or is switched off. */
export async function getProductDetail(id: string): Promise<ProductDetail | null> {
  // The DB id column is a uuid; anything else would be a query error, not a miss.
  if (!UUID.test(id)) return null;
  return loadProductDetail(id);
}

async function loadProductDetail(id: string): Promise<ProductDetail | null> {
  const [products, live, tags] = await Promise.all([getActiveProducts(), activeCollectionMap(), activeTagMap()]);
  const product = products.find((p) => p.id === id.toLowerCase());
  if (!product) return null;

  return {
    ...toShopProduct(product, live, tags),
    product_code: product.product_code,
    description: product.description,
    images: [...new Set([product.image_url, ...product.gallery_urls])].filter((url): url is string => Boolean(url)),
    notes: { top: product.notes_top, heart: product.notes_heart, base: product.notes_base },
  };
}

/**
 * Other active products to show under a product, most alike first: shared
 * collections and tags (mood, gender, family) both count, newest breaks ties,
 * so the row is full even for untagged items.
 */
export async function getRelatedProducts(product: ShopProduct, limit = 4): Promise<ShopProduct[]> {
  const others = (await getShopProducts()).filter((p) => p.id !== product.id);
  const collections = new Set(product.collections.map((c) => c.id));
  const tags = new Set(product.tags.map((t) => t.id));
  const score = (p: ShopProduct) =>
    p.collections.filter((c) => collections.has(c.id)).length * 2 + p.tags.filter((t) => tags.has(t.id)).length;
  // getShopProducts is newest first and sort is stable, so ties stay newest first.
  return others
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ p }) => p);
}

/** Products flagged as bestsellers in the admin, newest first. */
export async function getBestsellerProducts(limit = 8): Promise<ShopProduct[]> {
  return (await getShopProducts()).filter((p) => p.is_bestseller).slice(0, limit);
}

/**
 * An active collection and its active products, looked up by id, falling back
 * to `fallbackSlug` when no id is configured (or the configured one is gone).
 */
export async function getCollectionWithProducts(
  id: string | null,
  fallbackSlug: string,
  limit = 4,
): Promise<{ collection: CollectionRef; products: ShopProduct[] } | null> {
  const live = await activeCollectionMap();
  const collection =
    (id ? live.get(id) : undefined) ?? [...live.values()].find((c) => c.slug === fallbackSlug);
  if (!collection) return null;

  const products = (await getShopProducts()).filter((p) => p.collections.some((c) => c.id === collection.id));
  return { collection, products: products.slice(0, limit) };
}

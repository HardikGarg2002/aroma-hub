import type { MetadataRoute } from "next";
import { getCollectionSummaries, getShopProducts, getTagTaxonomy } from "@/lib/catalog";
import { applyFilters, parseFilters } from "@/lib/shop-filters";
import { absoluteUrl } from "@/lib/site";

/** Next writes sitemap URLs into the XML as they are, so a bare "&" would make the file invalid. */
const xmlUrl = (url: string) => url.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Every indexable storefront page. Built from the cached catalogue reads. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections, groups] = await Promise.all([
    getShopProducts(),
    getCollectionSummaries(),
    getTagTaxonomy(),
  ]);

  // The shop's own filter options: groups hidden from the filters aren't landing pages.
  const { facets } = applyFilters(products, groups, parseFilters({}, groups));

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/shop"), changeFrequency: "weekly", priority: 0.9 },
    // Single-tag views (/shop?gender=women) are titled landing pages, linked from the header and home.
    ...facets.flatMap((g) =>
      g.options
        .filter((t) => t.count > 0)
        .map((t) => ({
          url: xmlUrl(absoluteUrl(`/shop?${g.slug}=${encodeURIComponent(t.slug)}`)),
          changeFrequency: "weekly" as const,
          priority: 0.6,
        })),
    ),
    { url: absoluteUrl("/collections"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/find-your-scent"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/help"), changeFrequency: "monthly", priority: 0.4 },
    ...collections.map((c) => ({
      url: xmlUrl(absoluteUrl(`/collections/${c.slug}`)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.id}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...(p.image_url ? { images: [xmlUrl(p.image_url)] } : {}),
    })),
  ];
}

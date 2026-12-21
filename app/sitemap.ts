import type { MetadataRoute } from "next";
import { getCollectionSummaries, getShopProducts, getTagTaxonomy } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";

/** Every indexable storefront page. Built from the cached catalogue reads. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections, groups] = await Promise.all([
    getShopProducts(),
    getCollectionSummaries(),
    getTagTaxonomy(),
  ]);

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/shop"), changeFrequency: "weekly", priority: 0.9 },
    // Single-tag views (/shop?gender=women) are titled landing pages, linked from the header and home.
    ...groups.flatMap((g) =>
      g.tags.map((t) => ({
        url: absoluteUrl(`/shop?${g.slug}=${encodeURIComponent(t.slug)}`),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ),
    { url: absoluteUrl("/collections"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/find-your-scent"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/help"), changeFrequency: "monthly", priority: 0.4 },
    ...collections.map((c) => ({
      url: absoluteUrl(`/collections/${c.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.id}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...(p.image_url ? { images: [p.image_url] } : {}),
    })),
  ];
}

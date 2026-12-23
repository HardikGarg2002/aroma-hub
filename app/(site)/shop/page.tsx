import type { Metadata } from "next";
import { getShopProducts, getTagTaxonomy } from "@/lib/catalog";
import { applyFilters, parseFilters } from "@/lib/shop-filters";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopProductCard } from "@/components/product/ShopProductCard";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

/** Heading for a single-tag view like /shop?gender=women, so header links land on a titled page. */
async function headingFor(params: Record<string, string | string[] | undefined>) {
  const groups = await getTagTaxonomy();
  const filters = parseFilters(params, groups);
  const picked = Object.entries(filters.tags).flatMap(([group, slugs]) =>
    slugs.map((slug) => {
      const tag = groups.find((g) => g.slug === group)?.tags.find((t) => t.slug === slug);
      return tag ? { ...tag, groupSlug: group } : undefined;
    }),
  );
  return picked.length === 1 && picked[0] ? picked[0] : null;
}

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const tag = await headingFor(await searchParams);
  // Filtered, sorted and priced views all point search engines at one page;
  // a single-tag view like /shop?gender=women is its own landing page.
  return tag
    ? {
        title: `${tag.name} fragrances`,
        description: tag.description ?? `Aromahub fragrances: ${tag.name}.`,
        alternates: { canonical: `/shop?${tag.groupSlug}=${encodeURIComponent(tag.slug)}` },
      }
    : {
        title: "Shop All",
        description: "Every Aromahub fragrance in one place.",
        alternates: { canonical: "/shop" },
      };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const params = await searchParams;
  const [all, groups, tag] = await Promise.all([getShopProducts(), getTagTaxonomy(), headingFor(params)]);

  const filters = parseFilters(params, groups);
  const { products, facets, priceRange } = applyFilters(all, groups, filters);

  return (
    <section className="shell pb-24 pt-36 md:pb-32 md:pt-44">
      <SectionHeading
        as="h1"
        label={tag ? "Shop" : "Shop All"}
        title={tag ? tag.name : "Every fragrance"}
        intro={tag?.description ?? `${all.length} ${all.length === 1 ? "composition" : "compositions"}, each in extrait strength.`}
        rule={false}
      />

      <ShopBrowser
        facets={facets}
        filters={filters}
        priceRange={priceRange}
        currency={all[0]?.currency ?? "CAD"}
        total={products.length}
      >
        {all.length === 0 ? (
          <p className="py-16 text-center text-muted">New fragrances are on their way.</p>
        ) : products.length === 0 ? (
          <p className="py-16 text-center text-muted">Nothing matches those filters. Try removing one.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:gap-x-8 lg:gap-y-16">
            {products.map((product, i) => (
              <FadeIn key={product.id} as="li" delay={(i % 3) * 0.07} y={32}>
                <ShopProductCard product={product} sizes="(max-width: 768px) 46vw, (max-width: 1024px) 31vw, 24vw" />
              </FadeIn>
            ))}
          </ul>
        )}
      </ShopBrowser>
    </section>
  );
}

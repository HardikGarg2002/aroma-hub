import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getCollectionBySlug, getTagTaxonomy } from "@/lib/catalog";
import { applyFilters, parseFilters } from "@/lib/shop-filters";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopProductCard } from "@/components/product/ShopProductCard";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

// Admin saves revalidate this page immediately; this also picks up edits
// made directly in the database.
export const revalidate = 60;

/** Shared by generateMetadata and the page, so the collection is fetched once. */
const loadCollection = cache(getCollectionBySlug);

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const found = await loadCollection((await params).slug);
  if (!found) return { title: "Collection not found" };
  const { collection } = found;
  return {
    title: collection.name,
    description: collection.description ?? `Aromahub fragrances in the ${collection.name} collection.`,
    openGraph: collection.image_url ? { images: [collection.image_url] } : undefined,
  };
}

/** One collection's products, with the same filters and sorting as the shop. */
export default async function CollectionPage({ params, searchParams }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [found, groups, query] = await Promise.all([loadCollection(slug), getTagTaxonomy(), searchParams]);
  if (!found) notFound();

  const { collection, products: all } = found;
  const filters = parseFilters(query, groups);
  const { products, facets, priceRange } = applyFilters(all, groups, filters);
  const count = `${all.length} ${all.length === 1 ? "fragrance" : "fragrances"}`;

  return (
    <section className="shell pb-24 pt-36 md:pb-32 md:pt-44">
      <nav aria-label="Breadcrumb" className="mb-8 text-[11px] uppercase tracking-[0.18em] text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/collections" className="hover:text-ink">
              Collections
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink">
            {collection.name}
          </li>
        </ol>
      </nav>

      <SectionHeading
        label={count}
        title={collection.name}
        intro={collection.description ?? undefined}
      />

      <ShopBrowser
        facets={facets}
        filters={filters}
        priceRange={priceRange}
        currency={all[0]?.currency ?? "CAD"}
        total={products.length}
        basePath={`/collections/${collection.slug}`}
      >
        {all.length === 0 ? (
          <p className="py-16 text-center text-muted">
            Nothing in this collection yet.{" "}
            <Link href="/shop" className="underline underline-offset-4 hover:text-ink">
              Shop all fragrances
            </Link>
          </p>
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

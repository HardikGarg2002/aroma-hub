import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getProductDetail, getRelatedProducts, getTagTaxonomy, type ProductDetail } from "@/lib/catalog";
import { getProductReviews, type PublicReview, type RatingSummary } from "@/lib/reviews";
import { getSiteSettings } from "@/lib/settings";
import { getShippingRules } from "@/lib/shipping";
import { describeShipping } from "@/lib/shipping/rules";
import type { ShippingRules } from "@/types/shipping";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ShopProductCard } from "@/components/product/ShopProductCard";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { Stars } from "@/components/reviews/Stars";
import { DEFAULT_OG_IMAGE, OG_DEFAULTS, SITE_NAME, absoluteUrl } from "@/lib/site";


/** Shared by generateMetadata and the page, so the product is fetched once. */
const loadProduct = cache(getProductDetail);

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const product = await loadProduct((await params).id);
  if (!product) return { title: "Product not found" };

  const description =
    product.description ?? (product.inspired_by ? `Inspired by ${product.inspired_by}.` : undefined);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: {
      ...OG_DEFAULTS,
      title: product.name,
      description,
      images: [product.image_url ?? DEFAULT_OG_IMAGE],
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const product = await loadProduct((await params).id);
  if (!product) notFound();

  const [related, settings, taxonomy, shipping, { reviews, summary }] = await Promise.all([
    getRelatedProducts(product),
    getSiteSettings(),
    getTagTaxonomy(),
    getShippingRules(),
    getProductReviews(product.id),
  ]);
  // One Details row per tag group the product has tags in, e.g. "Mood: Warm & cozy".
  const tagRows = taxonomy
    .map((g) => ({ group: g, tags: product.tags.filter((t) => t.group_id === g.id) }))
    .filter((r) => r.tags.length > 0);
  const { notes } = product;
  const hasNotes = notes.top.length + notes.heart.length + notes.base.length > 0;
  const primary = product.collections[0];

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so catalogue text can't close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product, reviews, summary)).replace(/</g, "\\u003c") }}
      />
      <section className="shell pb-20 pt-32 md:pb-28 md:pt-40">
        <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.18em] text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/shop" className="hover:text-ink">
                Shop
              </Link>
            </li>
            {primary && (
              <>
                <li aria-hidden>/</li>
                <li>
                  <Link href={`/collections/${primary.slug}`} className="hover:text-ink">
                    {primary.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          {/* Images — pinned while the details scroll on large screens */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="lg:py-6">
            {product.collections.length > 0 && (
              <p className="label text-accent">{product.collections.map((c) => c.name).join(" · ")}</p>
            )}
            <h1 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.5rem)] leading-[0.98]">{product.name}</h1>
            {summary && (
              <a href="#reviews" className="mt-4 inline-flex items-center gap-2 text-[13px] text-muted hover:text-ink">
                <Stars rating={summary.average} />
                <span className="tabular-nums">
                  {summary.average.toFixed(1)} · {summary.count} {summary.count === 1 ? "review" : "reviews"}
                </span>
              </a>
            )}
            {product.inspired_by && (
              <p className="mt-4 text-[15px] text-muted">
                <span>Inspired by :</span>{" "}
                <span className="text-[19px] text-ink md:text-[21px]">{product.inspired_by}</span>
              </p>
            )}
            <div className="mt-6">
              <ProductPurchase product={product} whatsapp={settings.whatsapp.enabled ? settings.whatsapp : null} />
            </div>

            <p className="mt-5 text-[13px] text-muted">
              {shippingNote(shipping)} Taxes calculated at checkout.
            </p>

            {product.description && (
              <div className="mt-12 border-t border-line pt-8">
                <h2 className="label">Description</h2>
                <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                  {product.description}
                </p>
              </div>
            )}

            {hasNotes && (
              <div className="mt-10 border-t border-line pt-8">
                <h2 className="label">Notes</h2>
                <dl className="mt-5 grid gap-5 sm:grid-cols-3">
                  <NoteTier label="Top" hint="First impression" notes={notes.top} />
                  <NoteTier label="Heart" hint="The character" notes={notes.heart} />
                  <NoteTier label="Base" hint="What lingers" notes={notes.base} />
                </dl>
              </div>
            )}

            <div className="mt-10 border-t border-line pt-8">
              <h2 className="label">Details</h2>
              <dl className="mt-4 divide-y divide-line text-[14px]">
                <Detail label="Concentration" value="Extrait de parfum" />
                {tagRows.map(({ group, tags }) => (
                  <Detail
                    key={group.id}
                    label={group.name}
                    value={tags.map((t, i) => (
                      <span key={t.id}>
                        {i > 0 && ", "}
                        <Link href={`/shop?${group.slug}=${t.slug}`} className="underline-offset-4 hover:underline">
                          {t.name}
                        </Link>
                      </span>
                    ))}
                  />
                ))}
                <Detail label="Sizes" value={product.size_options.join(", ") || "—"} />
                {product.collections.length > 0 && (
                  <Detail
                    label="Collections"
                    value={product.collections.map((c, i) => (
                      <span key={c.id}>
                        {i > 0 && ", "}
                        <Link href={`/collections/${c.slug}`} className="underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                      </span>
                    ))}
                  />
                )}
                <Detail label="Reference" value={<span className="font-mono text-[13px]">{product.product_code}</span>} />
              </dl>
            </div>
          </div>
        </div>
      </section>

      <ProductReviews reviews={reviews} summary={summary} />

      {related.length > 0 && (
        <section className="shell border-t border-line pb-24 pt-20 md:pb-32 md:pt-28">
          <SectionHeading
            label={primary ? `More from ${primary.name}` : "Keep exploring"}
            title="You may also like"
          />
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:mt-16 lg:grid-cols-4 lg:gap-x-8">
            {related.map((p, i) => (
              <FadeIn key={p.id} as="li" delay={i * 0.07} y={32}>
                <ShopProductCard product={p} />
              </FadeIn>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** schema.org Product + BreadcrumbList, so search results can show price, stock and rating. */
function productJsonLd(product: ProductDetail, reviews: PublicReview[], summary: RatingSummary | null) {
  const url = absoluteUrl(`/products/${product.id}`);
  const primary = product.collections[0];
  const crumbs = [
    { name: "Shop", url: absoluteUrl("/shop") },
    ...(primary ? [{ name: primary.name, url: absoluteUrl(`/collections/${primary.slug}`) }] : []),
    { name: product.name, url },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.description ?? undefined,
        sku: product.product_code,
        image: product.images.length ? product.images : undefined,
        url,
        brand: { "@type": "Brand", name: SITE_NAME },
        aggregateRating: summary
          ? { "@type": "AggregateRating", ratingValue: summary.average, reviewCount: summary.count, bestRating: 5, worstRating: 1 }
          : undefined,
        review: reviews.length
          ? reviews.slice(0, 10).map((r) => ({
              "@type": "Review",
              reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
              author: { "@type": "Person", name: r.author_name },
              datePublished: r.created_at.slice(0, 10),
              name: r.title ?? undefined,
              reviewBody: r.body,
            }))
          : undefined,
        offers: product.variants.map((v) => ({
          "@type": "Offer",
          name: v.size,
          price: v.price.toFixed(2),
          priceCurrency: product.currency,
          availability: v.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          url,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
      },
    ],
  };
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-6 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

function NoteTier({ label, hint, notes }: { label: string; hint: string; notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <div className="border-l border-line pl-4">
      <dt>
        <span className="block font-display text-[22px] leading-none">{label}</span>
        <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-muted">{hint}</span>
      </dt>
      <dd className="mt-3 text-[14px] leading-relaxed text-ink-soft">{notes.join(" · ")}</dd>
    </div>
  );
}

function shippingNote(rules: ShippingRules) {
  const { freeFrom } = describeShipping(rules);
  return freeFrom ? `Complimentary shipping on orders over ${freeFrom}.` : "Shipping calculated at checkout.";
}

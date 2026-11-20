import Link from "next/link";
import type { CollectionRef, ShopProduct } from "@/lib/catalog";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopProductCard } from "@/components/product/ShopProductCard";

/**
 * Up to four products from the collection chosen under Admin > Storefront.
 * Deliberately asymmetric grid: cards break the baseline at lg so the block
 * reads as an editorial spread rather than a catalogue row.
 */
const OFFSETS = ["lg:mt-0", "lg:mt-20", "lg:mt-6", "lg:mt-28"];

export function SignatureScents({
  collection,
  products,
  title,
  intro,
}: {
  collection: CollectionRef;
  products: ShopProduct[];
  title: string;
  intro: string;
}) {
  return (
    <section id="signature" className="shell py-24 md:py-32 lg:py-40">
      <SectionHeading
        label={collection.name}
        title={title}
        intro={intro}
        action={
          <Link
            href="/collections"
            className="group inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.18em]"
          >
            All collections
            <span className="block h-px w-8 bg-ink transition-all duration-500 group-hover:w-14 group-hover:bg-accent" />
          </Link>
        }
      />

      <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 lg:mt-20 lg:grid-cols-4 lg:gap-x-8">
        {products.map((product, i) => (
          <FadeIn key={product.id} as="li" delay={i * 0.09} y={40} className={OFFSETS[i % OFFSETS.length]}>
            <ShopProductCard product={product} sizes="(max-width: 1024px) 46vw, 23vw" />
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}

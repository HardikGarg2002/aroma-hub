import Link from "next/link";
import type { CollectionRef, ShopProduct } from "@/lib/catalog";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopProductCard } from "@/components/product/ShopProductCard";

/** Up to four products from the collection chosen under Admin > Storefront. */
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
    <section id="signature" className="shell py-16 md:py-24">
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

      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:mt-14 lg:grid-cols-4 lg:gap-x-8">
        {products.map((product, i) => (
          <FadeIn key={product.id} as="li" delay={i * 0.09} y={40}>
            <ShopProductCard product={product} sizes="(max-width: 1024px) 46vw, 23vw" />
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}

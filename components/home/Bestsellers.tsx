import Link from "next/link";
import type { ShopProduct } from "@/lib/catalog";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopProductCard } from "@/components/product/ShopProductCard";

/**
 * Products flagged "Bestseller" in the admin, as a plain grid: every card has
 * its add-to-cart control in view, so this is the shortest path to checkout.
 */
export function Bestsellers({
  products,
  title,
  intro,
}: {
  products: ShopProduct[];
  title: string;
  intro: string;
}) {
  return (
    <section id="bestsellers" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        label="Bestsellers"
        title={title}
        intro={intro}
        action={
          <Link
            href="/shop"
            className="group inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.18em]"
          >
            Shop all
            <span className="block h-px w-8 bg-ink transition-all duration-500 group-hover:w-14 group-hover:bg-accent" />
          </Link>
        }
      />

      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:mt-14 lg:grid-cols-4 lg:gap-x-8">
        {products.map((product, i) => (
          <FadeIn key={product.id} as="li" delay={(i % 4) * 0.07} y={28}>
            <ShopProductCard product={product} sizes="(max-width: 1024px) 46vw, 23vw" />
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}

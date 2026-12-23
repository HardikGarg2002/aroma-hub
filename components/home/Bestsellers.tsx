import Link from "next/link";
import type { ShopProduct } from "@/lib/catalog";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopProductCard } from "@/components/product/ShopProductCard";

/**
 * Products flagged "Bestseller" in the admin. Every card has its add-to-cart
 * control in view, so this is the shortest path to checkout.
 *
 * Below lg the cards sit in one swipeable, snapping row that bleeds to the
 * screen edges (a peek of the next card hints that it scrolls) instead of
 * stacking into rows; from lg up it is a plain four-column grid.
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

      <ul className="hide-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overflow-y-hidden px-5 pb-2 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:mt-14 lg:grid lg:snap-none lg:grid-cols-4 lg:gap-x-8 lg:gap-y-12 lg:overflow-visible lg:px-0 lg:pb-0">
        {products.map((product, i) => (
          <FadeIn
            key={product.id}
            as="li"
            delay={(i % 4) * 0.07}
            y={28}
            className="w-[40vw] shrink-0 snap-start md:w-[28vw] lg:w-auto"
          >
            <ShopProductCard
              product={product}
              sizes="(max-width: 768px) 40vw, (max-width: 1024px) 28vw, 23vw"
            />
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}

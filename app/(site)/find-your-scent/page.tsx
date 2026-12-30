import type { Metadata } from "next";
import Link from "next/link";
import { getShopProducts, getTagTaxonomy } from "@/lib/catalog";
import { applyFilters, parseFilters } from "@/lib/shop-filters";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopCta } from "@/components/home/ShopCta";
import { getShippingRules } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Find your scent",
  description: "Choose an Aromahub fragrance by mood, scent family, occasion or season.",
  alternates: { canonical: "/find-your-scent" },
};

/**
 * Every way into the catalogue on one page: a section per tag group, a link
 * per tag. Built from Admin > Tags, so a new group or tag appears by itself;
 * tags with no active products are left out.
 */
export default async function FindYourScentPage() {
  const [products, groups, shipping] = await Promise.all([getShopProducts(), getTagTaxonomy(), getShippingRules()]);
  const { facets } = applyFilters(products, groups, parseFilters({}, groups));

  const sections = facets
    .map((facet) => ({
      ...facet,
      options: facet.options
        .filter((o) => o.count > 0)
        .map((o) => ({
          ...o,
          description: groups.find((g) => g.slug === facet.slug)?.tags.find((t) => t.slug === o.slug)?.description,
        })),
    }))
    .filter((s) => s.options.length > 0);

  return (
    <>
      <section className="shell pb-20 pt-36 md:pb-28 md:pt-44">
        <SectionHeading
          as="h1"
          label="Scent guide"
          title="Find your scent"
          intro="Not sure where to begin? Pick what matters most to you, then narrow it down with the filters."
        />

        <div className="divide-y divide-line">
          {sections.map((section) => (
            <section
              key={section.slug}
              id={section.slug}
              aria-labelledby={`${section.slug}-heading`}
              className="grid scroll-mt-28 gap-6 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-10 md:py-16"
            >
              <h2 id={`${section.slug}-heading`} className="font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-tight">
                By {section.name.toLowerCase()}
              </h2>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {section.options.map((option, i) => (
                  <FadeIn
                    key={option.slug}
                    as="li"
                    delay={(i % 2) * 0.06}
                    y={16}
                    // The section divider closes the list, so the last row keeps no
                    // underline of its own (that read as a stray double rule): the
                    // last item, and on two columns also the left cell of a full last row.
                    className="[&:last-child>a]:border-b-0 sm:[&:nth-last-child(2):nth-child(odd)>a]:border-b-0"
                  >
                    <Link
                      href={`/shop?${section.slug}=${option.slug}`}
                      className="group block h-full border-b border-line py-5"
                    >
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="font-display text-[1.35rem] leading-tight transition-colors duration-300 group-hover:text-accent">
                          {option.name}
                        </span>
                        <span className="shrink-0 text-[12px] text-muted">
                          {option.count} {option.count === 1 ? "fragrance" : "fragrances"}
                        </span>
                      </span>
                      {option.description && (
                        <span className="mt-2 block text-[14px] leading-relaxed text-muted">{option.description}</span>
                      )}
                    </Link>
                  </FadeIn>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <ShopCta shipping={shipping} />
    </>
  );
}

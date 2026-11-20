import Image from "next/image";
import Link from "next/link";
import type { ShopTag } from "@/lib/catalog";
import { BLUR, canOptimize } from "@/lib/images";
import { cn } from "@/lib/cn";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Washes for moods without an image yet, cycled in tile order. */
const WASHES = [
  "from-[var(--color-fresh)] to-[var(--color-bone)]",
  "from-[var(--color-amber)] to-[var(--color-bone-deep)]",
  "from-[var(--color-ink-soft)] to-[var(--color-ink)]",
  "from-[var(--color-floral)] to-[var(--color-bone)]",
  "from-[var(--color-accent-soft)] to-[var(--color-floral)]",
  "from-[var(--color-fresh)] to-[var(--color-floral)]",
];

/**
 * "Shop by mood": one tile per active Mood tag, linking to the filtered shop.
 * Image and description come from the tag (Admin > Tags).
 */
export function MoodTiles({
  groupSlug,
  moods,
  title,
  intro,
}: {
  groupSlug: string;
  moods: ShopTag[];
  title: string;
  intro: string;
}) {
  return (
    <section id="moods" className="shell py-20 md:py-28">
      <SectionHeading label="Moods" title={title} intro={intro} />

      <ul className="mt-12 grid grid-cols-2 gap-3 md:gap-5 lg:mt-16 lg:grid-cols-3">
        {moods.map((mood, i) => {
          const dark = !mood.image_url && i % WASHES.length === 2;
          return (
            <FadeIn key={mood.id} as="li" delay={(i % 3) * 0.08} y={28}>
              <Link
                href={`/shop?${groupSlug}=${mood.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[2px] bg-paper sm:aspect-[5/4]"
              >
                {mood.image_url ? (
                  <>
                    <Image
                      src={mood.image_url}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 46vw, 31vw"
                      placeholder="blur"
                      blurDataURL={BLUR}
                      unoptimized={!canOptimize(mood.image_url)}
                      className="object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.05]"
                    />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                  </>
                ) : (
                  <div
                    aria-hidden
                    className={cn(
                      "absolute inset-0 bg-gradient-to-br transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.05]",
                      WASHES[i % WASHES.length],
                    )}
                  />
                )}

                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-6",
                    mood.image_url || dark ? "text-bone" : "text-ink",
                  )}
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-[clamp(1.35rem,2.6vw,2.1rem)] leading-[1.05]">{mood.name}</h3>
                    {mood.description && (
                      <p className="mt-1.5 line-clamp-2 hidden text-[13px] opacity-80 sm:block">{mood.description}</p>
                    )}
                  </div>
                  <span
                    aria-hidden
                    className="mb-1 block h-px w-6 shrink-0 bg-current transition-all duration-500 group-hover:w-12"
                  />
                </div>
              </Link>
            </FadeIn>
          );
        })}
      </ul>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { ShopTag } from "@/lib/catalog";
import { BLUR, MOOD_IMAGES, canOptimize } from "@/lib/images";
import { cn } from "@/lib/cn";
import { FadeIn } from "@/components/ui/FadeIn";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** The mood given the large tile. If it's switched off, the first mood takes over. */
const HERO_SLUG = "dark-mysterious";

/** Card colour per mood, matched to its photo. */
const SURFACES: Record<string, string> = {
  "fresh-clean": "bg-paper/45",
  "warm-cozy": "bg-[#d1944d]",
  "romantic-soft": "bg-[#eed7cf]",
  "sweet-fruity": "bg-[#f3d2a1]",
  "fresh-floral": "bg-[#bec8a8]",
};

/** For moods added in the admin, cycled in tile order. */
const FALLBACK_SURFACES = ["bg-fresh", "bg-floral", "bg-amber", "bg-bone-deep"];

/**
 * Column spans (out of 6) for the cards beside the hero, by how many there
 * are, so every count fills whole rows. Cards past the sixth go underneath.
 */
const SPANS: Record<number, readonly Span[]> = {
  1: [6],
  2: [6, 6],
  3: [6, 3, 3],
  4: [3, 3, 3, 3],
  5: [3, 3, 2, 2, 2],
  6: [2, 2, 2, 2, 2, 2],
};

type Span = 2 | 3 | 6;

const SPAN_CLASS: Record<Span, string> = {
  2: "md:col-span-2",
  3: "col-span-2 md:col-span-3",
  6: "col-span-2 md:col-span-6",
};

const ASPECT_CLASS: Record<Span, string> = {
  2: "md:aspect-[8/7]",
  3: "aspect-[7/4]",
  6: "aspect-[7/4] md:aspect-[3/1]",
};

/**
 * "Shop by mood": a large hero mood beside a mosaic of supporting cards, one
 * per active Mood tag, each linking to the filtered shop. Names, order,
 * images and descriptions come from the tags (Admin > Tags); moods without an
 * uploaded image use the built-in photo for their slug, if there is one.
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
  const hero = moods.find((m) => m.slug === HERO_SLUG) ?? moods[0];
  if (!hero) return null;

  const supporting = moods.filter((m) => m.id !== hero.id);
  const beside = supporting.slice(0, 6);
  const below = supporting.slice(6);
  const spans = SPANS[beside.length] ?? [];
  const hrefFor = (mood: ShopTag) => `/shop?${groupSlug}=${mood.slug}`;

  return (
    <section id="moods" className="shell py-16 md:py-24">
      <SectionHeading label="Moods" title={title} intro={intro} rule={false} className="[&_p]:text-balance" />

      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-6 md:gap-5 lg:mt-12 lg:grid-cols-[minmax(0,4.6fr)_repeat(6,minmax(0,1fr))] xl:gap-6">
        <FadeIn as="li" y={36} className="col-span-2 md:col-span-6 lg:col-span-1 lg:row-span-2">
          <HeroCard mood={hero} href={hrefFor(hero)} />
        </FadeIn>

        {beside.map((mood, i) => {
          const span = spans[i];
          return (
            <MoodCard
              key={mood.id}
              mood={mood}
              href={hrefFor(mood)}
              index={i}
              span={span}
              // On phones small cards pair up; an odd one out gets its own row.
              alone={span === 2 && i === beside.length - 1 && spans.filter((s) => s === 2).length % 2 === 1}
            />
          );
        })}
      </ul>

      {below.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-6 md:gap-5 xl:mt-6 xl:gap-6">
          {below.map((mood, i) => (
            <MoodCard
              key={mood.id}
              mood={mood}
              href={hrefFor(mood)}
              index={i}
              span={2}
              alone={i === below.length - 1 && below.length % 2 === 1}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function HeroCard({ mood, href }: { mood: ShopTag; href: string }) {
  const image = imageFor(mood);

  return (
    <Link href={href} className="group flex h-full flex-col rounded-[20px]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-ink sm:aspect-[16/11] lg:aspect-auto lg:min-h-[340px] lg:flex-1">
        {image && (
          <ParallaxImage
            src={image}
            alt=""
            strength={0.06}
            scale={1.14}
            sizes="(max-width: 1023px) 92vw, 40vw"
            unoptimized={!canOptimize(image)}
            className="absolute inset-0"
          />
        )}
      </div>

      {/* Same minimum height as the small cards' captions, so the photos'
          bottom edges line up across the row. */}
      <div className="px-1 pt-4 lg:min-h-[96px]">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-[clamp(2rem,3vw,2.9rem)] leading-[1.05]">{mood.name}</h3>
          <Arrow long className="w-12 lg:w-14" />
        </div>
        <Discover className="mt-2 block" />
        <Description mood={mood} />
      </div>
    </Link>
  );
}

function MoodCard({
  mood,
  href,
  index,
  span,
  alone,
}: {
  mood: ShopTag;
  href: string;
  index: number;
  span: Span;
  alone: boolean;
}) {
  const image = imageFor(mood);
  const small = span === 2;

  return (
    <FadeIn as="li" y={36} delay={0.1 + index * 0.08} className={cn(SPAN_CLASS[span], alone && "col-span-2")}>
      <Link
        href={href}
        className={cn(
          "group flex h-full flex-col overflow-hidden rounded-[20px] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift motion-reduce:hover:translate-y-0",
          SURFACES[mood.slug] ?? FALLBACK_SURFACES[index % FALLBACK_SURFACES.length],
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden rounded-[20px]",
            small && (alone ? "aspect-[7/4]" : "aspect-[8/7]"),
            ASPECT_CLASS[span],
          )}
        >
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes={
                small
                  ? `(max-width: 767px) ${alone ? 92 : 46}vw, (max-width: 1023px) 30vw, 20vw`
                  : "(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 30vw"
              }
              placeholder="blur"
              blurDataURL={BLUR}
              unoptimized={!canOptimize(image)}
              className="object-cover"
            />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-paper/50 to-transparent" />
          )}
        </div>

        {small ? (
          <div className="flex-1 px-3 pb-4 pt-4 lg:min-h-[96px] xl:px-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[clamp(1.35rem,1.8vw,1.8rem)] leading-[1.1]">{mood.name}</h3>
              <Arrow className="w-5" />
            </div>
            <Discover className="mt-2 block" />
            <Description mood={mood} />
          </div>
        ) : (
          <div className="flex-1 px-4 py-4 xl:px-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[clamp(1.5rem,2vw,2.1rem)] leading-[1.1]">{mood.name}</h3>
              <span className="flex shrink-0 items-center gap-2">
                <Discover />
                <Arrow className="w-5" />
              </span>
            </div>
            <Description mood={mood} />
          </div>
        )}
      </Link>
    </FadeIn>
  );
}

/** The tag's own image, else the built-in photo for its slug. */
function imageFor(mood: ShopTag): string | null {
  return mood.image_url || MOOD_IMAGES[mood.slug] || null;
}

function Description({ mood }: { mood: ShopTag }) {
  if (!mood.description) return null;
  return <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-ink/75">{mood.description}</p>;
}

function Discover({ className }: { className?: string }) {
  return <span className={cn("text-[11px] font-medium uppercase tracking-[0.08em]", className)}>Discover</span>;
}

function Arrow({ long = false, className }: { long?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={long ? "0 0 56 20" : "0 0 20 14"}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "shrink-0 transition-transform duration-500 ease-out-expo group-hover:translate-x-1",
        className,
      )}
    >
      <path d={long ? "M1 10h54M46 1l9 9-9 9" : "M1 7h18M13 1l6 6-6 6"} />
    </svg>
  );
}

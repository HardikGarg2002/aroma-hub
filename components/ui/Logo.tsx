import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * The brand logo, cropped from the master artwork into transparent PNGs tinted
 * with the site's ink colour (see public/brand).
 *
 * - `wordmark`: "AROMA HUB / LUXURY PERFUMES", for headers and bars.
 * - `horizontal`: the floral "A" monogram beside the wordmark.
 * - `stacked`: the monogram over "AROMA HUB", without the tagline, which is
 *   unreadable at header size. Used in the header.
 * - `full`: the floral "A" monogram stacked over the wordmark.
 *
 * Size it by height (e.g. `h-10`); the width follows the aspect ratio.
 */
const VARIANTS = {
  wordmark: { src: "/brand/logo-wordmark.png", width: 943, height: 211 },
  horizontal: { src: "/brand/logo-horizontal.png", width: 1293, height: 306 },
  stacked: { src: "/brand/logo-stacked.png", width: 943, height: 675 },
  full: { src: "/brand/logo-full.png", width: 943, height: 751 },
} as const;

export function Logo({
  variant = "wordmark",
  className,
  preload,
  decorative,
}: {
  variant?: keyof typeof VARIANTS;
  className?: string;
  /** Fetch early: for a logo that is visible on first paint. */
  preload?: boolean;
  /** Hide from assistive tech when a parent already names it. */
  decorative?: boolean;
}) {
  const { src, width, height } = VARIANTS[variant];
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={decorative ? "" : "Aromahub"}
      preload={preload}
      // Pixel-perfect at the small sizes it is shown at; skips re-encoding.
      unoptimized
      className={cn("block w-auto select-none", className)}
      draggable={false}
    />
  );
}

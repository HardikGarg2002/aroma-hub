"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { BLUR, canOptimize } from "@/lib/images";

/**
 * Product page images: a swipeable, scroll-snapping frame with prev/next
 * arrows over it and thumbnails below. With a single image it is just the frame.
 *
 * Until the two-column layout, thumbnails stay in one row that scrolls
 * sideways, so more images never push the name and price further down.
 */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const several = images.length > 1;

  const show = (i: number) => {
    if (track.current) scrollSideways(track.current, i * track.current.clientWidth);
  };

  // Keep the current thumbnail in view, centred where there's room. Not
  // scrollIntoView, which could also move the page.
  useEffect(() => {
    const row = thumbs.current;
    const thumb = row?.children[active];
    if (!row || !(thumb instanceof HTMLElement)) return;
    scrollSideways(row, thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2);
  }, [active]);

  if (images.length === 0) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-paper">
        <div className="absolute inset-0 flex items-center justify-center font-display text-9xl text-ink/10">
          {name.charAt(0)}
        </div>
      </div>
    );
  }

  return (
    <div role="group" aria-label={`${name} images`}>
      <div className="relative">
        <div
          ref={track}
          // Focusable so the arrow keys can scroll it.
          tabIndex={several ? 0 : undefined}
          onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-[2px] bg-paper [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <div key={src} className="relative h-full w-full shrink-0 snap-center">
              <Image
                src={src}
                alt={several ? `${name}, image ${i + 1} of ${images.length}` : name}
                fill
                preload={i === 0}
                sizes="(max-width: 1024px) 92vw, 52vw"
                placeholder="blur"
                blurDataURL={BLUR}
                unoptimized={!canOptimize(src)}
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {several && (
          <>
            <GalleryArrow direction="prev" disabled={active === 0} onClick={() => show(active - 1)} />
            <GalleryArrow direction="next" disabled={active === images.length - 1} onClick={() => show(active + 1)} />
          </>
        )}
      </div>

      {several && (
        <ul
          ref={thumbs}
          // The padding, cancelled by the margin, keeps focus rings from being clipped.
          className="relative -mx-1.5 -mb-1.5 mt-1.5 flex gap-2.5 overflow-x-auto p-1.5 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active ? "true" : undefined}
                className={cn(
                  "relative block h-20 w-16 overflow-hidden rounded-[2px] border bg-paper transition-[opacity,border-color]",
                  i === active ? "border-ink" : "border-transparent opacity-60 hover:opacity-100",
                )}
              >
                <Image src={src} alt="" fill sizes="64px" unoptimized={!canOptimize(src)} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Round prev/next button over the frame. Dims at either end instead of wrapping around. */
function GalleryArrow({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const prev = direction === "prev";
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      aria-label={prev ? "Previous image" : "Next image"}
      // aria-disabled, not disabled: a button that becomes disabled while
      // focused drops focus to the page, losing a keyboard user's place.
      aria-disabled={disabled || undefined}
      className={cn(
        "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-bone/85 text-ink shadow-sm backdrop-blur-sm transition-[opacity,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        prev ? "left-3" : "right-3",
        disabled ? "cursor-default opacity-40" : "hover:bg-bone",
      )}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d={prev ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function scrollSideways(el: HTMLElement, left: number) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
}

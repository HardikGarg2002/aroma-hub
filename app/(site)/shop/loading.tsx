import { LoadingRegion, SectionHeadingSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";

/**
 * Shown on the way into /shop. Changing filters on the page doesn't come back
 * here: the boundary ignores search params, so ShopBrowser's own pending state
 * (the dimmed grid) covers those.
 */
export default function ShopLoading() {
  return (
    <LoadingRegion label="Loading fragrances" className="shell pb-24 pt-36 md:pb-32 md:pt-44">
      <SectionHeadingSkeleton />

      <div className="mt-10 lg:mt-14">
        <div className="flex items-center justify-between gap-4 border-y border-line py-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-36" />
        </div>

        <div className="mt-8 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          <div className="hidden divide-y divide-line lg:block">
            {[4, 3, 2].map((options, i) => (
              <div key={i} className="py-5 first:pt-0">
                <Skeleton className="h-3 w-20" />
                <div className="mt-4 space-y-3">
                  {Array.from({ length: options }, (_, j) => (
                    <Skeleton key={j} className="h-4 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <ProductGridSkeleton
            count={6}
            className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:gap-x-8 lg:gap-y-16"
          />
        </div>
      </div>
    </LoadingRegion>
  );
}

import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";

export default function ProductLoading() {
  return (
    <LoadingRegion label="Loading fragrance" className="shell pb-20 pt-32 md:pb-28 md:pt-40">
      {/* Breadcrumb */}
      <Skeleton className="h-3 w-56" />

      <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
        <Skeleton className="aspect-[4/5] w-full" />

        <div className="lg:py-6">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-4 h-[clamp(2.6rem,5.5vw,4.5rem)] w-4/5" />
          <Skeleton className="mt-4 h-4 w-1/2" />

          {/* Price, sizes, add to cart */}
          <Skeleton className="mt-6 h-8 w-36" />
          <Skeleton className="mt-10 h-3 w-12" />
          <div className="mt-3 flex gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-20" />
            ))}
          </div>
          <Skeleton className="mt-6 h-14 w-full" />
          <Skeleton className="mt-5 h-3 w-3/4" />

          {/* Description */}
          <div className="mt-12 border-t border-line pt-8">
            <Skeleton className="h-3 w-24" />
            <div className="mt-4 space-y-2.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>

          {/* Notes */}
          <div className="mt-10 border-t border-line pt-8">
            <Skeleton className="h-3 w-16" />
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="border-l border-line pl-4">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="mt-2 h-3 w-24" />
                  <Skeleton className="mt-3 h-4 w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}

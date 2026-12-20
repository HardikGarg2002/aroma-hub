import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";

export default function SearchLoading() {
  return (
    <LoadingRegion label="Searching" className="shell pb-24 pt-36 md:pb-32 md:pt-44">
      <span className="label text-muted">Search</span>
      <div className="mt-4 flex items-center gap-4 border-b border-ink pb-3">
        <Skeleton className="h-[clamp(2.5rem,6.25vw,4.5rem)] flex-1" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="mt-6 h-4 w-40" />

      <ProductGridSkeleton
        count={8}
        className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-x-8"
      />
    </LoadingRegion>
  );
}

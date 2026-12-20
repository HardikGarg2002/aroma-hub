import { Skeleton } from "@/components/ui/Skeleton";

/** Same footprint as ShopProductCard: 4:5 image, name and price row, cart button. */
export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5] w-full" />
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-5 w-3/4 md:h-6" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <Skeleton className="h-4 w-14" />
          <Skeleton className="mt-2 h-3 w-10" />
        </div>
      </div>
      <Skeleton className="mt-4 h-10 w-full" />
    </div>
  );
}

/** A grid of card placeholders, laid out like the shop and search grids. */
export function ProductGridSkeleton({ count, className }: { count: number; className: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

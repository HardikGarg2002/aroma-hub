import { LoadingRegion, SectionHeadingSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function CollectionsLoading() {
  return (
    <LoadingRegion label="Loading collections" className="shell pb-24 pt-36 md:pb-32 md:pt-44">
      <SectionHeadingSkeleton />

      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:mt-16 lg:grid-cols-4 lg:gap-x-8">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[4/5] w-full" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <Skeleton className="mt-3 h-3 w-20" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

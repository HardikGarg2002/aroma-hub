import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton } from "@/components/admin/AdminSkeletons";

// In the (list) route group so this skeleton wraps only the list, not the [id] editor beside it.
/** One bordered table per tag group. */
export default function TagsLoading() {
  return (
    <LoadingRegion label="Loading tags">
      <AdminHeaderSkeleton action />

      <div className="mt-8 space-y-8">
        {[4, 3].map((rows, g) => (
          <div key={g} className="overflow-hidden rounded-lg border border-line bg-paper">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-bone/60 px-4 py-3">
              <Skeleton className="h-7 w-32" />
              <Skeleton className="h-7 w-24 rounded-md" />
            </div>
            <div className="divide-y divide-line">
              {Array.from({ length: rows }, (_, r) => (
                <div key={r} className="flex items-center gap-6 px-4 py-3">
                  <Skeleton className="h-4 flex-[2]" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

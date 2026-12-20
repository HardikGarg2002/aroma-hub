import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminSectionSkeleton } from "@/components/admin/AdminSkeletons";

export default function OrderLoading() {
  return (
    <LoadingRegion label="Loading order">
      <AdminHeaderSkeleton back />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Line items and totals */}
        <div className="min-w-0 rounded-lg border border-line bg-paper">
          <div className="border-b border-line px-6 py-4">
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <Skeleton className="size-[52px] shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-1.5 h-3 w-1/3" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
          <div className="space-y-2.5 border-t border-line px-6 py-4">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
            <div className="flex justify-between border-t border-line pt-3">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <AdminSectionSkeleton fields={2} />
          <AdminSectionSkeleton fields={1} />
          <AdminSectionSkeleton fields={1} />
        </div>
      </div>
    </LoadingRegion>
  );
}

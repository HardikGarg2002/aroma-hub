import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminPillsSkeleton, AdminTableSkeleton } from "@/components/admin/AdminSkeletons";
import { cn } from "@/lib/cn";

export default function TaxesLoading() {
  return (
    <LoadingRegion label="Loading taxes">
      <AdminHeaderSkeleton />
      <AdminPillsSkeleton count={5} />

      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className={cn("rounded-lg border border-line bg-paper p-3 sm:p-5", i === 0 && "col-span-3 lg:col-span-1")}
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className={cn("mt-2", i === 0 ? "h-12 w-40" : "h-7 w-20 sm:h-9")} />
          </div>
        ))}
      </div>
      <Skeleton className="mt-2 h-3 w-80 max-w-full" />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-lg border border-line bg-paper p-5">
            <Skeleton className="mb-4 h-4 w-40" />
            <Skeleton className="h-64 w-full" />
          </div>
        ))}
      </div>

      <AdminTableSkeleton columns={6} rows={13} className="mt-4" />
    </LoadingRegion>
  );
}

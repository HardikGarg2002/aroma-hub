import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminPillsSkeleton } from "@/components/admin/AdminSkeletons";
import { cn } from "@/lib/cn";

/**
 * The dashboard. It sits in its own route group so this skeleton wraps only
 * the dashboard: a loading.tsx at (panel) level would also be the fallback
 * around every other admin route, and flash before their own skeleton.
 */
export default function DashboardLoading() {
  return (
    <LoadingRegion label="Loading dashboard">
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
            <Skeleton className="mt-2 h-3 w-28" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-2 h-3 w-80 max-w-full" />

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <CardSkeleton className="lg:col-span-2">
          <Skeleton className="aspect-[3/1] w-full" />
        </CardSkeleton>
        <CardSkeleton>
          <RowsSkeleton rows={5} />
        </CardSkeleton>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <CardSkeleton>
          <RowsSkeleton rows={5} />
        </CardSkeleton>
        <CardSkeleton>
          <RowsSkeleton rows={6} />
        </CardSkeleton>
      </div>
    </LoadingRegion>
  );
}

function CardSkeleton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("min-w-0 rounded-lg border border-line bg-paper p-5", className)}>
      <Skeleton className="mb-4 h-4 w-32" />
      {children}
    </div>
  );
}

function RowsSkeleton({ rows }: { rows: number }) {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center justify-between gap-3 py-3">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

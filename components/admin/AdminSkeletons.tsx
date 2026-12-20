import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Placeholders for the admin loading.tsx files, each matching the footprint of
 * the component it stands in for so nothing jumps when the page arrives.
 */

/** AdminPageHeader, optionally with the "← Back" link above it and an action button. */
export function AdminHeaderSkeleton({ back = false, action = false }: { back?: boolean; action?: boolean }) {
  return (
    <>
      {back && <Skeleton className="mb-3 h-4 w-24" />}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <Skeleton className="h-10 w-56" />
          <Skeleton className="mt-2 h-4 w-40" />
        </div>
        {action && <Skeleton className="h-10 w-44 rounded-md" />}
      </div>
    </>
  );
}

/** The rounded filter pills under a header (date range, order status). */
export function AdminPillsSkeleton({ count }: { count: number }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-7 w-24 rounded-full" />
      ))}
    </div>
  );
}

/** The bordered list tables: products, orders, collections, coupons. */
export function AdminTableSkeleton({
  columns,
  rows = 8,
  thumb = false,
  className,
}: {
  columns: number;
  rows?: number;
  /** First column has a thumbnail and two lines, like products and collections. */
  thumb?: boolean;
  className?: string;
}) {
  const cols = Array.from({ length: columns }, (_, i) => i);
  return (
    <div className={cn("mt-8 overflow-hidden rounded-lg border border-line bg-paper", className)}>
      <div className="flex gap-6 border-b border-line bg-bone/60 px-4 py-3.5">
        {cols.map((c) => (
          <Skeleton key={c} className={cn("h-3", c === 0 ? "w-24 flex-[2]" : "flex-1")} />
        ))}
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-6 px-4 py-3">
            {cols.map((c) =>
              c === 0 ? (
                <div key={c} className="flex min-w-0 flex-[2] items-center gap-3">
                  {thumb && <Skeleton className="size-11 shrink-0 rounded-md" />}
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    {thumb && <Skeleton className="mt-1.5 h-3 w-1/2" />}
                  </div>
                </div>
              ) : (
                <Skeleton key={c} className="h-4 flex-1" />
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A form Section: small caps title, then labelled inputs. */
export function AdminSectionSkeleton({ fields = 2, tall = false }: { fields?: number; tall?: boolean }) {
  return (
    <div className="space-y-4 rounded-lg border border-line bg-paper p-6">
      <Skeleton className="h-3 w-24" />
      {Array.from({ length: fields }, (_, i) => (
        <div key={i}>
          <Skeleton className="h-3 w-20" />
          <Skeleton className={cn("mt-2 w-full rounded-md", tall && i === fields - 1 ? "h-28" : "h-10")} />
        </div>
      ))}
    </div>
  );
}

/**
 * The editor forms. `main` and `side` list the field count of each Section in
 * the two columns; leave `side` out for the single-column forms.
 */
export function AdminFormSkeleton({ main, side }: { main: number[]; side?: number[] }) {
  if (!side) {
    return (
      <div className="mt-8 max-w-2xl space-y-6">
        {main.map((fields, i) => (
          <AdminSectionSkeleton key={i} fields={fields} />
        ))}
      </div>
    );
  }
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        {main.map((fields, i) => (
          <AdminSectionSkeleton key={i} fields={fields} tall={i === 0} />
        ))}
      </div>
      <div className="space-y-6">
        {side.map((fields, i) => (
          <AdminSectionSkeleton key={i} fields={fields} />
        ))}
        <Skeleton className="h-11 w-full rounded-md" />
      </div>
    </div>
  );
}

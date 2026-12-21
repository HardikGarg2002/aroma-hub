import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminTableSkeleton } from "@/components/admin/AdminSkeletons";

// In the (list) route group so this skeleton wraps only the list, not the [id] editor beside it.
export default function ProductsLoading() {
  return (
    <LoadingRegion label="Loading products">
      <AdminHeaderSkeleton action />
      <Skeleton className="mt-6 h-[38px] max-w-md rounded-md" />
      <AdminTableSkeleton columns={7} thumb className="mt-4" />
    </LoadingRegion>
  );
}

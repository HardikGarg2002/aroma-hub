import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminPillsSkeleton, AdminTableSkeleton } from "@/components/admin/AdminSkeletons";

// In the (list) route group so this skeleton wraps only the list, not the [id] editor beside it.
export default function OrdersLoading() {
  return (
    <LoadingRegion label="Loading orders">
      <AdminHeaderSkeleton />
      {/* "All" plus one pill per order status */}
      <AdminPillsSkeleton count={6} />
      <AdminTableSkeleton columns={7} className="mt-6" />
    </LoadingRegion>
  );
}

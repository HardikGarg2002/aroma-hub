import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminSectionSkeleton } from "@/components/admin/AdminSkeletons";

export default function ShippingLoading() {
  return (
    <LoadingRegion label="Loading shipping rates">
      <AdminHeaderSkeleton />
      <div className="mt-8 max-w-2xl space-y-6">
        <AdminSectionSkeleton fields={3} />
        <AdminSectionSkeleton fields={1} />
      </div>
    </LoadingRegion>
  );
}

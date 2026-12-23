import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminPillsSkeleton, AdminTableSkeleton } from "@/components/admin/AdminSkeletons";

export default function ReviewsLoading() {
  return (
    <LoadingRegion label="Loading reviews">
      <AdminHeaderSkeleton />
      <AdminPillsSkeleton count={4} />
      <AdminTableSkeleton columns={3} rows={5} />
    </LoadingRegion>
  );
}

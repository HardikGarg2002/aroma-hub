import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminTableSkeleton } from "@/components/admin/AdminSkeletons";

// In the (list) route group so this skeleton wraps only the list, not the [id] editor beside it.
export default function CollectionsLoading() {
  return (
    <LoadingRegion label="Loading collections">
      <AdminHeaderSkeleton action />
      <AdminTableSkeleton columns={5} thumb />
    </LoadingRegion>
  );
}

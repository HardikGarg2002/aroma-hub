import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminFormSkeleton, AdminHeaderSkeleton } from "@/components/admin/AdminSkeletons";

export default function TagGroupEditorLoading() {
  return (
    <LoadingRegion label="Loading tag group">
      <AdminHeaderSkeleton back />
      <AdminFormSkeleton main={[4]} />
    </LoadingRegion>
  );
}

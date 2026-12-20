import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminFormSkeleton, AdminHeaderSkeleton } from "@/components/admin/AdminSkeletons";

export default function ProductEditorLoading() {
  return (
    <LoadingRegion label="Loading product">
      <AdminHeaderSkeleton back />
      <AdminFormSkeleton main={[4, 3, 2]} side={[2, 2, 3]} />
    </LoadingRegion>
  );
}

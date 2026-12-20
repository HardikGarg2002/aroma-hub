import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminFormSkeleton, AdminHeaderSkeleton } from "@/components/admin/AdminSkeletons";

export default function TagEditorLoading() {
  return (
    <LoadingRegion label="Loading tag">
      <AdminHeaderSkeleton back />
      <AdminFormSkeleton main={[3, 2]} side={[2]} />
    </LoadingRegion>
  );
}

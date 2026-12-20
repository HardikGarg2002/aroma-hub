import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminFormSkeleton, AdminHeaderSkeleton } from "@/components/admin/AdminSkeletons";

export default function CollectionEditorLoading() {
  return (
    <LoadingRegion label="Loading collection">
      <AdminHeaderSkeleton back />
      <AdminFormSkeleton main={[3, 4]} side={[2]} />
    </LoadingRegion>
  );
}

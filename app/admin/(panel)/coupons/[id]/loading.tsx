import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminFormSkeleton, AdminHeaderSkeleton } from "@/components/admin/AdminSkeletons";

export default function CouponEditorLoading() {
  return (
    <LoadingRegion label="Loading coupon">
      <AdminHeaderSkeleton back />
      <AdminFormSkeleton main={[2, 3]} side={[1, 1]} />
    </LoadingRegion>
  );
}

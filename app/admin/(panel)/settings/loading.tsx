import { LoadingRegion } from "@/components/ui/Skeleton";
import { AdminHeaderSkeleton, AdminSectionSkeleton } from "@/components/admin/AdminSkeletons";

export default function SettingsLoading() {
  return (
    <LoadingRegion label="Loading storefront settings">
      <AdminHeaderSkeleton />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <AdminSectionSkeleton fields={3} />
          <AdminSectionSkeleton fields={2} />
        </div>
        <div className="space-y-6">
          <AdminSectionSkeleton fields={4} />
          <AdminSectionSkeleton fields={3} />
        </div>
      </div>
    </LoadingRegion>
  );
}

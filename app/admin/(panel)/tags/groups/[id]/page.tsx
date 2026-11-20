import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { TagGroupForm } from "@/components/admin/TagGroupForm";
import { requireAdmin } from "@/lib/admin/auth";
import { getTagGroup } from "@/lib/admin/tags";

const NEW = "new";

export async function generateMetadata({ params }: PageProps<"/admin/tags/groups/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (id === NEW) return { title: "Add tag group" };
  const group = await getTagGroup(id);
  return { title: group ? `Edit ${group.name}` : "Group not found" };
}

export default async function AdminTagGroupPage({ params }: PageProps<"/admin/tags/groups/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const group = id === NEW ? null : await getTagGroup(id);
  if (id !== NEW && !group) notFound();

  return (
    <>
      <Link href="/admin/tags" className="text-sm text-muted hover:text-ink">
        ← Tags
      </Link>
      <div className="mt-3">
        <AdminPageHeader
          title={group ? group.name : "Add tag group"}
          description="A group becomes one filter on the shop page."
        />
      </div>
      <TagGroupForm key={group?.id ?? NEW} group={group} />
    </>
  );
}

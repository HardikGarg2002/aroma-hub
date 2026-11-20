import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { TagForm } from "@/components/admin/TagForm";
import { requireAdmin } from "@/lib/admin/auth";
import { getTag, listTagGroups } from "@/lib/admin/tags";

const NEW = "new";

export async function generateMetadata({ params }: PageProps<"/admin/tags/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (id === NEW) return { title: "Add tag" };
  const tag = await getTag(id);
  return { title: tag ? `Edit ${tag.name}` : "Tag not found" };
}

export default async function AdminTagPage({ params, searchParams }: PageProps<"/admin/tags/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { group } = await searchParams;

  const [tag, groups] = await Promise.all([id === NEW ? null : getTag(id), listTagGroups()]);
  if (id !== NEW && !tag) notFound();

  const defaultGroup = tag?.group_id ?? (typeof group === "string" ? group : groups[0]?.id ?? "");

  return (
    <>
      <Link href="/admin/tags" className="text-sm text-muted hover:text-ink">
        ← Tags
      </Link>
      <div className="mt-3">
        <AdminPageHeader title={tag ? tag.name : "Add tag"} />
      </div>
      <TagForm
        key={tag?.id ?? NEW}
        tag={tag}
        groups={groups.map((g) => ({ id: g.id, name: g.name, slug: g.slug }))}
        defaultGroupId={defaultGroup}
      />
    </>
  );
}

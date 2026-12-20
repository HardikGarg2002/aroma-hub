import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProductThumb } from "@/components/admin/ProductThumb";
import { StatusToggle } from "@/components/admin/StatusToggle";
import { requireAdmin } from "@/lib/admin/auth";
import { listProducts } from "@/lib/admin/products";
import { toggleTagActive } from "@/lib/admin/tag-actions";
import { listTagGroups, listTags } from "@/lib/admin/tags";

export const metadata: Metadata = { title: "Tags" };

export default async function AdminTagsPage() {
  await requireAdmin();

  const loaded = await Promise.all([listTagGroups(), listTags(), listProducts()]).then(
    ([groups, tags, products]) => ({ groups, tags, products, error: null }),
    (error: unknown) => ({ groups: [], tags: [], products: [], error: String(error) }),
  );
  const { groups, tags, products } = loaded;

  const counts = new Map<string, number>();
  for (const p of products) for (const id of p.tag_ids) counts.set(id, (counts.get(id) ?? 0) + 1);

  return (
    <>
      <AdminPageHeader
        title="Tags"
        description="Each group is a filter on the shop page. Gender tags are the header links; Mood tags are the homepage tiles."
        actions={
          <Link
            href="/admin/tags/groups/new"
            className="rounded-md border border-line bg-paper px-4 py-2.5 text-sm font-medium transition-colors hover:border-ink"
          >
            + Add group
          </Link>
        }
      />

      {loaded.error && (
        <p role="alert" className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Tags couldn&apos;t be loaded. Run <code className="font-mono">supabase/migrations/0007_tags.sql</code> in
          the Supabase SQL editor, then reload.
        </p>
      )}

      <div className="mt-8 space-y-8">
        {groups.map((g) => {
          const members = tags.filter((t) => t.group_id === g.id);
          return (
            <section key={g.id} className="overflow-hidden rounded-lg border border-line bg-paper">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bone/60 px-4 py-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-display text-2xl">{g.name}</h2>
                  <span className="font-mono text-xs text-muted">?{g.slug}=</span>
                  <span className="text-xs text-muted">
                    {g.selection === "single" ? "One per product" : "Several per product"}
                    {!g.show_in_filters && " · Hidden from filters"}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <Link href={`/admin/tags/groups/${g.id}`} className="text-muted hover:text-ink">
                    Edit group
                  </Link>
                  <Link
                    href={`/admin/tags/new?group=${g.id}`}
                    className="rounded-md bg-ink px-3 py-1.5 text-xs font-medium text-bone hover:opacity-90"
                  >
                    + Add tag
                  </Link>
                </div>
              </header>

              <div className="overflow-x-auto">
                {/* Fixed widths so the columns line up across the group tables. */}
                <table className="w-full min-w-[640px] table-fixed text-left text-sm">
                  <colgroup>
                    <col />
                    <col className="w-[28%]" />
                    <col className="w-28" />
                    <col className="w-40" />
                  </colgroup>
                  <thead className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                    <tr>
                      <th className="px-4 py-2.5">Tag</th>
                      <th className="px-4 py-2.5">Slug</th>
                      <th className="px-4 py-2.5 text-right">Products</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line border-t border-line">
                    {members.map((t) => (
                      <tr key={t.id} className="transition-colors hover:bg-bone/50">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            {t.image_url && <ProductThumb src={t.image_url} alt={t.name} size={32} />}
                            <Link
                              href={`/admin/tags/${t.id}`}
                              className="font-medium underline-offset-4 hover:text-accent hover:underline"
                            >
                              {t.name}
                            </Link>
                            {t.is_universal && (
                              <span className="rounded-full bg-bone-deep px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                                Matches all
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{t.slug}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{counts.get(t.id) ?? 0}</td>
                        <td className="px-4 py-2.5">
                          <StatusToggle id={t.id} active={t.is_active} label={t.name} action={toggleTagActive} />
                        </td>
                      </tr>
                    ))}
                    {members.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted">
                          No tags in this group yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
        {groups.length === 0 && !loaded.error && (
          <p className="rounded-lg border border-line bg-paper px-4 py-12 text-center text-muted">No tag groups yet.</p>
        )}
      </div>
    </>
  );
}

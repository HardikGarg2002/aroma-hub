"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveTag, type TagFormValues } from "@/lib/admin/tag-actions";
import type { AdminTag } from "@/types/admin";
import { cn } from "@/lib/cn";
import { ImageField } from "./ImageField";
import { Field, Section, input } from "./form";

type Props = {
  tag: AdminTag | null;
  groups: readonly { id: string; name: string; slug: string }[];
  defaultGroupId: string;
};

function toValues(t: AdminTag | null, groupId: string): TagFormValues {
  return {
    group_id: t?.group_id ?? groupId,
    name: t?.name ?? "",
    slug: t?.slug ?? "",
    description: t?.description ?? "",
    image_url: t?.image_url ?? "",
    is_universal: String(t?.is_universal ?? false),
    is_active: String(t?.is_active ?? true),
    sort_order: String(t?.sort_order ?? 0),
  };
}

export function TagForm({ tag, groups, defaultGroupId }: Props) {
  const [state, action, pending] = useActionState(saveTag, undefined);
  const values = state?.values ?? toValues(tag, defaultGroupId);
  const errors = state?.errors ?? {};

  return (
    <form action={action} noValidate className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
      {tag && <input type="hidden" name="id" value={tag.id} />}

      <div className="space-y-6">
        <Section title="Tag">
          <Field label="Group" error={errors.group_id}>
            <select name="group_id" defaultValue={values.group_id} className={input(errors.group_id)}>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={errors.name}>
              <input name="name" defaultValue={values.name} placeholder="Fresh & clean" className={input(errors.name)} />
            </Field>
            <Field label="Slug" hint="Used in the filter URL" error={errors.slug}>
              <input
                name="slug"
                defaultValue={values.slug}
                placeholder="Generated from the name"
                className={cn(input(errors.slug), "font-mono")}
              />
            </Field>
          </div>
          <Field label="Description" hint="Optional — shown on mood tiles">
            <textarea name="description" rows={2} defaultValue={values.description} className={input()} />
          </Field>
          <Field label="Order" hint="Lower comes first" error={errors.sort_order}>
            <input
              name="sort_order"
              type="number"
              step={1}
              defaultValue={values.sort_order}
              className={cn(input(errors.sort_order), "max-w-32 tabular-nums")}
            />
          </Field>
        </Section>
      </div>

      <div className="space-y-6">
        <Section title="Status">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium">Active</span>
              <span className="block text-xs text-muted">Shown in filters and on products</span>
            </span>
            <input type="checkbox" name="is_active" defaultChecked={values.is_active === "true"} className="size-4 accent-ink" />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-line pt-4">
            <span>
              <span className="block text-sm font-medium">Matches every tag in its group</span>
              <span className="block text-xs text-muted">e.g. Unisex shows under Men and Women</span>
            </span>
            <input type="checkbox" name="is_universal" defaultChecked={values.is_universal === "true"} className="size-4 accent-ink" />
          </label>
        </Section>

        <Section title="Image">
          <p className="text-xs text-muted">Used for the homepage mood tiles. Optional for other groups.</p>
          <ImageField name="image_url" defaultValue={values.image_url} error={errors.image_url} folder="tags" previewSize={96} />
        </Section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6 lg:col-span-2">
        {Object.keys(errors).length > 0 && (
          <p role="alert" className="mr-auto text-sm text-red-700">
            {errors.form ?? "Please fix the highlighted fields."}
          </p>
        )}
        <Link href="/admin/tags" className="rounded-md px-4 py-2.5 text-sm text-ink-soft hover:bg-bone-deep">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-ink px-5 py-2.5 text-sm font-medium text-bone transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Saving…" : tag ? "Save changes" : "Create tag"}
        </button>
      </div>
    </form>
  );
}

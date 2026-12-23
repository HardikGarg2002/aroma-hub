"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveTagGroup, type TagGroupFormValues } from "@/lib/admin/tag-actions";
import type { AdminTagGroup } from "@/types/admin";
import { cn } from "@/lib/cn";
import { Field, Section, input } from "./form";

/** Group slugs the storefront looks up by name, and what breaks if they change. */
const SLUG_USES: Record<string, string> = {
  category: "header links",
  gender: "mobile menu links",
  mood: "homepage mood tiles",
};

function toValues(g: AdminTagGroup | null): TagGroupFormValues {
  return {
    name: g?.name ?? "",
    slug: g?.slug ?? "",
    selection: g?.selection ?? "multi",
    show_in_filters: String(g?.show_in_filters ?? true),
    sort_order: String(g?.sort_order ?? 0),
  };
}

export function TagGroupForm({ group }: { group: AdminTagGroup | null }) {
  const [state, action, pending] = useActionState(saveTagGroup, undefined);
  const values = state?.values ?? toValues(group);
  const errors = state?.errors ?? {};

  return (
    <form action={action} noValidate className="mt-8 max-w-2xl space-y-6">
      {group && <input type="hidden" name="id" value={group.id} />}

      <Section title="Group">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" error={errors.name}>
            <input name="name" defaultValue={values.name} placeholder="Season" className={input(errors.name)} />
          </Field>
          <Field label="Slug" hint="The filter's URL key" error={errors.slug}>
            <input
              name="slug"
              defaultValue={values.slug}
              placeholder="Generated from the name"
              className={cn(input(errors.slug), "font-mono")}
            />
          </Field>
        </div>
        {group && (
          <p className="text-xs text-muted">
            Changing the slug breaks existing links like <span className="font-mono">/shop?{group.slug}=…</span>
            {group.slug in SLUG_USES ? `, and the ${SLUG_USES[group.slug]} look for the slug “${group.slug}”.` : "."}
          </p>
        )}

        <Field label="Tags per product" error={errors.selection} as="div">
          <div className="flex flex-col gap-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="selection" value="single" defaultChecked={values.selection === "single"} className="accent-ink" />
              One (e.g. Gender)
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="selection" value="multi" defaultChecked={values.selection === "multi"} className="accent-ink" />
              Several (e.g. Mood)
            </label>
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Order" hint="Lower comes first" error={errors.sort_order}>
            <input
              name="sort_order"
              type="number"
              step={1}
              defaultValue={values.sort_order}
              className={cn(input(errors.sort_order), "tabular-nums")}
            />
          </Field>
          <label className="flex cursor-pointer items-center justify-between gap-3 self-end pb-2">
            <span className="text-sm font-medium">Show as a shop filter</span>
            <input type="checkbox" name="show_in_filters" defaultChecked={values.show_in_filters === "true"} className="size-4 accent-ink" />
          </label>
        </div>
      </Section>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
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
          {pending ? "Saving…" : group ? "Save changes" : "Create group"}
        </button>
      </div>
    </form>
  );
}

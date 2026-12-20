"use server";

// Aliased: ./tags has its own updateTag (the database write).
import { revalidatePath, updateTag as expireCacheTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/cache-tags";
import { redirect } from "next/navigation";
import type { AdminTag, AdminTagGroupInput, AdminTagInput } from "@/types/admin";
import { requireAdmin } from "./auth";
import { slugify } from "./collections";
import {
  RESERVED_PARAMS,
  createTag,
  createTagGroup,
  findTagConflict,
  findTagGroupConflict,
  getTagGroup,
  setTagActive,
  updateTag,
  updateTagGroup,
} from "./tags";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Tags feed the header, the shop filters, product pages and the homepage. */
function revalidateStorefront() {
  // Storefront reads are cached (`use cache`); expire them so this change shows at once.
  expireCacheTag(CATALOG_TAG);
  revalidatePath("/admin/tags");
  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------ groups

export type TagGroupFormValues = Record<keyof AdminTagGroupInput, string>;
export type TagGroupFormState =
  | { errors: Partial<Record<keyof AdminTagGroupInput | "form", string>>; values: TagGroupFormValues }
  | undefined;

export async function saveTagGroup(_prev: TagGroupFormState, formData: FormData): Promise<TagGroupFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "") || undefined;
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const values: TagGroupFormValues = {
    name: text("name"),
    slug: text("slug") || slugify(text("name")),
    selection: text("selection"),
    show_in_filters: formData.get("show_in_filters") === "on" ? "true" : "false",
    sort_order: text("sort_order") || "0",
  };

  const errors: NonNullable<TagGroupFormState>["errors"] = {};
  if (!values.name) errors.name = "Name is required.";
  if (!SLUG.test(values.slug)) errors.slug = "Lowercase letters, numbers and dashes only.";
  else if ((RESERVED_PARAMS as readonly string[]).includes(values.slug)) {
    errors.slug = `"${values.slug}" is used by the shop page itself. Pick another.`;
  }
  if (values.selection !== "single" && values.selection !== "multi") errors.selection = "Choose one.";
  if (!Number.isInteger(Number(values.sort_order))) errors.sort_order = "Whole number.";

  if (!errors.name && !errors.slug) {
    const clash = await findTagGroupConflict({ name: values.name, slug: values.slug }, id);
    if (clash === "name") errors.name = "Another group already has this name.";
    if (clash === "slug") errors.slug = "Another group already uses this slug.";
  }

  if (Object.keys(errors).length > 0) return { errors, values };

  const input: AdminTagGroupInput = {
    name: values.name,
    slug: values.slug,
    selection: values.selection as AdminTagGroupInput["selection"],
    show_in_filters: values.show_in_filters === "true",
    sort_order: Number(values.sort_order),
  };

  if (id) {
    if (!(await updateTagGroup(id, input))) return { errors: { form: "This group no longer exists." }, values };
  } else {
    await createTagGroup(input);
  }

  revalidateStorefront();
  redirect("/admin/tags");
}

// -------------------------------------------------------------------- tags

export type TagFormValues = Record<keyof AdminTagInput, string>;
export type TagFormState =
  | { errors: Partial<Record<keyof AdminTagInput | "form", string>>; values: TagFormValues }
  | undefined;

export async function saveTag(_prev: TagFormState, formData: FormData): Promise<TagFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "") || undefined;
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const values: TagFormValues = {
    group_id: text("group_id"),
    name: text("name"),
    slug: text("slug") || slugify(text("name")),
    description: text("description"),
    image_url: text("image_url"),
    is_universal: formData.get("is_universal") === "on" ? "true" : "false",
    is_active: formData.get("is_active") === "on" ? "true" : "false",
    sort_order: text("sort_order") || "0",
  };

  const errors: NonNullable<TagFormState>["errors"] = {};
  if (!values.group_id || !(await getTagGroup(values.group_id))) errors.group_id = "Choose a group.";
  if (!values.name) errors.name = "Name is required.";
  if (!SLUG.test(values.slug)) errors.slug = "Lowercase letters, numbers and dashes only.";
  if (values.image_url && !/^https?:\/\//i.test(values.image_url)) errors.image_url = "Must be an http(s) URL.";
  if (!Number.isInteger(Number(values.sort_order))) errors.sort_order = "Whole number.";

  if (!errors.group_id && !errors.name && !errors.slug) {
    const clash = await findTagConflict({ group_id: values.group_id, name: values.name, slug: values.slug }, id);
    if (clash === "name") errors.name = "This group already has a tag with this name.";
    if (clash === "slug") errors.slug = "This group already has a tag with this slug.";
  }

  if (Object.keys(errors).length > 0) return { errors, values };

  const input: AdminTagInput = {
    group_id: values.group_id,
    name: values.name,
    slug: values.slug,
    description: values.description || null,
    image_url: values.image_url || null,
    is_universal: values.is_universal === "true",
    is_active: values.is_active === "true",
    sort_order: Number(values.sort_order),
  };

  if (id) {
    if (!(await updateTag(id, input))) return { errors: { form: "This tag no longer exists." }, values };
  } else {
    await createTag(input);
  }

  revalidateStorefront();
  redirect("/admin/tags");
}

/** Quick status switch from the tags table. */
export async function toggleTagActive(id: string, isActive: boolean) {
  await requireAdmin();
  if (!(await setTagActive(id, isActive))) throw new Error("Tag not found.");
  revalidateStorefront();
}

/**
 * Create a tag from inside the product form, without leaving it. Returns the
 * new tag (or the existing one with that name) so the form can tick it.
 */
export async function createTagInline(
  groupId: string,
  rawName: string,
): Promise<{ tag: AdminTag } | { error: string }> {
  await requireAdmin();

  const name = rawName.trim().replace(/\s+/g, " ");
  const slug = slugify(name);
  if (!name || !slug) return { error: "Enter a tag name." };
  if (name.length > 40) return { error: "Keep tag names under 40 characters." };
  if (!(await getTagGroup(groupId))) return { error: "That group no longer exists." };

  if (await findTagConflict({ group_id: groupId, name, slug })) {
    return { error: `"${name}" already exists in this group. Tick it in the list instead.` };
  }

  const tag = await createTag({
    group_id: groupId,
    name,
    slug,
    description: null,
    image_url: null,
    is_universal: false,
    is_active: true,
    sort_order: 100,
  });
  revalidateStorefront();
  return { tag };
}

import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminTag, AdminTagGroup, AdminTagGroupInput, AdminTagInput } from "@/types/admin";

/** Supabase-backed tag store. Mirrors tags.mock.ts; tags.ts picks between them. */

const GROUPS = "tag_groups";
const TAGS = "tags";
const GROUP_COLUMNS = "id, name, slug, selection, show_in_filters, sort_order, created_at, updated_at" as const;
const TAG_COLUMNS =
  "id, group_id, name, slug, description, image_url, is_universal, is_active, sort_order, created_at, updated_at" as const;

// ------------------------------------------------------------------ groups

export async function listTagGroups(): Promise<AdminTagGroup[]> {
  const { data, error } = await supabaseAdmin()
    .from(GROUPS)
    .select(GROUP_COLUMNS)
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Failed to list tag groups: ${error.message}`);
  return data as AdminTagGroup[];
}

export async function getTagGroup(id: string): Promise<AdminTagGroup | null> {
  const { data, error } = await supabaseAdmin().from(GROUPS).select(GROUP_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Failed to load tag group: ${error.message}`);
  return (data as AdminTagGroup | null) ?? null;
}

export async function findTagGroupConflict(input: Pick<AdminTagGroup, "name" | "slug">, exceptId?: string) {
  const groups = await listTagGroups();
  const others = groups.filter((g) => g.id !== exceptId);
  if (others.some((g) => g.name.toLowerCase() === input.name.toLowerCase())) return "name" as const;
  if (others.some((g) => g.slug === input.slug)) return "slug" as const;
  return null;
}

export async function createTagGroup(input: AdminTagGroupInput): Promise<AdminTagGroup> {
  const { data, error } = await supabaseAdmin().from(GROUPS).insert(input).select(GROUP_COLUMNS).single();
  if (error) throw new Error(`Failed to create tag group: ${error.message}`);
  return data as AdminTagGroup;
}

export async function updateTagGroup(id: string, input: AdminTagGroupInput): Promise<AdminTagGroup | null> {
  const { data, error } = await supabaseAdmin()
    .from(GROUPS)
    .update(input)
    .eq("id", id)
    .select(GROUP_COLUMNS)
    .maybeSingle();
  if (error) throw new Error(`Failed to update tag group: ${error.message}`);
  return (data as AdminTagGroup | null) ?? null;
}

// -------------------------------------------------------------------- tags

export async function listTags(): Promise<AdminTag[]> {
  const { data, error } = await supabaseAdmin()
    .from(TAGS)
    .select(TAG_COLUMNS)
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Failed to list tags: ${error.message}`);
  return data as AdminTag[];
}

export async function getTag(id: string): Promise<AdminTag | null> {
  const { data, error } = await supabaseAdmin().from(TAGS).select(TAG_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Failed to load tag: ${error.message}`);
  return (data as AdminTag | null) ?? null;
}

export async function findTagConflict(input: Pick<AdminTag, "group_id" | "name" | "slug">, exceptId?: string) {
  const { data, error } = await supabaseAdmin().from(TAGS).select("id, name, slug").eq("group_id", input.group_id);
  if (error) throw new Error(`Failed to check tag: ${error.message}`);
  const siblings = (data ?? []).filter((t) => t.id !== exceptId);
  if (siblings.some((t) => t.name.toLowerCase() === input.name.toLowerCase())) return "name" as const;
  if (siblings.some((t) => t.slug === input.slug)) return "slug" as const;
  return null;
}

export async function createTag(input: AdminTagInput): Promise<AdminTag> {
  const { data, error } = await supabaseAdmin().from(TAGS).insert(input).select(TAG_COLUMNS).single();
  if (error) throw new Error(`Failed to create tag: ${error.message}`);
  return data as AdminTag;
}

export async function updateTag(id: string, input: AdminTagInput): Promise<AdminTag | null> {
  const { data, error } = await supabaseAdmin()
    .from(TAGS)
    .update(input)
    .eq("id", id)
    .select(TAG_COLUMNS)
    .maybeSingle();
  if (error) throw new Error(`Failed to update tag: ${error.message}`);
  return (data as AdminTag | null) ?? null;
}

export async function setTagActive(id: string, isActive: boolean): Promise<AdminTag | null> {
  const { data, error } = await supabaseAdmin()
    .from(TAGS)
    .update({ is_active: isActive })
    .eq("id", id)
    .select(TAG_COLUMNS)
    .maybeSingle();
  if (error) throw new Error(`Failed to update tag: ${error.message}`);
  return (data as AdminTag | null) ?? null;
}

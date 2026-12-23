import type { AdminTag, AdminTagGroup, AdminTagGroupInput, AdminTagInput } from "@/types/admin";

/**
 * Mock tag store, mirroring tags.supabase.ts. In memory, survives hot
 * reloads, resets on server restart. Seeds match 0007_tags.sql.
 */

type GroupSeed = [slug: string, name: string, selection: AdminTagGroup["selection"], sortOrder?: number];
type TagSeed = [group: string, slug: string, name: string, universal?: boolean];

const GROUP_SEEDS: GroupSeed[] = [
  ["gender", "Gender", "single"],
  ["mood", "Mood", "multi"],
  ["family", "Family", "multi"],
  // Appended so the other seed ids stay put; sorts first like 0014_product_categories.sql.
  ["category", "Category", "single", 5],
];

const TAG_SEEDS: TagSeed[] = [
  ["gender", "women", "Women"],
  ["gender", "men", "Men"],
  ["gender", "unisex", "Unisex", true],
  ["mood", "fresh-clean", "Fresh & clean"],
  ["mood", "warm-cozy", "Warm & cozy"],
  ["mood", "dark-mysterious", "Dark & mysterious"],
  ["mood", "romantic-soft", "Romantic & soft"],
  ["mood", "sweet-fruity", "Sweet & fruity"],
  ["mood", "fresh-floral", "Fresh & floral"],
  ["family", "floral", "Floral"],
  ["family", "woody", "Woody"],
  ["family", "amber", "Amber"],
  ["family", "fresh", "Fresh"],
  ["category", "perfumes", "Perfumes"],
  ["category", "car-perfumes", "Car Perfumes"],
  ["category", "oud-attar", "Oud & Attar"],
];

export const groupSeedId = (slug: string) =>
  `7a6a0000-0000-4000-8000-${String(GROUP_SEEDS.findIndex(([s]) => s === slug) + 1).padStart(12, "0")}`;

/** Deterministic id of a seed tag, by "group/slug" -- products.mock.ts uses these. */
export const tagSeedId = (group: string, slug: string) =>
  `7a600000-0000-4000-8000-${String(TAG_SEEDS.findIndex(([g, s]) => g === group && s === slug) + 1).padStart(12, "0")}`;

const SEED_TIME = "2026-05-20T10:00:00.000Z";

function seed() {
  const groups: AdminTagGroup[] = GROUP_SEEDS.map(([slug, name, selection, sortOrder], i) => ({
    id: groupSeedId(slug),
    name,
    slug,
    selection,
    show_in_filters: true,
    sort_order: sortOrder ?? (i + 1) * 10,
    created_at: SEED_TIME,
    updated_at: SEED_TIME,
  }));
  const tags: AdminTag[] = TAG_SEEDS.map(([group, slug, name, universal = false], i) => ({
    // Position within its own group, so each group starts at 10 like the SQL seed.
    id: tagSeedId(group, slug),
    group_id: groupSeedId(group),
    name,
    slug,
    description: null,
    image_url: null,
    is_universal: universal,
    is_active: true,
    sort_order: (TAG_SEEDS.slice(0, i).filter(([g]) => g === group).length + 1) * 10,
    created_at: SEED_TIME,
    updated_at: SEED_TIME,
  }));
  return { groups, tags };
}

const store = globalThis as typeof globalThis & { __aromaTags?: ReturnType<typeof seed> };
const data = () => (store.__aromaTags ??= seed());

const byOrder = <T extends { sort_order: number; name: string }>(a: T, b: T) =>
  a.sort_order - b.sort_order || a.name.localeCompare(b.name);

// ------------------------------------------------------------------ groups

export async function listTagGroups(): Promise<AdminTagGroup[]> {
  return [...data().groups].sort(byOrder);
}

export async function getTagGroup(id: string): Promise<AdminTagGroup | null> {
  return data().groups.find((g) => g.id === id) ?? null;
}

export async function findTagGroupConflict(input: Pick<AdminTagGroup, "name" | "slug">, exceptId?: string) {
  const others = data().groups.filter((g) => g.id !== exceptId);
  if (others.some((g) => g.name.toLowerCase() === input.name.toLowerCase())) return "name" as const;
  if (others.some((g) => g.slug === input.slug)) return "slug" as const;
  return null;
}

export async function createTagGroup(input: AdminTagGroupInput): Promise<AdminTagGroup> {
  const now = new Date().toISOString();
  const group = { ...input, id: crypto.randomUUID(), created_at: now, updated_at: now };
  data().groups.push(group);
  return group;
}

export async function updateTagGroup(id: string, input: AdminTagGroupInput): Promise<AdminTagGroup | null> {
  const group = data().groups.find((g) => g.id === id);
  if (!group) return null;
  Object.assign(group, input, { updated_at: new Date().toISOString() });
  return group;
}

// -------------------------------------------------------------------- tags

export async function listTags(): Promise<AdminTag[]> {
  return [...data().tags].sort(byOrder);
}

export async function getTag(id: string): Promise<AdminTag | null> {
  return data().tags.find((t) => t.id === id) ?? null;
}

export async function findTagConflict(input: Pick<AdminTag, "group_id" | "name" | "slug">, exceptId?: string) {
  const siblings = data().tags.filter((t) => t.group_id === input.group_id && t.id !== exceptId);
  if (siblings.some((t) => t.name.toLowerCase() === input.name.toLowerCase())) return "name" as const;
  if (siblings.some((t) => t.slug === input.slug)) return "slug" as const;
  return null;
}

export async function createTag(input: AdminTagInput): Promise<AdminTag> {
  const now = new Date().toISOString();
  const tag = { ...input, id: crypto.randomUUID(), created_at: now, updated_at: now };
  data().tags.push(tag);
  return tag;
}

export async function updateTag(id: string, input: AdminTagInput): Promise<AdminTag | null> {
  const tag = data().tags.find((t) => t.id === id);
  if (!tag) return null;
  Object.assign(tag, input, { updated_at: new Date().toISOString() });
  return tag;
}

export async function setTagActive(id: string, isActive: boolean): Promise<AdminTag | null> {
  const tag = data().tags.find((t) => t.id === id);
  if (!tag) return null;
  Object.assign(tag, { is_active: isActive, updated_at: new Date().toISOString() });
  return tag;
}

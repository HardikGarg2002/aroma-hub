import { usingSupabase } from "./data-source";
import * as mock from "./tags.mock";
import * as db from "./tags.supabase";

/**
 * Tag store (groups and tags). Delegates to Supabase or the in-memory sample
 * data depending on ADMIN_DATA_SOURCE -- see lib/admin/data-source.ts.
 */

const impl = usingSupabase ? db : mock;

export const listTagGroups = impl.listTagGroups;
export const getTagGroup = impl.getTagGroup;
export const findTagGroupConflict = impl.findTagGroupConflict;
export const createTagGroup = impl.createTagGroup;
export const updateTagGroup = impl.updateTagGroup;

export const listTags = impl.listTags;
export const getTag = impl.getTag;
export const findTagConflict = impl.findTagConflict;
export const createTag = impl.createTag;
export const updateTag = impl.updateTag;
export const setTagActive = impl.setTagActive;

/**
 * Query keys the shop page uses for itself; a group slug can't be one of
 * these, or its filter would collide with sorting/price/search.
 */
export const RESERVED_PARAMS = ["sort", "min", "max", "q", "page", "collection"] as const;

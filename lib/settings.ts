import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { readSettings } from "@/lib/admin/settings";
import { SETTINGS_TAG } from "@/lib/cache-tags";
import { SETTINGS_DEFAULTS, type SiteSettings } from "@/types/settings";

/**
 * Storefront settings, cached across requests and server
 * instances (`use cache: remote`, as in lib/catalog.ts) and tagged SETTINGS_TAG. They
 * rarely change and the admin's save expires the tag at once, so the lifetime
 * is long: "days" only bounds how stale an edit made directly in the database
 * can get. A failed read -- e.g. the 0006 migration not run yet -- falls back
 * to the defaults rather than taking the whole storefront down, and isn't
 * cached, so the next request tries again.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return await loadSettings();
  } catch (error) {
    console.error("[settings] falling back to defaults:", error);
    return SETTINGS_DEFAULTS;
  }
}

async function loadSettings(): Promise<SiteSettings> {
  "use cache: remote";
  cacheLife("days");
  cacheTag(SETTINGS_TAG);

  return readSettings();
}

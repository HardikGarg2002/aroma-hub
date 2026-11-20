import "server-only";

import { cache } from "react";
import { readSettings } from "@/lib/admin/settings";
import { SETTINGS_DEFAULTS, type SiteSettings } from "@/types/settings";

/**
 * Storefront settings for the current request (deduplicated across the
 * layout and page). A failed read -- e.g. the 0006 migration not run yet --
 * falls back to the defaults rather than taking the whole storefront down.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    return await readSettings();
  } catch (error) {
    console.error("[settings] falling back to defaults:", error);
    return SETTINGS_DEFAULTS;
  }
});

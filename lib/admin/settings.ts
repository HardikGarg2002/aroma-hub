import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { normalizeSettings, type SiteSettings } from "@/types/settings";
import { usingSupabase } from "./data-source";

/**
 * Storefront settings store: the single site_settings row in Supabase, or an
 * in-memory copy in sample-data mode (resets on restart, like the other mocks).
 */

const TABLE = "site_settings";
const ROW_ID = 1;

const memory = globalThis as typeof globalThis & { __aromaSiteSettings?: unknown };

/** Throws if the table can't be read; callers decide whether that's fatal. */
export async function readSettings(): Promise<SiteSettings> {
  if (!usingSupabase) return normalizeSettings(memory.__aromaSiteSettings);

  const { data, error } = await supabaseAdmin().from(TABLE).select("data").eq("id", ROW_ID).maybeSingle();
  if (error) throw new Error(`Failed to load settings: ${error.message}`);
  return normalizeSettings(data?.data);
}

export async function writeSettings(settings: SiteSettings): Promise<void> {
  if (!usingSupabase) {
    memory.__aromaSiteSettings = structuredClone(settings);
    return;
  }

  const { error } = await supabaseAdmin()
    .from(TABLE)
    .upsert({ id: ROW_ID, data: settings as unknown as Record<string, unknown>, updated_at: new Date().toISOString() });
  if (error) throw new Error(`Failed to save settings: ${error.message}`);
}

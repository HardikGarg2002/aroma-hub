import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { usingSupabase } from "@/lib/admin/data-source";
import { SHIPPING_DEFAULTS, type ShippingRules } from "@/types/shipping";

/**
 * Shipping rules store: the single shipping_settings row in Supabase
 * (0012_shipping.sql), or an in-memory copy in sample-data mode (resets on
 * restart, like the other mocks).
 */

const TABLE = "shipping_settings";
const ROW_ID = 1;

const memory = globalThis as typeof globalThis & { __aromaShipping?: ShippingRules };

/** Throws if the table can't be read; callers decide whether that's fatal. */
export async function readShippingRules(): Promise<ShippingRules> {
  if (!usingSupabase) return memory.__aromaShipping ?? SHIPPING_DEFAULTS;

  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select("local_province, local_rate, standard_rate, free_from")
    .eq("id", ROW_ID)
    .maybeSingle();
  if (error) throw new Error(`Failed to load shipping rules: ${error.message}`);
  if (!data) return SHIPPING_DEFAULTS;
  // numeric columns arrive as strings.
  return {
    local_province: data.local_province ?? "",
    local_rate: Number(data.local_rate),
    standard_rate: Number(data.standard_rate),
    free_from: Number(data.free_from),
  };
}

export async function writeShippingRules(rules: ShippingRules): Promise<void> {
  if (!usingSupabase) {
    memory.__aromaShipping = { ...rules };
    return;
  }

  const { error } = await supabaseAdmin()
    .from(TABLE)
    .upsert({ id: ROW_ID, ...rules, updated_at: new Date().toISOString() });
  if (error) throw new Error(`Failed to save shipping rules: ${error.message}`);
}

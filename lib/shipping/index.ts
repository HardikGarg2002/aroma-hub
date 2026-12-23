import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { SHIPPING_TAG } from "@/lib/cache-tags";
import { SHIPPING_DEFAULTS, type ShippingRules } from "@/types/shipping";
import { readShippingRules } from "./store";

/**
 * Shipping rules for checkout and storefront copy, cached across requests
 * (`use cache: remote`, as in lib/settings.ts) and tagged SHIPPING_TAG, which
 * the admin's save expires at once. A failed read -- e.g. 0012_shipping.sql
 * not run yet -- falls back to the defaults and isn't cached, so the next
 * request tries again.
 */
export async function getShippingRules(): Promise<ShippingRules> {
  try {
    return await loadShippingRules();
  } catch (error) {
    console.error("[shipping] falling back to defaults:", error);
    return SHIPPING_DEFAULTS;
  }
}

async function loadShippingRules(): Promise<ShippingRules> {
  "use cache: remote";
  cacheLife("days");
  cacheTag(SHIPPING_TAG);

  return readShippingRules();
}

/**
 * Shipping rates, edited under /admin/shipping and stored as the single
 * shipping_settings row (0012_shipping.sql).
 *
 * Client-safe: no server imports.
 */
export interface ShippingRules {
  /** Province charged `local_rate`, e.g. "BC"; "" = none. */
  local_province: string;
  /** Flat rate, in store currency, for orders shipped to `local_province`. */
  local_rate: number;
  /** Flat rate for every other province and territory. */
  standard_rate: number;
  /** Free shipping once the discounted subtotal reaches this; 0 = never free. */
  free_from: number;
}

/** Used until the row is first saved, and if it can't be read. */
export const SHIPPING_DEFAULTS: ShippingRules = {
  local_province: "BC",
  local_rate: 5,
  standard_rate: 10,
  free_from: 150,
};

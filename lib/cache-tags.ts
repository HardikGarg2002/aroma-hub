/**
 * Cache tags for the storefront's `use cache: remote` reads. Admin saves expire them
 * with updateTag(), so the change shows on the next request; otherwise the
 * entries refresh on their cacheLife schedule (which also picks up edits made
 * directly in the database).
 */

/** Products, collections and tags (lib/catalog.ts). */
export const CATALOG_TAG = "catalog";

/** Storefront settings (lib/settings.ts). */
export const SETTINGS_TAG = "settings";

/** Approved product reviews (lib/reviews). */
export const REVIEWS_TAG = "reviews";

/** Shipping rules (lib/shipping). */
export const SHIPPING_TAG = "shipping";

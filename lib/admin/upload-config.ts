/** Shared by the upload action and the upload field. Client-safe. */

/** Keep in step with serverActions.bodySizeLimit in next.config.ts. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

/** Images per product, cover included. */
export const MAX_PRODUCT_IMAGES = 10;

/**
 * A complete http(s) URL with a host. next/image throws on anything less
 * (e.g. a half-typed "https://"), so check before rendering a preview.
 */
export function isImageUrl(url: string) {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    return new URL(url).hostname.length > 0;
  } catch {
    return false;
  }
}

export type UploadFolder = "products" | "collections" | "promos" | "tags";

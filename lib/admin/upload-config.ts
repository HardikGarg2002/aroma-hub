/** Shared by the upload action and the upload field. Client-safe. */

/** Keep in step with serverActions.bodySizeLimit in next.config.ts. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

export type UploadFolder = "products" | "collections" | "promos" | "tags";

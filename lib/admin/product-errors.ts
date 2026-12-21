/** Extra images were submitted, but products.gallery_urls doesn't exist yet. */
export class GalleryUnavailableError extends Error {
  constructor() {
    super("Extra images need a database update: run supabase/migrations/0008_product_gallery.sql, then save again.");
    this.name = "GalleryUnavailableError";
  }
}

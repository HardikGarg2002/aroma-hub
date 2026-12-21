-- Several images per product.
--
-- `products.image_url` stays the cover: cards, orders, the sitemap and social
-- previews all use it. `gallery_urls` holds the extra images, in display
-- order, shown after the cover on the product page.
--
-- Safe to re-run: the column is added only if missing.

alter table public.products
  add column if not exists gallery_urls text[] not null default '{}';

-- Have the API pick the new column up immediately.
notify pgrst, 'reload schema';

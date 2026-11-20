-- Merchandising: MRP pricing, scent notes, bestsellers, storefront settings
-- and image uploads.
--
-- Safe to re-run: every object is created only if missing.

-- ------------------------------------------------------------- MRP per size
--
-- Every variant has an MRP (maximum retail price) and a selling `price`, with
-- price <= mrp. The storefront shows the MRP struck through, with a discount,
-- only when price < mrp. Checkout only ever bills `price`.
--
-- Existing variants get mrp = price, i.e. no discount, until one is set.

alter table public.product_variants
  add column if not exists mrp numeric(10, 2);

update public.product_variants set mrp = price where mrp is null;

alter table public.product_variants
  alter column mrp set not null;

do $$ begin
  alter table public.product_variants
    add constraint product_variants_price_lte_mrp
    check (price <= mrp);
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------- notes and bestsellers

alter table public.products
  add column if not exists notes_top     text[]  not null default '{}',
  add column if not exists notes_heart   text[]  not null default '{}',
  add column if not exists notes_base    text[]  not null default '{}',
  add column if not exists is_bestseller boolean not null default false;

-- ------------------------------------------------------- storefront settings
--
-- A single row of JSON (WhatsApp, announcement bar, promo banner, popup,
-- homepage sections). The app merges it over its own defaults, so new keys
-- never need a migration. Read and written with the service-role key only.

create table if not exists public.site_settings (
  id         smallint primary key default 1 check (id = 1),
  data       jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

alter table public.site_settings enable row level security;

-- --------------------------------------------------------------- image bucket
--
-- Public bucket for admin uploads (product, collection and promo images).
-- Uploads go through the service-role key, which bypasses storage RLS, so no
-- insert policy is needed; public read comes from the bucket being public.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do nothing;

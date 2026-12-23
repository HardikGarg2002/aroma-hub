-- Verified-buyer product reviews. Column names and types mirror
-- types/admin.ts (AdminReview), same convention as the other tables.
--
-- A review can only be written through the signed link for a paid, shipped
-- or delivered order (lib/reviews/link.ts), one per product per order. Every
-- review starts as 'pending' and shows on the storefront only once approved
-- in the admin.
--
-- Safe to re-run: every object is created only if missing.

create table if not exists public.reviews (
  id               uuid primary key default gen_random_uuid(),
  product_id       uuid not null references public.products (id) on delete cascade,
  -- Snapshot of the product's name when reviewed, for the admin list.
  product_name     text not null,
  order_id         uuid not null references public.orders (id) on delete cascade,
  rating           smallint not null check (rating between 1 and 5),
  title            text check (char_length(title) <= 120),
  body             text not null check (char_length(body) between 10 and 2000),
  author_name      text not null check (char_length(author_name) between 1 and 60),
  author_location  text check (char_length(author_location) <= 60),
  status           text not null default 'pending'
                     check (status in ('pending', 'approved', 'rejected')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- One review per product per order: the link can't be used to post twice.
create unique index if not exists reviews_order_product_key on public.reviews (order_id, product_id);
create index if not exists reviews_status_created_idx on public.reviews (status, created_at desc);
create index if not exists reviews_product_idx on public.reviews (product_id);

drop trigger if exists reviews_touch_updated_at on public.reviews;
create trigger reviews_touch_updated_at before update on public.reviews
  for each row execute function public.touch_updated_at();

-- Reads and writes all go through the service-role client
-- (lib/admin/reviews.supabase.ts), which bypasses RLS -- same as orders.
-- RLS is on with no policy, so the publishable key sees nothing: pending and
-- rejected reviews, and the order ids, never reach the browser directly.
alter table public.reviews enable row level security;

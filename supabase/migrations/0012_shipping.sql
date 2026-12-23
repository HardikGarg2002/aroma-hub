-- Shipping rates, edited under /admin/shipping (lib/shipping).
--
-- One row (id = 1): a flat rate for one "local" province, a flat rate for
-- everywhere else, and an order value from which shipping is free
-- (0 = never). Read and written with the service-role key only, so RLS is on
-- with no policies.

create table if not exists public.shipping_settings (
  id             smallint primary key default 1 check (id = 1),
  local_province text not null default 'BC',
  local_rate     numeric(10, 2) not null default 5 check (local_rate >= 0),
  standard_rate  numeric(10, 2) not null default 10 check (standard_rate >= 0),
  free_from      numeric(10, 2) not null default 150 check (free_from >= 0),
  updated_at     timestamptz not null default now()
);

insert into public.shipping_settings (id) values (1) on conflict (id) do nothing;

alter table public.shipping_settings enable row level security;

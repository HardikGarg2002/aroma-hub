-- Tags: grouped product attributes that drive the shop filters, the gender
-- links in the header and the homepage mood tiles.
--
--   tag_groups   Gender, Mood, Family, ... (admin-editable)
--   tags         Men, Women, Unisex / Fresh & clean, ... / Floral, ...
--   product_tags which product carries which tag
--
-- Collections stay for curated edits (Signature, Holiday Edit); tags describe
-- the product. Run after 0006_merchandising.sql. Safe to re-run.

-- ---------------------------------------------------------------- tag groups

create table if not exists public.tag_groups (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  -- The filter's URL key: /shop?gender=women. See RESERVED_PARAMS in the app.
  slug            text not null,
  -- 'single': at most one tag per product (Gender). 'multi': any number (Mood).
  selection       text not null default 'multi' check (selection in ('single', 'multi')),
  show_in_filters boolean not null default true,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create unique index if not exists tag_groups_slug_key on public.tag_groups (slug);
create unique index if not exists tag_groups_name_key on public.tag_groups (lower(name));

drop trigger if exists tag_groups_touch_updated_at on public.tag_groups;
create trigger tag_groups_touch_updated_at before update on public.tag_groups
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------- tags

create table if not exists public.tags (
  id           uuid primary key default gen_random_uuid(),
  group_id     uuid not null references public.tag_groups(id) on delete cascade,
  name         text not null,
  slug         text not null,
  description  text,
  -- Mood tiles on the homepage use this; optional elsewhere.
  image_url    text,
  -- Products with a universal tag also match every other tag in its group,
  -- e.g. Unisex shows under both Men and Women.
  is_universal boolean not null default false,
  is_active    boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Slugs are unique within a group (the URL is ?group=slug), names likewise.
create unique index if not exists tags_group_slug_key on public.tags (group_id, slug);
create unique index if not exists tags_group_name_key on public.tags (group_id, lower(name));
create index if not exists tags_group_id_idx on public.tags (group_id);

drop trigger if exists tags_touch_updated_at on public.tags;
create trigger tags_touch_updated_at before update on public.tags
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------- product_tags

create table if not exists public.product_tags (
  product_id uuid not null references public.products(id) on delete cascade,
  tag_id     uuid not null references public.tags(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (product_id, tag_id)
);

create index if not exists product_tags_tag_id_idx on public.product_tags (tag_id);

-- -------------------------------------------------------- row-level security
--
-- The app reads and writes with the service-role key. These policies only
-- matter for the publishable key: active tags and their groups are public,
-- like the catalogue itself.

alter table public.tag_groups enable row level security;
alter table public.tags enable row level security;
alter table public.product_tags enable row level security;

drop policy if exists "public reads tag groups" on public.tag_groups;
create policy "public reads tag groups" on public.tag_groups
  for select to anon, authenticated using (true);

drop policy if exists "public reads active tags" on public.tags;
create policy "public reads active tags" on public.tags
  for select to anon, authenticated using (is_active);

drop policy if exists "public reads product tags" on public.product_tags;
create policy "public reads product tags" on public.product_tags
  for select to anon, authenticated using (
    exists (select 1 from public.tags t where t.id = tag_id and t.is_active)
    and exists (select 1 from public.products p where p.id = product_id and p.is_active)
  );

-- ---------------------------------------------------------------------- seed
--
-- Starting groups and tags. Only inserted if missing, so admin edits survive
-- a re-run.

insert into public.tag_groups (name, slug, selection, sort_order) values
  ('Gender', 'gender', 'single', 10),
  ('Mood',   'mood',   'multi',  20),
  ('Family', 'family', 'multi',  30)
on conflict (slug) do nothing;

insert into public.tags (group_id, name, slug, is_universal, sort_order)
select g.id, t.name, t.slug, t.universal, t.sort_order
  from public.tag_groups g
  join (values
    ('gender', 'Women',               'women',               false, 10),
    ('gender', 'Men',                 'men',                 false, 20),
    ('gender', 'Unisex',              'unisex',              true,  30),
    ('mood',   'Fresh & clean',       'fresh-clean',         false, 10),
    ('mood',   'Warm & cozy',         'warm-cozy',           false, 20),
    ('mood',   'Dark & mysterious',   'dark-mysterious',     false, 30),
    ('mood',   'Romantic & soft',     'romantic-soft',       false, 40),
    ('mood',   'Sweet & fruity',      'sweet-fruity',        false, 50),
    ('mood',   'Fresh & floral',      'fresh-floral',        false, 60),
    ('family', 'Floral',              'floral',              false, 10),
    ('family', 'Woody',               'woody',               false, 20),
    ('family', 'Amber',               'amber',               false, 30),
    ('family', 'Fresh',               'fresh',               false, 40)
  ) as t(group_slug, name, slug, universal, sort_order) on t.group_slug = g.slug
on conflict (group_id, slug) do nothing;

-- Copy existing family collections onto the matching Family tag, so filters
-- work straight away. The collections themselves are left untouched;
-- deactivate them in the admin if they're no longer wanted as collections.
insert into public.product_tags (product_id, tag_id)
select pc.product_id, t.id
  from public.product_collections pc
  join public.collections c on c.id = pc.collection_id
  join public.tags t on t.slug = c.slug
  join public.tag_groups g on g.id = t.group_id and g.slug = 'family'
on conflict do nothing;

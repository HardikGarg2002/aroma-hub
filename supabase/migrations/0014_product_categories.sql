-- Product categories: Perfumes, Car Perfumes, Oud & Attar.
--
-- A "Category" tag group (slug "category"), so categories work like every
-- other tag: a shop filter (/shop?category=car-perfumes), admin-editable
-- under Admin > Tags, and the links in the header (see lib/navigation.ts).
-- One category per product.
--
-- Every product that exists when the group is first created is a perfume, so
-- those are tagged Perfumes. That backfill only happens on the first run:
-- re-running never re-tags products whose category was cleared in the admin.
--
-- Run after 0007_tags.sql. Safe to re-run.

do $$
declare
  first_run boolean := not exists (select 1 from public.tag_groups where slug = 'category');
begin
  -- Before Gender (10), so Category is the first filter on the shop page.
  insert into public.tag_groups (name, slug, selection, sort_order)
  values ('Category', 'category', 'single', 5)
  on conflict (slug) do nothing;

  insert into public.tags (group_id, name, slug, sort_order)
  select g.id, t.name, t.slug, t.sort_order
    from public.tag_groups g
    join (values
      ('Perfumes',     'perfumes',     10),
      ('Car Perfumes', 'car-perfumes', 20),
      ('Oud & Attar',  'oud-attar',    30)
    ) as t(name, slug, sort_order) on true
   where g.slug = 'category'
  on conflict (group_id, slug) do nothing;

  if first_run then
    insert into public.product_tags (product_id, tag_id)
    select p.id, t.id
      from public.products p
      cross join public.tags t
      join public.tag_groups g on g.id = t.group_id
     where g.slug = 'category' and t.slug = 'perfumes'
    on conflict do nothing;
  end if;
end $$;

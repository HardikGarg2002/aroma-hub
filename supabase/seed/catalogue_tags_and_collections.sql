-- Catalogue data: tags, collections and bestsellers for the existing 64 products.
--
-- DATA, NOT SCHEMA. Review the table below before running it. Every value was
-- derived from the product's "Inspired by" original (gender, mood and scent
-- family of that perfume as marketed), because the products have no notes yet.
-- After running, everything stays editable in Admin > Products / Tags / Collections.
--
-- What it does:
--   1. Creates two collections, grouped by the house of the original:
--        Niche & Luxury Houses  (Creed, MFK, PDM, Byredo, Tom Ford, Louis Vuitton,
--                                Jo Malone, Kayali, Maison Crivelli)
--        Designer Classics      (Dior, Chanel, YSL, Versace, Armani, Valentino, ...)
--   2. Switches off the test collections "Wooden" and "aroma" (not deleted).
--   3. Puts every product in one of the two collections.
--   4. Tags every product: one Gender, one or two Moods, one or two Families.
--      Unisex is the universal tag, so those products show under Men and Women.
--   5. Flags 8 bestsellers (the most popular originals).
--   6. Points the homepage Signature section at Niche & Luxury Houses and rewords
--      the Bestsellers heading, which claimed sales data the shop doesn't have yet.
--
-- A one-off data script, not a migration: it lives outside supabase/migrations
-- so no tool runs it automatically. Run it by hand in the Supabase SQL editor,
-- after every migration (it needs 0007_tags.sql) and after the products exist.
-- Applied to the live database on 2026-12-20.
--
-- RUNS ONCE. It changes nothing if either collection already exists (matched by
-- slug or by name), so running it again can never undo edits made since in the
-- admin. It also changes nothing while none of the products below exist yet, so
-- an early run can't use up its one go. The last result row says whether it
-- applied or skipped.

begin;


-- ------------------------------------------------------------------ mapping

create temp table catalogue_map (
  code       text primary key,
  collection text not null,
  gender     text not null,
  moods      text[] not null,
  families   text[] not null,
  bestseller boolean not null default false
) on commit drop;

-- Collections: 'niche' = Niche & Luxury Houses, 'designer' = Designer Classics.
-- Moods:  fresh-clean, warm-cozy, dark-mysterious, romantic-soft, sweet-fruity, fresh-floral
-- Family: floral, woody, amber, fresh
insert into catalogue_map (code, collection, gender, moods, families, bestseller) values
  -- code    collection   gender     moods                                      families                 best    -- inspired by
  ('AH01', 'designer', 'men',     '{fresh-clean}',                           '{fresh,woody}',         true ), -- Dior Sauvage
  ('AH02', 'designer', 'women',   '{fresh-floral,romantic-soft}',            '{floral}',              false), -- YSL Libre Flowers & Flames
  ('AH03', 'designer', 'women',   '{romantic-soft,fresh-floral}',            '{floral}',              false), -- Dior J'adore
  ('AH04', 'designer', 'women',   '{sweet-fruity,warm-cozy}',                '{amber,floral}',        true ), -- CH Good Girl Blush Elixir
  ('AH05', 'designer', 'men',     '{fresh-clean}',                           '{fresh,woody}',         false), -- Versace Dylan Blue
  ('AH06', 'designer', 'men',     '{fresh-clean}',                           '{woody,fresh}',         false), -- Dunhill Icon
  ('AH07', 'designer', 'women',   '{sweet-fruity,romantic-soft}',            '{floral}',              false), -- CH Very Good Girl
  ('AH08', 'designer', 'women',   '{fresh-floral,romantic-soft}',            '{floral}',              false), -- Miss Dior Rose N'Roses
  ('AH09', 'designer', 'men',     '{fresh-clean}',                           '{woody,fresh}',         true ), -- Bleu de Chanel
  ('AH10', 'niche',    'unisex',  '{warm-cozy,sweet-fruity}',                '{amber,woody}',         true ), -- Baccarat Rouge 540
  ('AH11', 'designer', 'men',     '{fresh-clean}',                           '{fresh,woody}',         false), -- Versace Man Eau Fraîche
  ('AH12', 'designer', 'men',     '{sweet-fruity,warm-cozy}',                '{amber,fresh}',         false), -- Versace Eros
  ('AH13', 'designer', 'men',     '{fresh-clean}',                           '{fresh}',               false), -- Ralph Lauren Polo Blue
  ('AH14', 'niche',    'men',     '{warm-cozy,dark-mysterious}',             '{amber,woody}',         false), -- Tom Ford Noir Extreme
  ('AH15', 'niche',    'men',     '{fresh-clean,sweet-fruity}',              '{woody,fresh}',         true ), -- Creed Aventus
  ('AH16', 'designer', 'men',     '{fresh-clean}',                           '{fresh,woody}',         false), -- Bvlgari Tygar
  ('AH17', 'designer', 'unisex',  '{dark-mysterious,warm-cozy}',             '{woody,floral}',        false), -- Lancôme Oud Bouquet
  ('AH18', 'designer', 'women',   '{romantic-soft}',                         '{floral}',              false), -- Chanel No.5
  ('AH19', 'niche',    'unisex',  '{fresh-clean,warm-cozy}',                 '{woody,fresh}',         false), -- Byredo Gypsy Water
  ('AH20', 'designer', 'men',     '{warm-cozy,dark-mysterious}',             '{woody}',               false), -- Valentino Uomo Born in Roma
  ('AH21', 'designer', 'men',     '{fresh-clean}',                           '{fresh,woody}',         false), -- YSL Y
  ('AH22', 'designer', 'women',   '{warm-cozy,romantic-soft}',               '{floral,amber}',        false), -- Prada Paradoxe Intense
  ('AH23', 'designer', 'women',   '{fresh-floral,romantic-soft}',            '{floral}',              false), -- Armani My Way
  ('AH24', 'niche',    'unisex',  '{dark-mysterious,warm-cozy}',             '{woody}',               false), -- Tom Ford Oud Wood
  ('AH25', 'niche',    'unisex',  '{dark-mysterious}',                       '{woody,amber}',         false), -- Louis Vuitton Ombre Nomade
  ('AH26', 'niche',    'men',     '{fresh-clean}',                           '{fresh}',               false), -- Louis Vuitton Imagination
  ('AH27', 'designer', 'women',   '{fresh-floral,sweet-fruity}',             '{floral}',              false), -- Gucci Flora Gorgeous
  ('AH28', 'designer', 'women',   '{romantic-soft,fresh-floral}',            '{floral}',              false), -- Gucci Bloom
  ('AH29', 'designer', 'women',   '{romantic-soft}',                         '{floral}',              false), -- Marc Jacobs Perfect
  ('AH30', 'designer', 'men',     '{warm-cozy,sweet-fruity}',                '{amber}',               false), -- Paco Rabanne 1 Million
  ('AH31', 'niche',    'women',   '{sweet-fruity,fresh-floral}',             '{floral}',              false), -- Kayali Maui in a Bottle
  ('AH34', 'niche',    'unisex',  '{sweet-fruity,fresh-floral}',             '{fresh,floral}',        false), -- Jo Malone (assumed English Pear & Freesia)
  ('AH35', 'niche',    'women',   '{romantic-soft,sweet-fruity}',            '{floral}',              true ), -- PDM Delina
  ('AH36', 'designer', 'women',   '{warm-cozy,romantic-soft}',               '{floral,amber}',        false), -- Valentino Born in Roma (Donna)
  ('AH37', 'designer', 'women',   '{sweet-fruity}',                          '{floral}',              false), -- Burberry Her
  ('AH38', 'designer', 'men',     '{warm-cozy}',                             '{woody}',               false), -- Hugo Boss (assumed Boss Bottled)
  ('AH39', 'niche',    'unisex',  '{dark-mysterious}',                       '{woody,amber}',         false), -- Tom Ford (Ombré) Leather Parfum
  ('AH40', 'designer', 'men',     '{fresh-clean}',                           '{floral,woody}',        false), -- YSL MYSLF
  ('AH41', 'designer', 'men',     '{fresh-clean}',                           '{woody}',               false), -- Burberry Hero
  ('AH42', 'designer', 'men',     '{fresh-clean}',                           '{fresh}',               true ), -- Armani Acqua di Giò
  ('AH43', 'designer', 'men',     '{romantic-soft,warm-cozy}',               '{floral,woody}',        false), -- Dior Homme
  ('AH44', 'designer', 'women',   '{sweet-fruity,romantic-soft}',            '{floral}',              false), -- YSL Mon Paris
  ('AH45', 'designer', 'women',   '{dark-mysterious,warm-cozy}',             '{amber}',               true ), -- YSL Black Opium
  ('AH46', 'designer', 'women',   '{romantic-soft,sweet-fruity}',            '{floral}',              false), -- Valentino Valentina
  ('AH47', 'niche',    'women',   '{fresh-floral,romantic-soft}',            '{floral}',              false), -- PDM Valaya
  ('AH48', 'niche',    'women',   '{warm-cozy,sweet-fruity}',                '{amber}',               false), -- Kayali Vanilla 28
  ('AH49', 'niche',    'women',   '{romantic-soft}',                         '{floral}',              false), -- Kayali Musk 12
  ('AH50', 'niche',    'women',   '{sweet-fruity,warm-cozy}',                '{amber}',               false), -- Kayali Yum Boujee
  ('AH51', 'niche',    'unisex',  '{dark-mysterious,warm-cozy}',             '{woody,amber}',         false), -- MFK Oud Satin Mood
  ('AH52', 'designer', 'men',     '{warm-cozy}',                             '{amber}',               false), -- Valentino Uomo Intense
  ('AH53', 'designer', 'men',     '{warm-cozy,sweet-fruity}',                '{amber}',               false), -- Emporio Armani Stronger With You
  ('AH54', 'designer', 'men',     '{fresh-clean}',                           '{fresh,woody}',         false), -- Dolce & Gabbana K
  ('AH55', 'designer', 'men',     '{warm-cozy,dark-mysterious}',             '{amber}',               false), -- Azzaro The Most Wanted
  ('AH56', 'designer', 'men',     '{fresh-clean}',                           '{woody,fresh}',         false), -- YSL L'Homme
  ('AH57', 'designer', 'women',   '{warm-cozy}',                             '{amber}',               false), -- Burberry Goddess          (inactive)
  ('AH58', 'designer', 'women',   '{romantic-soft}',                         '{floral}',              false), -- Narciso Rodriguez For Her (inactive)
  ('AH59', 'designer', 'women',   '{romantic-soft}',                         '{floral}',              false), -- NR Pure Musc For Her      (inactive)
  ('AH60', 'designer', 'women',   '{sweet-fruity,warm-cozy}',                '{amber}',               false), -- JPG La Belle              (inactive)
  ('AH61', 'designer', 'women',   '{fresh-clean}',                           '{fresh}',               false), -- D&G Light Blue (assumed pour femme) (inactive)
  ('AH62', 'niche',    'unisex',  '{dark-mysterious}',                       '{amber,woody}',         false), -- Tom Ford Fucking Fabulous (inactive)
  ('AH63', 'niche',    'unisex',  '{dark-mysterious,sweet-fruity}',          '{woody}',               false), -- Maison Crivelli Oud Maracujá
  ('AH64', 'niche',    'men',     '{fresh-clean}',                           '{fresh}',               false), -- LV L'Immensité            (inactive)
  ('AH65', 'designer', 'men',     '{warm-cozy}',                             '{woody}',               false), -- Givenchy Gentleman        (inactive)
  ('AH66', 'designer', 'men',     '{fresh-clean}',                           '{fresh}',               false); -- Jimmy Choo Man            (inactive)

-- Decided before anything is written: first run only if neither collection
-- exists yet and the products this maps are in the database.
create temp table run_once on commit drop as
select not exists (
         select 1 from public.collections
          where slug in ('niche-luxury', 'designer-classics')
             or lower(name) in ('niche & luxury houses', 'designer classics')
       )
   and exists (
         select 1 from public.products p join catalogue_map m on m.code = p.product_code
       ) as first_run;

-- -------------------------------------------------------------- collections

insert into public.collections (name, slug, description, is_active)
select v.name, v.slug, v.description, true
  from (values
    ('Niche & Luxury Houses', 'niche-luxury',
     'Our extrait takes on cult fragrances from houses like Creed, Parfums de Marly, Maison Francis Kurkdjian and Tom Ford.'),
    ('Designer Classics', 'designer-classics',
     'Our extrait takes on the designer icons: Dior, Chanel, YSL, Versace, Armani and more.')
  ) as v(name, slug, description)
 where (select first_run from run_once);

-- Test collections: hidden from the storefront, kept in the admin.
update public.collections set is_active = false
 where slug in ('wooden', 'aroma') and (select first_run from run_once);

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
  from catalogue_map m
  join public.products p on p.product_code = m.code
  join public.collections c
    on c.slug = case m.collection when 'niche' then 'niche-luxury' else 'designer-classics' end
 where (select first_run from run_once)
on conflict do nothing;

-- --------------------------------------------------------------------- tags

-- Gender is single-select: only for products that have none yet.
insert into public.product_tags (product_id, tag_id)
select p.id, t.id
  from catalogue_map m
  join public.products p on p.product_code = m.code
  join public.tag_groups g on g.slug = 'gender'
  join public.tags t on t.group_id = g.id and t.slug = m.gender
 where (select first_run from run_once)
   and not exists (
     select 1 from public.product_tags pt join public.tags x on x.id = pt.tag_id
      where pt.product_id = p.id and x.group_id = g.id
   )
on conflict do nothing;

insert into public.product_tags (product_id, tag_id)
select p.id, t.id
  from catalogue_map m
  join public.products p on p.product_code = m.code
  cross join lateral unnest(m.moods) as mood(slug)
  join public.tag_groups g on g.slug = 'mood'
  join public.tags t on t.group_id = g.id and t.slug = mood.slug
 where (select first_run from run_once)
on conflict do nothing;

insert into public.product_tags (product_id, tag_id)
select p.id, t.id
  from catalogue_map m
  join public.products p on p.product_code = m.code
  cross join lateral unnest(m.families) as family(slug)
  join public.tag_groups g on g.slug = 'family'
  join public.tags t on t.group_id = g.id and t.slug = family.slug
 where (select first_run from run_once)
on conflict do nothing;

-- -------------------------------------------------------------- bestsellers

update public.products p
   set is_bestseller = true
  from catalogue_map m
 where p.product_code = m.code and m.bestseller and (select first_run from run_once);

-- ------------------------------------------------------------ homepage copy

update public.site_settings
   set data = data || jsonb_build_object(
     'homepage',
     coalesce(data -> 'homepage', '{}'::jsonb) || jsonb_build_object(
       'signature_collection_id', (select id::text from public.collections where slug = 'niche-luxury'),
       'signature_title',         'Niche icons, within reach',
       'signature_intro',         'Our takes on the cult fragrances people queue for, at extrait strength.',
       'bestsellers_title',       'The most-loved scents',
       'bestsellers_intro',       'Our versions of the fragrances people ask for most.'
     )
   ),
       updated_at = now()
 where id = 1 and (select first_run from run_once);

-- --------------------------------------------------------------- sanity check
-- Every mapped code should exist; this lists any that don't (expect none).
select m.code as missing_product_code
  from catalogue_map m
 where not exists (select 1 from public.products p where p.product_code = m.code);

select case
         when first_run then 'applied'
         when exists (select 1 from public.collections
                       where slug in ('niche-luxury', 'designer-classics')
                          or lower(name) in ('niche & luxury houses', 'designer classics'))
           then 'skipped: catalogue collections already exist'
         else 'skipped: none of the mapped products exist yet'
       end as result
  from run_once;

commit;

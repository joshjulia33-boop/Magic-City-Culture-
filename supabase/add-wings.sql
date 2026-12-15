-- ============================================================================
-- Magic City Culture — one-time update: collection wings (Phase 0 + 1 of
-- the fandom expansion Joshua approved Dec 15, 2026).
--
-- SQL Editor → paste this whole file → Run, AFTER schema.sql and after
-- every earlier add-*.sql (whose views this file rebuilds with the new
-- columns appended). Safe to re-run.
--
-- Adds three columns to comics:
--   category — 'comic' (the default; every existing row is a comic) or
--              'manga'. This is the wing an item lives in. Shelves group
--              by it, the Add form picks it first, and the Manga Key
--              Vault matches on it.
--   format   — manga format ("Tankōbon", "Omnibus", "Box Set",
--              "Hardcover", "Single Issue"). '' for comics.
--   edition  — edition / language, free text ("English", "Japanese",
--              "1st Edition"). '' = not stated.
-- A manga's volume number rides the existing issue column ("Vol. 3"),
-- the same way a comic's issue number does — no separate column needed.
--
-- The new columns are projected through the gallery_comics and listings
-- views so shelf cards, public profiles and the book detail can show
-- the wing, format and edition. The view rebuilds below are written
-- against the LIVE view definitions (verified Dec 15, 2026 — the live
-- views carry no Stripe projections, because add-stripe-payments.sql
-- has never run live; do not add stripe columns here).
--
-- Until this is run, the site behaves exactly as before: every book is
-- a comic, and the Manga Wing front end ships only after this lands.
-- ============================================================================

alter table public.comics
  add column if not exists category text not null default 'comic',
  add column if not exists format   text not null default '',
  add column if not exists edition  text not null default '';

-- Keep the wing values honest at the database level, exactly like the
-- status check on the same table. Guarded so re-runs stay clean.
do $$
begin
  alter table public.comics
    add constraint comics_category_check
    check (category in ('comic', 'manga'));
exception
  when duplicate_object then null;
end $$;

create index if not exists comics_category_idx on public.comics (category);

-- Views: create-or-replace only allows NEW columns at the end of the
-- list, so category, format and edition go last in both. Column order
-- before them matches the LIVE definitions exactly.
create or replace view public.gallery_comics as
select cm.id,
       cm.collector_id,
       col.display_name as collector_name,
       col.handle       as collector_handle,
       col.is_founder   as collector_is_founder,
       cm.title, cm.issue, cm.publisher, cm.variant, cm.grade,
       cm.is_signed, cm.status, cm.asking_price_cents,
       cm.cover_color, cm.cover_url, cm.created_at,
       case when col.show_values_publicly then cv.current_value_cents end
         as current_value_cents,
       cm.has_remark,
       cm.cover_type,
       cm.signed_by,
       cm.has_coa,
       cm.extra_photos,
       cm.payment_methods,
       cm.payment_other,
       cm.open_to_trades,
       cm.is_featured,
       cm.is_grail,
       cm.category,
       cm.format,
       cm.edition
from public.comics cm
join public.collectors col on col.id = cm.collector_id
left join public.comic_values cv on cv.comic_id = cm.id;

create or replace view public.listings as
select cm.id as comic_id,
       cm.title, cm.issue, cm.publisher, cm.variant, cm.grade,
       cm.is_signed, cm.cover_color, cm.cover_url,
       cm.asking_price_cents,
       cm.collector_id as seller_id,
       col.display_name as seller_name,
       col.handle       as seller_handle,
       cm.updated_at    as listed_at,
       cm.has_remark,
       cm.cover_type,
       cm.signed_by,
       cm.has_coa,
       cm.extra_photos,
       cm.payment_methods,
       cm.payment_other,
       cm.open_to_trades,
       cm.is_featured,
       cm.is_grail,
       cm.category,
       cm.format,
       cm.edition
from public.comics cm
join public.collectors col on col.id = cm.collector_id
where cm.status = 'for_sale';

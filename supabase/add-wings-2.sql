-- ============================================================================
-- Magic City Culture — one-time update: all fandom wings (Dec 15, 2026).
--
-- SQL Editor → paste this whole file → Run, AFTER add-wings.sql.
-- Safe to re-run.
--
-- Joshua's direction (Dec 15, 2026): the site was designed for comics;
-- now every wing gets the same treatment where it applies. The Comics
-- tab keeps everything already built; Cards, Figures, Games and
-- Cosplay become first-class categories beside Comic and Manga.
--
-- Changes:
--   1. The category check widens to:
--      'comic' | 'manga' | 'cards' | 'figures' | 'games' | 'cosplay'
--   2. One new column:
--        line — the grouping a collector thinks in, labeled per wing:
--               Cards = Set, Figures = Line, Games = Platform,
--               Cosplay = Source series. '' for comics/manga.
--      The existing wing columns carry the rest, per wing:
--        format  — Cards: finish (Holo / Reverse Holo / Non-Holo);
--                  Figures: Mint in Box / Loose / Statue;
--                  Games: Loose / Complete in Box / Sealed;
--                  Cosplay: build stage (Planning / Building / Finished).
--        edition — Cards: edition (e.g. 1st Edition);
--                  Games: region; Figures: exclusive/variant note;
--                  Cosplay: version note.
--   3. gallery_comics and listings views are rebuilt with `line`
--      appended last (create-or-replace rule), written against the
--      live definitions as of Dec 15, 2026 (post add-wings.sql, still
--      no Stripe projections — do not add any).
-- ============================================================================

alter table public.comics
  drop constraint if exists comics_category_check;

alter table public.comics
  add constraint comics_category_check
  check (category in ('comic', 'manga', 'cards', 'figures', 'games', 'cosplay'));

alter table public.comics
  add column if not exists line text not null default '';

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
       cm.edition,
       cm.line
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
       cm.edition,
       cm.line
from public.comics cm
join public.collectors col on col.id = cm.collector_id
where cm.status = 'for_sale';

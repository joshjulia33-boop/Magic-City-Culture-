-- ============================================================================
-- Magic City Culture — one-time update: per-wing collector fields
-- (Dec 15, 2026).
--
-- SQL Editor → paste this whole file → Run, AFTER add-wings.sql and
-- add-wings-2.sql. Safe to re-run.
--
-- WHY: the wing restructure gave every wing the same three generic
-- columns (line / format / edition). Joshua's direction (Dec 15,
-- 2026): each wing's Add form must ask the questions a collector of
-- THAT item expects, the way the big catalog sites do — a figure
-- needs its release year and its universe (Marvel / DC / …), a card
-- needs its rarity and, when slabbed, its grading company and cert
-- number. Most of that still rides the existing generic columns
-- (a card's parallel rides variant, a manga's demographic rides
-- line — see the design doc, wing-fields-design-2026-12-15.md).
-- The nine columns below are the ones with no honest home in the
-- existing set:
--
--   release_year — the year the item itself came out. Figures
--                  (hobbyDB "Released", ActionFigure411 "Year"),
--                  cards (a PSA core identification field), games
--                  and manga all key on it. NULL = not stated.
--                  Comics never write it — the comic form is
--                  unchanged, exactly as it has always been.
--   creator      — manga: the author / artist (MyAnimeList
--                  "Authors", CLZ Books' first field). '' = none.
--   franchise    — figures: the universe the character belongs to
--                  (Marvel, DC Comics, Star Wars, …) — the pick
--                  Joshua asked for by name. hobbyDB files it as a
--                  Related Subject; ActionFigure411 groups by it.
--   scale        — figures: 1:6, 1:12, … (hobbyDB carries Scale on
--                  every action figure; ActionFigure411 "Scale /
--                  class"). '' = not stated.
--   rarity       — cards: Common, Rare, Secret Rare, … (TCGplayer /
--                  TCGdex print a rarity for every card). '' = none.
--   grader       — cards and games: the grading company when the
--                  item is slabbed (PSA, CGC, BGS, SGC, TAG for
--                  cards; Wata, VGA for games). The grade itself
--                  stays in the grade column, as today. '' = raw.
--   cert_number  — cards and games: the certification number on
--                  the slab label (PSA and every card-cataloguing
--                  guide treat company + cert as a pair). It is
--                  printed on the label for anyone to see, so it is
--                  public-safe like the rest of this table.
--   condition    — cards: the raw-card condition on the TCGplayer
--                  scale (Near Mint … Damaged). Graded cards use
--                  grade + grader instead. '' = not stated.
--   description  — cosplay: the maker's build story — the parts,
--                  what was made and what was bought, the events
--                  it was worn to (Cosplay.com costume pages are
--                  built around exactly this text). Public by
--                  design; a costume has no private text anywhere
--                  else (cosplay writes no comic_values row).
--
-- PRIVACY: every new column is public-safe shelf data of the same
-- kind this table already holds. No money, no purchase detail —
-- those stay in comic_values, untouched. Cosplay gains NO price,
-- paid, graded or signed field here or anywhere: showcase-only
-- stands.
--
-- The view rebuilds are written against the LIVE view definitions
-- (verified Dec 15, 2026 — post add-wings-2.sql, still no Stripe
-- projections, because add-stripe-payments.sql has never run live;
-- do not add stripe columns here). create-or-replace only allows
-- NEW columns at the end of the list, so the nine go last in both
-- views, after line.
--
-- Until this is run, the site behaves exactly as before: the front
-- end adds these columns to OPTIONAL_COMIC_COLUMNS, so a save that
-- names a missing column drops just that column and saves the rest.
-- ============================================================================

alter table public.comics
  add column if not exists release_year integer
    check (release_year is null or release_year between 1800 and 2100),
  add column if not exists creator      text not null default '',
  add column if not exists franchise    text not null default '',
  add column if not exists scale        text not null default '',
  add column if not exists rarity       text not null default '',
  add column if not exists grader       text not null default '',
  add column if not exists cert_number  text not null default '',
  add column if not exists condition    text not null default '',
  add column if not exists description  text not null default '';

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
       cm.line,
       cm.release_year,
       cm.creator,
       cm.franchise,
       cm.scale,
       cm.rarity,
       cm.grader,
       cm.cert_number,
       cm.condition,
       cm.description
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
       cm.line,
       cm.release_year,
       cm.creator,
       cm.franchise,
       cm.scale,
       cm.rarity,
       cm.grader,
       cm.cert_number,
       cm.condition,
       cm.description
from public.comics cm
join public.collectors col on col.id = cm.collector_id
where cm.status = 'for_sale';

-- ============================================================================
-- Magic City Culture — one-time update: the founder's handle rename.
--
-- SQL Editor → paste this whole file → Run, AFTER schema.sql.
-- Safe to re-run: the UPDATE only matches while the old handle is
-- still in place, and the guard below only fires on a real clash.
--
-- Changes:
--   * public.collectors — the founder's handle: 'joshua' →
--     'thefounder' (Joshua's call, 2026-12-12: the site knows him
--     only as "The Founder"; the handle was the last place his first
--     name showed). One row, his own, matched on the founder flag —
--     no other member's row can be touched by this statement.
--
-- Why a data update is the whole job: the front end resolves
-- <site>/?collector=<handle> live from public_profiles, and the
-- "MY COLLECTION BARCODE" panel builds his link + QR from the same
-- handle — so the moment this runs, his new link
-- <site>/?collector=thefounder works everywhere and his shelf's
-- barcode panel shows it. His ?collector=<collector-id> link never
-- changes. The display layer already prints "The Founder" for his
-- name; this rename covers the handle itself.
--
-- The old link: the front end keeps a narrow alias — ?collector=
-- joshua lands on his shelf while NO member actually holds the
-- 'joshua' handle (a real registration of it would win). Nothing
-- else stores his handle as a live reference: views read it from
-- collectors at query time. (shirt_requests.handle is a snapshot
-- taken when a request was filed; rows already filed keep the
-- handle as it stood then — new requests carry the new one.)
--
-- Safety: the guard raises and stops the whole run if some OTHER
-- collector already holds 'thefounder' (checked case-insensitively;
-- the column is unique and lowercase-only besides). The founder
-- guard trigger (collectors_guard_featured) passes this update:
-- it returns early when auth.uid() is null, as in the SQL Editor,
-- and a founder editing his OWN row is outside its freeze anyway.
-- ============================================================================

-- Stop everything if another member already owns the new handle.
do $$
begin
  if exists (
    select 1 from public.collectors
    where lower(handle) = 'thefounder' and not is_founder
  ) then
    raise exception 'Handle "thefounder" is already taken by another member — rename not applied.';
  end if;
end $$;

-- The rename itself: the founder's row only, and only while it still
-- carries the old handle.
update public.collectors
set handle = 'thefounder'
where handle = 'joshua'
  and is_founder;

-- Proof, either way: after a successful run this shows the founder
-- row wearing 'thefounder'.
select id, display_name, handle, is_founder
from public.collectors
where is_founder;

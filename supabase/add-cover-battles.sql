-- ============================================================================
-- Magic City Culture — one-time update: Cover Battles.
--
-- SQL Editor → paste this whole file → Run, AFTER schema.sql.
-- Safe to re-run.
--
-- Adds:
--   * public.cover_battle_votes — one row per member per battle
--     (PK (battle_id, collector_id)). The battle itself — the pair
--     of Key Vault keys facing off, its id and its question — is a
--     static front-end data file (web/battles.js), NOT a table:
--     rotating the battle is editing that file, and votes keyed to
--     the battle's id start fresh with every new pairing while the
--     old battles' votes stay here as the record. `choice` is the
--     Key Vault key id the member picked (a slug from keys.js, e.g.
--     "amazing-fantasy-15") — the front end only ever offers the
--     current battle's two ids, and the tally counts rows per
--     choice for the current battle id.
--
-- Privacy: votes are PUBLIC community data (SELECT for everyone,
-- signed in or not) — the live percentages are the whole point,
-- exactly like poll_votes, and no values or private data are
-- involved. Members vote only as themselves: insert, change
-- (update) or withdraw (delete) their own single row.
--
-- Until this runs, the site works as before: the front end treats
-- the missing table as "not ready" and the COVER BATTLE panel
-- simply stays hidden — no errors, no empty box.
-- ============================================================================

create table if not exists public.cover_battle_votes (
  battle_id    text not null check (char_length(btrim(battle_id)) between 1 and 60),
  collector_id uuid not null references public.collectors (id) on delete cascade,
  choice       text not null check (char_length(btrim(choice)) between 1 and 80),
  created_at   timestamptz not null default now(),
  primary key (battle_id, collector_id)
);

create index if not exists cover_battle_votes_battle_idx
  on public.cover_battle_votes (battle_id, choice);

alter table public.cover_battle_votes enable row level security;

-- Everyone can read the votes (public community data — the tally).
drop policy if exists "cover_battle_votes: public read" on public.cover_battle_votes;
create policy "cover_battle_votes: public read"
  on public.cover_battle_votes for select
  to anon, authenticated
  using (true);

-- Members vote only as themselves.
drop policy if exists "cover_battle_votes: member inserts own" on public.cover_battle_votes;
create policy "cover_battle_votes: member inserts own"
  on public.cover_battle_votes for insert
  to authenticated
  with check (collector_id = public.current_collector_id());

drop policy if exists "cover_battle_votes: member updates own" on public.cover_battle_votes;
create policy "cover_battle_votes: member updates own"
  on public.cover_battle_votes for update
  to authenticated
  using (collector_id = public.current_collector_id())
  with check (collector_id = public.current_collector_id());

drop policy if exists "cover_battle_votes: member deletes own" on public.cover_battle_votes;
create policy "cover_battle_votes: member deletes own"
  on public.cover_battle_votes for delete
  to authenticated
  using (collector_id = public.current_collector_id());

grant select on public.cover_battle_votes to anon;
grant select, insert, update, delete on public.cover_battle_votes to authenticated;

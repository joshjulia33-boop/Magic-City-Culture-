-- ============================================================================
-- Magic City Culture — one-time update: My Barcode shirt requests.
--
-- SQL Editor → paste this whole file → Run, AFTER schema.sql.
-- Safe to re-run.
--
-- Adds:
--   * public.shirt_requests — one row per member request for a shop
--     shirt printed with their personal collection barcode: who asked
--     (collector_id + a snapshot of their handle), which design they
--     picked from the Shop tab's live tee lineup, and when. The front
--     end's Shop view writes these; the founder works them by hand
--     (each personal shirt is a one-off build with that member's own
--     QR on the back) and sends the member their private shop link.
--
-- Every member's collection link itself needs NO database change: it
-- is simply <site>/?collector=<handle>, resolved by the front end
-- against public_profiles, and the QR in the member's "MY COLLECTION
-- BARCODE" panel is drawn on their own device from that link.
--
-- Privacy: a request names only the member, their public handle and a
-- shirt design — no collection values or other private data are
-- involved, and nothing here touches comic_values.
--
-- Writes and reads are narrowed down hard:
--   * INSERT only as yourself (collector_id must be your own
--     collector id) — nobody can file a request in someone else's
--     name.
--   * SELECT only your own requests — plus the founder, who reads
--     every request so he can fulfil them (his ADMIN page lists
--     them). There is no public or anon path at all.
--   * There is no UPDATE or DELETE policy and no such grant: a
--     request, once filed, stands as written.
--
-- Until this runs, the site works as before: the front end treats a
-- missing table exactly like it treated missing friendships /
-- messages / likes — the Shop's barcode-shirt panel says requests
-- are being switched on, and the barcode panel on My Shelf (link +
-- QR) works regardless, since it needs no table.
--
-- Written against the LIVE schema: it touches no existing view and
-- no stripe_* column (the Stripe migration has never run live).
-- ============================================================================

create table if not exists public.shirt_requests (
  id           uuid primary key default gen_random_uuid(),
  collector_id uuid not null references public.collectors (id) on delete cascade,
  handle       text not null,
  design       text not null,
  created_at   timestamptz not null default now()
);

-- A member's own request history, newest first.
create index if not exists shirt_requests_collector_idx
  on public.shirt_requests (collector_id, created_at desc);
-- The founder's work list, newest first.
create index if not exists shirt_requests_created_idx
  on public.shirt_requests (created_at desc);

alter table public.shirt_requests enable row level security;

-- You read your own requests; the founder reads them all.
drop policy if exists "shirt_requests: own or founder read" on public.shirt_requests;
create policy "shirt_requests: own or founder read"
  on public.shirt_requests for select
  to authenticated
  using (
    collector_id = public.current_collector_id()
    or public.is_founder_collector()
  );

-- A member files a request only as themselves.
drop policy if exists "shirt_requests: member requests" on public.shirt_requests;
create policy "shirt_requests: member requests"
  on public.shirt_requests for insert
  to authenticated
  with check (collector_id = public.current_collector_id());

-- Requests: members insert and read their own; the founder reads all
-- (via the policy above). No update or delete for anyone.
grant select, insert on public.shirt_requests to authenticated;

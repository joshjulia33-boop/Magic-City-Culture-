-- ============================================================================
-- Magic City Culture — one-time update: Contact messages.
--
-- SQL Editor → paste this whole file → Run, AFTER schema.sql.
-- Safe to re-run.
--
-- Adds:
--   * public.contact_messages — one row per message sent from the
--     site's Contact page: the sender's name and email (typed into
--     the form), their message, when it arrived, and — when a signed-
--     in member sends it — their collector id, so the founder can
--     jump to their shelf. The founder reads them on his ADMIN page.
--
-- Why a table and not an email: the site has no mail-sending setup of
-- its own, and a table keeps every message inside the founder's own
-- dashboard — nothing is emailed anywhere, and no address is exposed
-- on the public site for scrapers to harvest.
--
-- Reads and writes are narrowed down hard:
--   * INSERT is open to visitors (anon) and members — it IS a public
--     contact form — but a member may only attach their OWN collector
--     id; a visitor's row carries none. Blank or oversized fields are
--     rejected by the check constraints below.
--   * SELECT is founder-only (public.is_founder_collector()). Nobody
--     else — member, visitor, or another founder-less account — can
--     read a single message: names, emails and message bodies are
--     private to the founder.
--   * There is no UPDATE or DELETE policy and no such grant: a
--     message, once sent, stands as written.
--
-- Until this runs, the site works as before: the front end treats a
-- missing table exactly like it treated missing friendships /
-- messages / shirt requests — the Contact page says messages are
-- being switched on, and the founder's ADMIN list says the same.
-- Nothing else changes.
--
-- Written against the LIVE schema: it touches no existing view and
-- no stripe_* column (the Stripe migration has never run live).
-- ============================================================================

create table if not exists public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  collector_id uuid references public.collectors (id) on delete set null,
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  email        text not null check (char_length(btrim(email)) between 3 and 200),
  message      text not null check (char_length(btrim(message)) between 1 and 2000),
  created_at   timestamptz not null default now()
);

-- The founder's inbox, newest first.
create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

-- Anyone may send a message; a member may only sign it as themselves.
drop policy if exists "contact_messages: anyone sends" on public.contact_messages;
create policy "contact_messages: anyone sends"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    collector_id is null
    or collector_id = public.current_collector_id()
  );

-- Only the founder reads the inbox.
drop policy if exists "contact_messages: founder reads" on public.contact_messages;
create policy "contact_messages: founder reads"
  on public.contact_messages for select
  to authenticated
  using (public.is_founder_collector());

-- Messages: anyone inserts; the founder selects. No update or delete
-- for anyone.
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;

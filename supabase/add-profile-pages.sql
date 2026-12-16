-- ============================================================================
-- Magic City Fandom — one-time update: member profile pages.
--
-- SQL Editor → paste this whole file → Run, AFTER schema.sql.
-- Safe to re-run.
--
-- Joshua's direction (2026-12-16): every member gets a real profile
-- page with a bio and more. Badges and a recent-activity feed were
-- deliberately left out at his direction; nothing here touches the
-- market, listings, or payments (the market stays closed).
--
-- Adds:
--   * collectors.collecting_since — the YEAR the member started
--     collecting (their own pick, 1950–this year). Deliberately a
--     separate field from created_at ("Member since"): no other
--     collector platform separates the two.
--   * collectors.banner_url — the member's profile banner photo (a
--     public storage URL in the new 'profile-media' bucket, or NULL
--     for the site's default gradient banner).
--   * collectors.interests — "What I collect": text array of wing
--     keys ('comic', 'manga', 'cards', 'figures', 'games',
--     'cosplay') plus any short free picks the member typed.
--   * collectors.links — up to 3 external links as jsonb
--     [{label, url}, ...] (Instagram, YouTube, their website…).
--   * A length cap on the EXISTING collectors.bio (1,000 chars —
--     the column and the city/location column already exist and
--     already ride public_profiles; the Edit Profile form's old
--     280-char cap was a form limit, not a data rule).
--   * public.showcase_items — the member's TOP SHELF: up to 8 of
--     their own items, in their chosen order, each with an optional
--     note of at most 140 characters. Covers, titles and notes are
--     the only things the front end renders from it — no prices, no
--     values, ever (the standing privacy rule).
--   * A public-read 'profile-media' storage bucket for banners,
--     mirroring the 'covers'/'avatars' pattern exactly: uploads
--     must live under a folder named with the uploader's collector
--     id — profile-media/<collector_id>/<file>.
--   * guard_collector_featured recreated with the new columns in
--     its frozen-column list, following add-avatar.sql /
--     add-message-style.sql.
--   * A verification-only demo on the @alfred TEST account (bio,
--     collecting since, interests, one link, a banner borrowed from
--     one of its own covers, and a 4-item Top Shelf). The Founder's
--     fields are NOT touched — no bio is invented for him.
--
-- Written against the LIVE schema: public_profiles is recreated
-- from its current live definition (the add-message-style.sql
-- version — id, display_name, handle, city, bio, avatar_color,
-- is_founder, show_values_publicly, created_at, referred_by,
-- is_featured, avatar_url, msg_color, msg_font) with the new fields
-- appended. No stripe_* column is referenced anywhere (the Stripe
-- migration has never run live).
--
-- Until this runs, the site works as before: the front end treats
-- the missing columns / table / bucket exactly like the other
-- one-time updates — the profile page keeps its current header and
-- the new Edit Profile sections stay hidden.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- The columns (bio and city already exist — see the header note)
-- ----------------------------------------------------------------------------
alter table public.collectors
  add column if not exists collecting_since int;

alter table public.collectors
  add column if not exists banner_url text;

alter table public.collectors
  add column if not exists interests text[] not null default '{}';

alter table public.collectors
  add column if not exists links jsonb not null default '[]'::jsonb;

-- ----------------------------------------------------------------------------
-- Constraints (drop-then-add so the file stays safe to re-run)
-- ----------------------------------------------------------------------------
alter table public.collectors
  drop constraint if exists collectors_bio_length;
alter table public.collectors
  add constraint collectors_bio_length
  check (char_length(bio) <= 1000);

alter table public.collectors
  drop constraint if exists collectors_collecting_since_range;
alter table public.collectors
  add constraint collectors_collecting_since_range
  check (collecting_since is null
         or (collecting_since >= 1950
             and collecting_since <= extract(year from current_date)::int));

alter table public.collectors
  drop constraint if exists collectors_links_shape;
alter table public.collectors
  add constraint collectors_links_shape
  check (jsonb_typeof(links) = 'array' and jsonb_array_length(links) <= 3);

-- ----------------------------------------------------------------------------
-- Founder-feature guard: same function as add-message-style.sql
-- (written against the live schema), with the new profile-page
-- columns frozen cross-member.
-- ----------------------------------------------------------------------------
create or replace function public.guard_collector_featured()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.is_featured is distinct from old.is_featured
     and not public.is_founder_collector() then
    raise exception 'Only the founder can feature a member.';
  end if;
  if public.is_founder_collector()
     and old.auth_user_id is distinct from auth.uid()
     and (new.auth_user_id is distinct from old.auth_user_id
       or new.display_name is distinct from old.display_name
       or new.handle is distinct from old.handle
       or new.city is distinct from old.city
       or new.bio is distinct from old.bio
       or new.avatar_color is distinct from old.avatar_color
       or new.avatar_url is distinct from old.avatar_url
       or new.msg_color is distinct from old.msg_color
       or new.msg_font is distinct from old.msg_font
       or new.collecting_since is distinct from old.collecting_since
       or new.banner_url is distinct from old.banner_url
       or new.interests is distinct from old.interests
       or new.links is distinct from old.links
       or new.is_founder is distinct from old.is_founder
       or new.show_values_publicly is distinct from old.show_values_publicly
       or new.referred_by is distinct from old.referred_by
       or new.created_at is distinct from old.created_at) then
    raise exception 'The founder can only feature or unfeature another member.';
  end if;
  return new;
end;
$$;

drop trigger if exists collectors_guard_featured on public.collectors;
create trigger collectors_guard_featured
  before update on public.collectors
  for each row execute function public.guard_collector_featured();

-- ----------------------------------------------------------------------------
-- Public profiles: current live definition + the new fields appended.
-- ----------------------------------------------------------------------------
create or replace view public.public_profiles as
select id, display_name, handle, city, bio, avatar_color,
       is_founder, show_values_publicly, created_at,
       referred_by,
       is_featured,
       avatar_url,
       msg_color,
       msg_font,
       collecting_since,
       banner_url,
       interests,
       links
from public.collectors;

grant select on public.public_profiles to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Top Shelf (showcase_items): a member's chosen favourites, in
-- order, with an optional short note each. Public read — a Top
-- Shelf is meant to be shown off. Writes are owner-only, and a
-- member can only showcase their OWN items (checked against
-- comics.collector_id in every write policy).
-- ----------------------------------------------------------------------------
create table if not exists public.showcase_items (
  id           uuid primary key default gen_random_uuid(),
  collector_id uuid not null references public.collectors (id) on delete cascade,
  comic_id     uuid not null references public.comics (id) on delete cascade,
  position     int  not null check (position >= 1 and position <= 8),
  note         text check (note is null or char_length(note) <= 140),
  created_at   timestamptz not null default now(),
  unique (collector_id, position),
  unique (collector_id, comic_id)
);

create index if not exists showcase_items_collector_idx
  on public.showcase_items (collector_id, position);

alter table public.showcase_items enable row level security;

drop policy if exists "showcase_items: public read" on public.showcase_items;
create policy "showcase_items: public read"
  on public.showcase_items for select
  to anon, authenticated
  using (true);

drop policy if exists "showcase_items: member adds own" on public.showcase_items;
create policy "showcase_items: member adds own"
  on public.showcase_items for insert
  to authenticated
  with check (
    collector_id = public.current_collector_id()
    and exists (
      select 1 from public.comics cm
      where cm.id = comic_id
        and cm.collector_id = public.current_collector_id()
    )
  );

drop policy if exists "showcase_items: member updates own" on public.showcase_items;
create policy "showcase_items: member updates own"
  on public.showcase_items for update
  to authenticated
  using (collector_id = public.current_collector_id())
  with check (
    collector_id = public.current_collector_id()
    and exists (
      select 1 from public.comics cm
      where cm.id = comic_id
        and cm.collector_id = public.current_collector_id()
    )
  );

drop policy if exists "showcase_items: member deletes own" on public.showcase_items;
create policy "showcase_items: member deletes own"
  on public.showcase_items for delete
  to authenticated
  using (collector_id = public.current_collector_id());

grant select on public.showcase_items to anon, authenticated;
grant insert, update, delete on public.showcase_items to authenticated;

-- ----------------------------------------------------------------------------
-- Banner photo storage: a public-read 'profile-media' bucket.
-- Uploads must live under a folder named with the uploader's
-- collector id: profile-media/<collector_id>/<file>, enforced by
-- the policies below — the same pattern the 'covers' and 'avatars'
-- buckets use.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('profile-media', 'profile-media', true)
on conflict (id) do nothing;

drop policy if exists "profile-media: public read" on storage.objects;
create policy "profile-media: public read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'profile-media');

drop policy if exists "profile-media: upload own folder" on storage.objects;
create policy "profile-media: upload own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.current_collector_id()::text
  );

drop policy if exists "profile-media: manage own folder" on storage.objects;
create policy "profile-media: manage own folder"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.current_collector_id()::text
  )
  with check (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.current_collector_id()::text
  );

drop policy if exists "profile-media: delete own files" on storage.objects;
create policy "profile-media: delete own files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.current_collector_id()::text
  );

-- ----------------------------------------------------------------------------
-- Verification demo — the @alfred TEST account only. Gives the new
-- profile page one fully dressed example so the build can be
-- checked end to end. The Founder's row is never touched here.
-- Safe to re-run: the Top Shelf picks are replaced, not duplicated.
-- ----------------------------------------------------------------------------
update public.collectors
set bio = 'Test account for the Hub — I keep the shelves tidy and the lights on.',
    collecting_since = 2015,
    interests = array['comic', 'manga'],
    links = '[{"label": "The Hub", "url": "https://magic-city-culture.vercel.app"}]'::jsonb,
    banner_url = (
      select cm.cover_url from public.comics cm
      where cm.collector_id = public.collectors.id
        and cm.cover_url is not null
      order by cm.created_at
      limit 1
    )
where handle = 'alfred';

delete from public.showcase_items
where collector_id = (select id from public.collectors where handle = 'alfred');

insert into public.showcase_items (collector_id, comic_id, position, note)
select c.id, picked.comic_id, picked.rn,
       (array['The one that started it all.',
              'A favourite cover, no contest.',
              null,
              null])[picked.rn]
from public.collectors c
join lateral (
  select cm.id as comic_id,
         row_number() over (order by cm.created_at) as rn
  from public.comics cm
  where cm.collector_id = c.id
    and cm.cover_url is not null
  order by cm.created_at
  limit 4
) picked on true
where c.handle = 'alfred';

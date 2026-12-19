# Magic City Culture Community — Supabase port: build notes

## What was created

In `~/workspace/magic-city-culture-web/`:

| File | What it is |
|---|---|
| `supabase/schema.sql` | Full Postgres DDL for the Supabase project: tables, RLS policies, views, grants, triggers, and an optional cover-photo storage section. Safe to re-run. |
| `supabase/seed.sql` | Founder profile + the founding shelf (101 books), generated from the actual starter data in the GitHub repo (`server/src/collection-import.ts`). Safe to re-run (deterministic ids, `ON CONFLICT DO NOTHING`). |
| `BUILD_NOTES.md` | This file. |

Project: `https://ekdgbjnztnfrfjrhljpz.supabase.co` — publishable key
`sb_publishable_lWl2ecnz0W47JGCiSLEomg_P-q2NQt3` (designed to be public; it
belongs in the front-end config). No secret key was requested or used.

## Design (mirrors the Muse artifact's SQLite schema)

- **`collectors`** — profiles: display name, handle, city, bio, avatar colour,
  `is_founder`, `show_values_publicly`, plus `auth_user_id` (nullable) linking
  the profile to a Supabase Auth user. The founder row is seeded with
  `auth_user_id = NULL` so it exists before Joshua's auth account does.
- **`comics`** — the shelf. Listings are not a separate table (same as the
  original): a listing is a comic with `status = 'for_sale'` and
  `asking_price_cents` set. `cover_blob_key` became `cover_url` (Supabase
  Storage public URL).
- **`comic_values`** — new table split out of the original `comics` (see
  privacy design below): price paid, current value, purchase date, source,
  notes — one row per comic.
- **`orders`** — buyer/seller/price snapshot, `placed` → `completed`, exactly
  as the original. A trigger marks the comic `sold` and clears its asking
  price when an order is placed. No payments anywhere.
- **Views** — `public_profiles` (profile fields, no auth link),
  `gallery_comics` (the shared gallery), `listings` (active market listings).

## Privacy design (values private by default — enforced in the database)

1. All money/purchase columns live in **`comic_values`**, which has **no grant
   to the `anon` role at all** and RLS policies that only let the owning
   collector read/write a row. The publishable key physically cannot reach
   another collector's values.
2. **`comics` contains only public-safe columns**, so the gallery can be
   world-readable without leaking anything.
3. The single public path to a value is **`gallery_comics`**, which projects
   `current_value_cents` **only when the owner set
   `show_values_publicly = true`** (otherwise NULL). Price paid, purchase
   date, source, and notes are not in the view at all — they stay private
   even for collectors who opt in, matching the original app's rule.
4. `collectors` base table is owner-read-only (it holds the auth link);
   public profile reads go through `public_profiles`.
5. Orders are visible only to their buyer and seller; an order can only be
   placed for a book actually listed for sale, at exactly its asking price.

## Verification (done locally, before anything touches Supabase)

Both SQL files were executed against a real Postgres (PGlite) with stub
`auth`/`storage` schemas standing in for Supabase's, and exercised as
different users. All checks passed:

- Seed counts: **1 collector, 101 comics, 101 comic_values** — matches the
  starter data's 101 books exactly.
- Gallery exposes **0** values by default; after opt-in it exposed exactly
  the one test value set, and only the *current value* (never price paid).
- A second collector read **0** rows from `comic_values`, could not edit the
  founder's books, and saw **0** orders. Anonymous access to `comic_values`
  is a hard permission-denied (no grant), and the owner read all 101 of his
  own rows.
- Market flow: listing appears publicly at its asking price → buyer orders at
  that price → comic flips to `sold`, price cleared, listing disappears →
  seller marks the order completed. A bogus order at the wrong price was
  rejected by policy.

Local-test caveats: the `create extension pgcrypto` line was skipped locally
(PGlite doesn't bundle it; Supabase does, and `gen_random_uuid()` is core
Postgres 13+ anyway), and `auth.uid()` / storage were stubs — the real
Supabase versions behave the same for these uses, but the first live run
should still be eyeballed in the dashboard.

## Remaining steps (in order)

1. **Run the SQL** — this needs Joshua (or a guided session with him):
   Supabase dashboard → project `ekdgbjnztnfrfjrhljpz` → **SQL Editor** →
   paste `supabase/schema.sql` → Run; then paste `supabase/seed.sql` → Run.
   The publishable key cannot run DDL, and no secret key should be shared
   for this — the SQL editor is the way. Verify with the count query at the
   bottom of `seed.sql` (expect 1 / 101 / 101).
   - Housekeeping while in Settings: if the project's secret key was ever
     pasted anywhere, reset it under **Settings → API Keys** (it is not
     needed by this build at all).
2. **Claim the founder profile** — after Joshua creates his Supabase Auth
   account (sign-up in the new front end, or Authentication → Users in the
   dashboard), run:
   `update public.collectors set auth_user_id = '<his auth.users id>' where handle = 'joshua';`
   Until then his shelf is publicly browsable but only he-after-claiming can
   edit it or see its values.
3. **Build the front end** (next work item): a static site on Vercel talking
   to Supabase with supabase-js — config is just the project URL + the
   publishable key above. Features to port from the artifact's client:
   profiles/join, my shelf (private values), community gallery, public
   profiles, Market tab with order tracking. Also set the site's URL under
   Supabase **Authentication → URL Configuration** so email links land right.
4. **Covers**: 31 of the 101 books have verified cover art on the Muse
   surfaces; those image files are not in GitHub (text-only connection), so
   covers start as colour tiles on the new site until the images are
   uploaded to the `covers` bucket (schema.sql already creates it with
   owner-folder upload policies).
5. **Payments**: deliberately out of scope — the market takes no payment,
   same as the current community site. Per Joshua's standing instruction,
   when the site reaches the point of opening payment accounts for
   member-to-member buying, he gets the account options first, before
   anything is opened.

## Update — cover photo scan in the add/edit form (2026-11-24)

The add/edit comic form (`web/app.js`, Tesseract.js loaded in
`web/index.html`) now scans a chosen cover photo **on-device in the
browser** — no API key, no server, the photo never leaves the member's
phone for scanning (it still uploads to the `covers` bucket on save,
exactly as before). As soon as a photo is picked, OCR runs on the whole
image (downscaled to 1600px wide), with a second pass over the top third
— where slab labels sit — if no grade was found. Heuristics in
`scanFindGrade` / `scanFindIssue` / `scanFindTitle` pull out:

- **Grader + grade**: CGC / CBCS / PGX, with the grade number
  (`9.4`, `9.8`, `10.0`, …) printed closest to the grader's name; sets
  the Grade select (adding the option if the exact combo isn't listed).
- **Issue**: `#361`, `No. 361`, `Issue 361`, or a lone number on the
  title's line / corner box; stored in the site's `#361` format.
  Barcode/cert digit runs can never land in the field.
- **Title**: the line set in the biggest type (OCR word heights), with
  publisher/grader boilerplate, dates, prices and digit runs excluded,
  then title-cased.

Only empty fields are filled — anything the member already typed is
kept — and a summary line ("Scanned: Amazing Spider-Man #361 — CGC 9.4
— check it over, fix anything off, then save.") asks them to confirm.
Nothing auto-saves. Honest limit: slab labels are clean print and read
well; stylised raw-cover lettering can misread, which is why the member
always confirms before saving.

## Update — Market listing details + Trade tab (2026-11-26)

Joshua's ask: "Buy sell and trade is the idea." Listing controls move
into Add a Book / Edit a Book (a **Sell or Trade** section), and a fifth
nav tab, **TRADE**, carries member-to-member trade offers.

- **Schema** (`supabase/add-market-trades.sql`, folded into
  `schema.sql`): `comics` gains `payment_methods` (comma-joined picks:
  Cash, Cash App, Venmo, Zelle, PayPal, Other), `payment_other`, and
  `open_to_trades`, all projected through `gallery_comics` and
  `listings`. New tables **`offers`** (from/to collectors, target comic,
  `cash_cents` the sender adds, message, status, `parent_offer_id` for
  counters) and **`offer_items`** (one row per book per side:
  'offered' = sender's books, 'requested' = receiver's books).
- **Security**: offers/items are visible only to the two parties (RLS).
  Item inserts require the book to belong to the correct side, so
  nobody can put someone else's books into a deal. A
  `guard_offer_update` trigger freezes the deal once sent — only the
  status may move, receiver → accepted/declined/countered, sender →
  withdrawn, and only from pending.
- **Front end**: the form's Sell or Trade section (List-in-Market tick
  synced with the Status select, price, payment-method checkboxes,
  Open-to-trades tick); Market cards and the book detail show payment
  methods, the OPEN TO TRADES badge, and a PROPOSE A TRADE button; the
  Trade tab has the deal builder (target picker, both sides' checkbox
  book lists, cash, message) plus received/sent offer inboxes with
  Accept / Decline / Counter / Withdraw. Accepted offers surface the
  target owner's accepted payment methods so members settle directly.
- **No payments, ever**: payment-method names are display text on a
  listing. No payment account is opened or needed; per Joshua's
  standing rule, that step would stop for his decision first.
- **Graceful before the SQL runs**: the three new comic fields ride the
  form's existing optional-column drop, and the Trade tab shows a
  "being switched on" note while the offers tables don't exist.

## Update — Friends (2026-11-26)

Joshua's ask: "Add the ability for everyone to add others as friends."

- **Schema** (`supabase/add-friends.sql`, folded into `schema.sql`): one
  table, **`friendships`** (requester_id, addressee_id, status
  pending → accepted, unique pair per direction, no self-friending).
  Declining a request, cancelling your own, and removing a friend are
  all the same delete, allowed for either member in the row. A
  `guard_friendship_update` trigger makes accepting the only possible
  update — status only, parties and date frozen.
- **Privacy**: RLS shows a friendship ONLY to its two members. There is
  deliberately no public friend list and no public friend count; the
  site can only ever display your own friendships and the button state
  between you and one other member (your own count shows on your own
  card/profile/shelf). No values or private data involved.
- **Front end**: friend controls on every collector card (Collectors
  tab) and on profile pages — ADD FRIEND / REQUEST SENT + CANCEL /
  RESPOND + ACCEPT + DECLINE / FRIENDS ✓ + REMOVE — and a **Friends**
  panel on My Shelf (incoming requests, sent requests, friends list
  with count and REMOVE), sitting between the payouts and invite
  panels. No new tab.
- **Graceful before the SQL runs**: exactly like the Trade tab before
  its migration — if the friendships table doesn't exist yet, the
  buttons stay hidden and the shelf panel says friends are being
  switched on. Nothing else changes.
- **Verified locally**: PGlite (real Postgres) — schema + migration
  apply and re-run cleanly, **26/26 checks** (request → accept visible
  to both parties, bystander sees 0, no sending as someone else, no
  accepting your own request, no self-friend, duplicates rejected,
  parties can't be rewritten, decline/cancel/remove deletes work for
  both sides, anon locked out). Headless Chrome at 390px with
  simulated data — **18/18 checks**: all four button states on cards,
  profile-page respond state, the full shelf panel, the
  pre-migration degradation, no overflow, no JS errors.
- **Remaining step**: run `supabase/add-friends.sql` in the Supabase
  SQL Editor (handled separately). Until then the live site behaves
  exactly as before.

## Update — Book Search tab (2026-11-24)

A **BOOK SEARCH** nav tab (`viewSearchHtml` / `runBookSearch` in
`web/app.js`) lets any member type a series + issue ("Hulk 185",
"Amazing Spider-Man 361") and get two result groups:

- **In the community** — a live `gallery_comics` query (`ilike` on
  title, exact-issue matches preferred when an issue number was
  typed). Cards reuse the gallery card; each also gets an **ADD YOUR
  OWN COPY** button that opens the add form pre-filled from that row.
- **From the archive** — the Internet Archive advancedsearch API
  (archive.org, keyless, CORS-open — verified live). Shows publisher,
  year, creators and a description snippet, with **ADD TO MY SHELF**
  opening the add form pre-filled: title/issue from the query,
  publisher mapped onto the form's publisher list, and
  year/creators/description packed into the private Notes field (the
  schema has no year/creator columns; schema unchanged).

**Data-source verdict (checked live 2026-11-24):** no keyless source
returns solid issue-level data. The Grand Comics Database has the
deep data, but its API has no search endpoint and sends no CORS
headers, so a static site cannot use it. The Internet Archive works
from the browser but catalogues collected editions and classics far
better than single issues — many famous issues (e.g. Incredible Hulk
#185) are simply not in it, and the UI says so rather than faking
results. **Upgrade path:** Metron (metron.cloud) is a proper
issue-level API with credits, but it requires a free account's
credentials (HTTP 401 without), which a public static page cannot
hold — it would need a small server proxy or per-member keys.

## Update — Stripe Connect card payments (2026-11-26)

Joshua approved real payments: **Stripe Connect, standard accounts,
5% platform commission** (his earlier "stop and bring me the options"
rule was honoured — he picked Stripe and set the commission). This
supersedes the "No payments, ever" note in the Market & Trade section
above. Full runbook: `web/README.md` step 11.

**Architecture** (all money moves inside Stripe; the site holds no
secret key anywhere):

- `supabase/add-stripe-payments.sql` — the database half (also folded
  into `schema.sql`). Collectors gain `stripe_account_id` + three
  synced flag columns on the owner-only base table; the public views
  project ONLY the `payouts_enabled` boolean, never the account id.
  `orders` becomes the payment order book (fee/Stripe-id columns,
  status ladder paid → shipped → received → completed, legacy
  'placed' orders still completable): the old client insert policy is
  dropped — orders are created ONLY by the webhook — and a guard
  trigger gives each party exactly its own status moves. The sold
  trigger now also clears `open_to_trades`/payment text. `offers`
  gains `cash_status` (+ Stripe ids): accepting a cash deal flips it
  to 'pending' inside the guard trigger; the guard's new service-key
  path (auth.uid() IS NULL) may write ONLY the cash fields.
- Four Edge Functions (`supabase/functions/stripe-*/index.ts`),
  single-file, fetch-only, same pattern as `identify-cover`:
  `stripe-config` (is payments on? + the publishable key),
  `stripe-connect` (create standard account + hosted onboarding link;
  status sync), `stripe-checkout` (destination-charge Checkout
  sessions for listing buys and trade cash top-ups, 5%
  application_fee_amount), `stripe-webhook` (signature-verified; the
  ONLY writer of payment state: creates 'paid' orders idempotently by
  checkout session, marks trade cash paid, syncs account flags on
  account.updated; a paid-but-unfulfillable purchase is logged loudly
  for a human refund rather than silently dropped).
- Front end: My Shelf gains a **Selling payouts** panel (set up /
  finish / ready states); the Sell or Trade form section prompts
  sellers without payouts; BUY branches three ways — card checkout
  when payments are on and the seller is ready, a plain explanation
  when the seller isn't, and the original off-site order flow while
  payments are off entirely (so the site works unchanged until the
  keys land); orders show the ladder with per-role buttons and the
  seller sees the 5% fee line; accepted trade offers show the cash
  state and a PAY BY CARD button for the member who owes it; Stripe
  return URLs (`?payment=…`, `?stripe=…`) land on notices + a status
  sync. No sixth tab; five-tab phone fit re-verified.

**Commission**: 5% of the price, `Math.round` to the cent, taken by
Stripe as the application fee on the destination charge; Stripe's own
processing fee comes out of the seller's side. Configurable via the
`PLATFORM_FEE_PERCENT` function secret (default 5).

**Ownership decision**: a paid book follows the site's existing model
— the `mark_comic_sold_on_order` trigger flips it to status 'sold' on
the seller's shelf and closes the listing; the order row (buyer,
seller, price, fee) is the transfer record. No ownership rewrite was
invented.

**Verified locally** (no live keys exist yet): PGlite (real Postgres)
test of the true upgrade path — folded schema reverted to the
pre-stripe state, legacy order + accepted cash offer created under the
old rules, migration applied twice — **34/34 checks**: backfill,
view hygiene (no account id anywhere public, values still hidden),
client order inserts blocked, webhook-style order creation + full
listing close-out, duplicate-session rejection, the whole status
ladder with per-party guard errors, legacy completion, cash
accept → pending → server-only paid, server barred from everything
else. Node unit tests of the real function files — **19/19**:
signature verification (valid / tampered / wrong secret / stale /
rotation), fee math, Stripe form encoding. Headless Chrome at 390px
— **22/22**: tabs, market modals for ready/not-ready sellers, order
buttons + fee line, trade cash button/paid line, all three payout
panel states, no overflow, no JS errors. (The older trade UI suite
shows 31/32: its one failure is a pre-existing assertion flaw —
`innerText` applies the `.label` uppercase transform, so a
mixed-case string can never match; the DOM text itself is verified
correct.)

**Two bugs the tests caught and fixed before shipping**: (1) the
migration's cash backfill originally ran under the OLD offer guard,
which rejects every update to an answered offer — the guard
replacement now deliberately precedes the backfill; (2) nothing else
— the guards' direct `auth.uid()` calls are fine on real Supabase
(the API roles can execute it; the local stub needed the same grant
Supabase ships).

**Remaining steps** (need Joshua's Stripe account / the dashboard —
see README step 11 for the click-by-click version): activate the
platform Stripe account + enable Connect (standard accounts); run
`add-stripe-payments.sql` in the SQL editor; deploy the four
functions (`stripe-webhook` with Verify JWT **off**); set the secrets
`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`;
create the Stripe webhook endpoint for the three events. Until then
the live site behaves exactly as before.

## Update — Signing Radar (2026-11-26)

**Owner's design**: a radar-looking graph with a GPS backdrop for
every member, centered on that member's own location; a search bar
for signature artists (auto-suggesting from the site's artist list);
dots for signings with their miles-away; and alerts when an artist
who signed the member's own books is appearing near them. Scope was
then widened beyond conventions: CGC Signature Series signings,
CBCS signings, comic-shop signings, and artist-announced appearances.

**Data** — new static file `web/signings.js`, NO database step:
`window.MCC_SIGNINGS = { dataUpdated, events: [...] }`, each event
`{ id, name, type, venue, city, state, lat, lng, startDate, endDate,
url, artists, artistsNote, source }` with `type` one of
`convention | mail-in signing | shop signing`. **Honesty rule** (in
the file header): an artist is listed only when a published guest
list/announcement actually found names them; unannounced shows carry
`artists: []` + "Guest list to be announced". 16 events seeded
(2026-11-26 research): 9 conventions (Florida Supercon — Dan Mora +
Ariel Diaz from the official guest list; MegaCon Orlando — Frank
Miller from his official guest page; Tampa Bay Comic Con, ECCC,
WonderCon, C2E2, SDCC, Dragon Con, NYCC — guests TBA), 4 CGC
Signature Series mail-in private signings from cgccomics.com
(Absolute Wonder Woman team — due Jan 15 2027; Bob Budiansky and
Keith Williams — due Feb 26 2027; Lucio Parrillo & Carla Cohen —
due Apr 16 2027), and 3 shop signings (Greg Land in Memphis,
Sanford Greene in Cary NC, Fleecs & Forstner at Third Eye MD).
CBCS was researched: it publishes no public signing calendar, so no
CBCS events are seeded. Mail-ins plot CGC's Lakewood Ranch /
Sarasota HQ coordinates and their dates are the submission
deadlines; the UI labels them "MAIL-IN — distance is to CGC HQ".

**Front end** — sixth nav tab RADAR (nav grid reworked: rows of two
on phones, three from 560px, six from 1024px; labels still measured
into their boxes). The scope is a circle of mile rings (range =
nice-rounded farthest shown event, quarter rings labelled), a
rotating conic sweep, and a faint OpenStreetMap tile backdrop
centered on the member (zoom matched to the range; a street-grid
layer sits underneath so failed tiles still read as a map). Blips
plot by true bearing + haversine distance, pulse, and sync with the
distance-sorted list both ways (selected state shared). Location:
geolocation once per session when allowed → typed city/ZIP via
Nominatim → Miami, FL default; kept in page state like other view
state. Artist search reuses the Signed-by suggestion machinery
(`signerMatches` over artists.js + learned `signed_by` names),
filters radar + list live, and marks the member's own shelf signers
with ★ "SIGNED YOUR BOOKS". **Alerts**: for a signed-in member, an
in-person signing within 50 miles featuring one of their shelf
signers puts a banner at the top of the view ("⚠ [Artist] — who
signed N of your books — is signing ~X miles away at [Event] on
[date]") and turns that blip orange. Mail-ins never alert (their
distance is to CGC HQ, not a trip). Signed-out visitors get the
full radar + list with no personal alerts. No prices or values
anywhere in the feature; Add/Edit forms untouched; nothing
Stripe-related touched.

**Verification** — headless Chrome at 390px against a stubbed
Supabase client (this Chromium build blocks loopback navigations,
so the harness serves the origin from disk via Fetch interception;
the WebGL domain-policy file/switch pair is required to launch it).
Signed-in test member (shelf signed by Dan Mora ×2, Frank Miller
×1): **all checks pass** — 6 tabs fit their boxes; sweep + 4
labelled rings; 16 blips (1 hot, 4 mail-in); alert banner fires for
Dan Mora (Supercon, ~4.3 mi) and not for Frank Miller (MegaCon,
~205 mi); distances sane (Miami Beach < 15 mi, Orlando ≈ 205 mi,
CGC HQ ≈ 179 mi labelled mail-in); list sorted by distance;
suggestions come from artists.js with the ★ marker; picking Dan
Mora filters to 1 blip/1 card, SHOW ALL restores 16; blip↔card
selection syncs; geolocation override centers on "your location";
geocoding "Orlando" re-centers (MegaCon ~<1 mi, Supercon ~204 mi);
no horizontal overflow; no JS exceptions. Signed-out run: radar +
16 events render from the Miami default, no alerts, no shelf
markers, no exceptions.

## Update — Heat Monitor (2026-11-26)

**Owner's design**: a "🔥 HEAT MONITOR — HOTTEST COMICS RIGHT NOW"
carousel on everyone's pages — the Top 10 hottest comics on the open
market, cycling automatically, refreshed on a regular cadence. It
shows PUBLIC market data about comics in general (sold prices and
sales velocity). It never shows any member's private values, paid
prices, or shelf totals — the values-privacy rule is untouched.

**Data** — new static file `web/heat.js`, NO database step:

```js
window.MCC_HEAT = {
  updatedAt: "<ISO 8601 timestamp of this edition>",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    { rank, title, issue, note, priceSignal, trend, coverUrl, link } // exactly 10, ranks 1–10
  ]
};
```

Field rules:
- `rank`: 1–10, unique. Rank 1 renders the "#1 HOTTEST" badge.
- `title`: series title only (e.g. "Absolute Batman"). `issue`:
  issue number plus the variant/edition descriptor and publisher/year
  (e.g. "#25 — Clay Mann & Nick Dragotta Foil, Cover L (DC, 2026)").
- `note`: one line on WHY it is hot, grounded in the research
  (sales counts, % moves, news driving demand) — no hype without a
  sales fact behind it.
- `priceSignal`: a recent SOLD-price signal — a range or typical
  sold price / fair market value — **with the source named in the
  string** (e.g. "High sale $195 raw NM, FMV $164 — CovrPrice").
  Asking prices never count; only completed sales.
- `trend`: exactly one of `up` | `heating` | `cooling`.
- `coverUrl`: a cover image URL or `null`. **Image rules**: only
  stable, long-term cover-archive URLs (League of Comic Geeks S3,
  VerseDB media, Wikimedia, publisher CDNs). **Verify every URL
  returns HTTP 200 with an image content-type (curl -sI) before
  including it.** Never hotlink an expiring or signed URL, never an
  eBay/Whatnot listing photo. The URL must show the exact edition
  the entry names; if no exact verifiable cover exists, use `null`
  — the site renders its placeholder tile. (Edition 1: 8 verified
  covers, 2 nulls — Chainkata #1 Ito Virgin Foil and Challenges of
  Doom: Doctor Strange #1 Momoko Momo-Tone.)
- `link`: a source page for the book's market — its eBay SOLD
  search (`LH_Sold=1&LH_Complete=1`) or the guide page the price
  signal came from. Tapping a cover opens it in a new tab.

**Ranking rules**: rank by REAL SALES HEAT, not hype — copies
actually selling (velocity/volume) and the prices they actually
sold at, blended across every reachable outlet: eBay sold
listings, GoCollect's sales-volume index and biggest movers,
CovrPrice weekly Top 10s, Key Collector, Whatnot heat, and comic
news (adaptation announcements etc.) only where the news is moving
real sales. A book with buzz but no sales does not make the list.

**REFRESH PROCEDURE** (mechanical): 1) Research a fresh Top 10
under the ranking rules above. 2) Rewrite `web/heat.js` — replace
the whole `items` array and set `updatedAt` to the current ISO
timestamp; keep the exact field shape and the `sourceNote`. 3)
Verify every new `coverUrl` per the image rules (or `null`).
4) Push the single file `web/heat.js` to GitHub main (the site
redeploys from the push). No other file changes, no database step.

**Front end** — the same component (`heatCarouselHtml()` /
`wireHeat()` in app.js) renders at the top of the GALLERY view
(under the hero) and on every collector PROFILE page (above their
books grid). It auto-cycles every 4 seconds by toggling DOM classes
in place — never a full render, so it cannot steal the gallery
search box's focus — and pauses on hover/touch. Prev/next arrows
and dots jump manually (delegated `heat-prev` / `heat-next` /
`heat-goto` actions). Each slide: rank flame badge, cover (or
placeholder tile), title + issue, why-hot line, sold-price signal,
trend chip. Degradation: if `heat.js` fails to load or has no
items, the section is omitted entirely; a null or failed cover
quietly leaves the placeholder tile (the img removes itself on
error). index.html loads `heat.js` after `signings.js`.

**Verification** — headless Chrome at 390px against a stubbed
Supabase client (origin served from disk via Fetch interception,
same harness as Friends/Radar): **21/21 checks pass** — section on
the gallery AND on a collector profile; 10 slides + 10 dots;
header, "Updated" label from `updatedAt`, and sourceNote render;
slide 1 active with the "#1 HOTTEST" badge; the 8 verified covers
load and the 2 null-cover entries (ranks 2 and 8) show placeholder
tiles; every slide links out in a new tab and tapping the active
cover opens its source link; the carousel auto-cycles at ~4s;
next/prev arrows and dots jump correctly; a `cooling` trend chip
renders; no horizontal overflow (scrollWidth = 390); no JS errors.
Degradation run with `heat.js` returning 404: no heat section, the
gallery renders normally, no JS errors.

## Update — Hot Up & Coming (2026-11-27)

**What it is:** "🚀 HOT UP & COMING — COMICS TO WATCH" — a second
Top 10 carousel in the same visual style as the Heat Monitor,
rendered DIRECTLY UNDER the Heat Monitor on the GALLERY view and on
every collector PROFILE page. Like the Heat Monitor and the Signing
Radar it is visible to EVERYONE, signed in or not — no sign-in gate
on viewing. It is informational only: no prices, no buying or
selling, no member data, and it is unaffected by the market-closed
switch. Only the owner controls the content (it is a static file in
the repo, like `heat.js`); members cannot change it.

**Data:** `web/upcoming.js` (loaded by `index.html` right after
`heat.js`) sets:

```js
window.MCC_UPCOMING = {
  updatedAt: "<ISO timestamp>",
  sourceNote: "<one line on where the dates/details came from>",
  items: [
    { rank, title, issue, publisher, releaseDate, dateLabel,
      whyHot, coverUrl, link } // x10, ordered by heat (rank)
  ]
};
```

- `releaseDate` is the ISO date (`YYYY-MM-DD`); `dateLabel` is the
  human line shown in the slide's date chip, e.g.
  `"Releases Dec 10, 2026"`. If only a Final Order Cutoff date is
  known, use it for both and label it `"FOC Nov 30, 2026"` — never
  present an FOC date as a release date.
- `whyHot` is ONE line grounded in the source: a first appearance,
  the writer/artist team, an adaptation tie-in, a variant program,
  a sequel to a hot book.
- `link` is the source article/solicitation for that entry; tapping
  a slide (cover included) opens it in a new tab.

**Sourcing rules (same discipline as the Heat Monitor):**

- Every date comes from a REAL source found during the refresh:
  publisher solicitations/announcements (DC, Marvel, Image, Dark
  Horse, BOOM!, IDW), Previews / Diamond / Penguin Random House
  listings, League of Comic Geeks, Key Collector, comic news.
  NEVER invent a date, a first appearance, or a cover.
- `coverUrl` must be the EXACT edition named, from a stable source,
  and must be verified before use: `curl` it and require HTTP 200
  plus an image content-type (visually confirm the book when the
  URL is derived from a pattern, e.g. PRH's UPC-based cover CDN).
  If no cover verifies, use `coverUrl: null` — the slide renders
  the placeholder tile. Hotlink-protected hosts (HTTP 403 to curl)
  do not count as verified.

**Front-end:** `upcomingCarouselHtml()` / `wireUpcoming()` /
`upcStep()` / `showUpcomingSlide()` in `web/app.js`, styled by the
`.upc*` block in `web/styles.css` (pink accent so it reads as its
own panel; the release date sits in a filled blue chip). It mirrors
the Heat Monitor's mechanics exactly — auto-cycle ~4s, pause on
hover/touch, arrows + dots, slide classes updated in place — but
runs on its OWN state (`upcIndex` / `upcTimer` / `upcPaused`), so
the two carousels on one page cycle independently and neither
steals focus. Degradation: missing/empty `upcoming.js` → the
section is omitted entirely; a null or failed cover image →
placeholder tile; the page never breaks.

**Refresh procedure** (the 8-hour refresh job maintains this
alongside `heat.js`): research a fresh Top 10 of upcoming books
most likely to be hot (new #1s, key first appearances, event
launches, notable variants), rewrite the `items` array and
`updatedAt` in `web/upcoming.js` keeping the exact field shape,
verify every cover per the rules above, and push the single file.

**Verification (2026-11-27)** — headless Chrome at 390px against a
stubbed Supabase client (same harness family as Heat/Market):
**60/60 checks pass** across three runs. Signed-in: both carousels
on the gallery with Upcoming directly under Heat (adjacent
sibling), 10 slides + 10 dots, title/"Updated"/sourceNote render,
slide 1 active with the "#1 MOST WANTED" badge, date chip and
why-hot line correct, slide 1 links to its DC source, all 10
verified covers load as real images, both carousels auto-cycle
independently at ~4s, Upcoming arrows/dots work and Heat's arrows
still work alongside, both carousels again on a collector profile,
Market and Trade still show the closed panel, no horizontal
overflow, no JS errors. Signed-out run: both carousels render and
cycle on the gallery with no sign-in. Degradation run with
`upcoming.js` returning 404: no Upcoming section, Heat and the
gallery render normally, no JS errors.

## Update — Market closed switch (2026-11-27)

The owner ordered all buying and selling disabled site-wide until he
says otherwise. It is a single front-end switch — no database change,
no data change, nothing about Stripe (which stays on hold, untouched).

**The switch:** `window.MCC_MARKET_OPEN` in `web/config.js`.

```js
window.MCC_MARKET_OPEN = false; // closed
window.MCC_MARKET_OPEN = true;  // open
```

`web/app.js` reads it once as `MARKET_OPEN` (`!== false`, so the site
only closes when the flag is explicitly false). **To reopen the
Market, flip that one line to `true` and push `web/config.js`** —
every surface below comes back exactly as it was, because nothing
was deleted and no stored data was touched.

**While closed, the flag hides:**

- **Market tab** — listings, prices and the orders sections are
  replaced by one closed panel: "🛑 THE MARKET IS CLOSED — Buying
  and selling are paused for now. Browsing the Gallery still works —
  check back soon." (`marketClosedHtml()` in app.js.)
- **Trade tab** — same closed panel for every visitor; no deal
  builder, no offer cards, no offer actions. Existing offers stay in
  the database, unsurfaced.
- **Book detail modal** — no Asking price, no Payment methods line,
  no Open to trades line, no BUY IT / PROPOSE A TRADE buttons.
- **Cards everywhere** (Gallery, profiles, My Shelf) — no FOR SALE
  price badge, no OPEN TO TRADES badge, no FOR SALE / LISTED price
  line; the Gallery hero loses its "N for sale" stat.
- **Filter chips** — the "For sale" chip is gone from the Gallery
  and from My Shelf (a stale `for_sale` filter value is ignored
  while closed).
- **Add / Edit Book form** — the whole "Sell or trade — the Market"
  section is not rendered, and its form wiring is skipped. A save
  while closed preserves the book's stored `asking_price_cents`,
  `payment_methods`, `payment_other` and `open_to_trades` verbatim
  (read from the existing row), so closing the Market can never
  rewrite a listing's data; new books save as normal owned books.
- **My Shelf payouts panel** — the "SELLING PAYOUTS — STRIPE" panel
  is not rendered while closed (its call site is gated on
  `MARKET_OPEN`; the Stripe code itself stays in place, on hold).
- **Action handlers** — `confirmBuy()` and `proposeTrade()` refuse
  with a "Market is closed" notice even if invoked directly.

**Untouched:** stored `status` / prices on every book, the offers and
orders tables, the My Shelf values panel and private numbers, the
Stripe build itself (payments were never switched on), Friends,
Signing Radar, Heat Monitor, and photo ID.

Verified in headless Chrome at 390px with stubbed data in both
states: closed shows no price anywhere in the DOM on Market, Trade,
Gallery, profile, shelf or detail views and no Sell or Trade section
in the form; open restores today's behavior in full. No horizontal
overflow and no JS errors in either state.

## Update — Grade is a 1.0–10.0 selection in Add/Edit Book (2026-11-27)

Owner's order: the Grade field in the Add a Book / Edit Book form is a
dropdown running the full standard CGC numeric scale. `GRADES` in
web/app.js is now `["", "1.0", "1.5", "1.8", "2.0", "2.5", "3.0", "3.5",
"4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5",
"9.0", "9.2", "9.4", "9.6", "9.8", "9.9", "10.0"]` and the grade is
stored as the plain number ("9.8"). The blank first option is labelled
"Raw / no grade" and saves as an empty grade, exactly as before.
It replaces the old mixed list ("Raw — Near Mint", "CGC 9.8", "CBCS
9.6", …). Nothing already saved changes: the form still appends any
saved grade that isn't on the scale (e.g. a legacy "CGC 9.6") as an
extra selected option, and the photo-ID path still adds an off-scale
grade as an option rather than dropping it — so editing an older book
never loses or silently rewrites its grade; it only changes if the
member picks a new one. One companion line: `isGraded()` now also
recognises a plain numeric grade, so books graded with the new scale
still count under the Graded filters (older "CGC x" values still
match as before). Verified in headless Chrome at 390px with stubbed
data (18/18): option list exact and in order, 9.8 saves as "9.8",
a 9.4 book opens with 9.4 selected, a legacy "CGC 9.6" book opens
with its grade preserved as an extra option, search prefill 9.6 and
photo-ID grades land selected, no overflow, no JS errors, and the
Market-closed form (no Sell or Trade section) is unchanged.

## Update — Graded tick + grade number input in Add/Edit Book (2026-11-27)

Owner's follow-up order, superseding the dropdown above: grade entry
is now two-part. A **Graded** checkbox (same `.check` styling as
Signed / Has a remark, sitting right where the Grade field was) plus
a **grade number input** (`type="number"`, min 1, max 10, step 0.1,
placeholder "9.8") with a datalist (`GRADE_STEPS` in web/app.js) of
the standard CGC steps 1.0, 1.5, 1.8, …, 9.9, 10.0 — type the number
or pick a suggested one. There is no database change: graded is
derived from the grade itself, ticked ⇔ a grade is set.

Behaviour: the number box is hidden and disabled until Graded is
ticked (ticking it also focuses the box); unticked saves an empty
grade (raw), exactly as before. Ticked demands a number from 1.0 to
10.0 — an empty or out-of-range value stops the save with the notice
"Enter a grade from 1.0 to 10.0, or untick Graded" and nothing is
written. The stored value is the plain number normalised to one
decimal ("9.8", "10.0"). The form carries `novalidate` so this check
— not the browser's native bubble — is what guards the range (the
title and asking-price checks already worked the same thrown-error
way). A helper `gradeNumberOf()` pulls the number out of any stored
grade: an edit of a plain "9.4" book or a legacy "CGC 9.6" / "CBCS
9.8" book opens with Graded ticked and just the number showing, and
saving stores the plain number; a value with no number ("Raw —
Fine") opens unticked. Every prefill path goes through the same
helper — search picks via the form's prefill, and photo ID / slab
identification (`applyAiIdentification`) ticks Graded, shows the
box, and puts the stripped number in — so no identified grade is
ever dropped. `isGraded()` and the Graded filters are unchanged and
keep working off the stored grade. Market stays closed (no Sell or
Trade section rendered); values/privacy and Stripe untouched.
Verified in headless Chrome at 390px with stubbed data (41/41):
unticked saves an empty grade, ticking shows/enables/focuses the
box, 9.8 and 10.0 save as "9.8"/"10.0", empty / 11 / 0.5 are blocked
with the notice and no write, edit states for plain, legacy and raw
books all correct, unticking a graded book saves it raw, search
prefill and photo-ID "CGC 9.8" both land ticked with the bare
number, datalist exact, no overflow, no JS errors.

## Update — Admin dashboard, founder only (2026-11-27)

Joshua's pick from the common-features list: an Admin dashboard — one
private page where only he sees member counts, new joins, reported
posts, and can feature a book or a member on the front page. His rule
behind it: everyone can see the site, only he controls everything.

- **Schema** (`supabase/add-admin.sql`, folded into `schema.sql`):
  `comics.is_featured` + `collectors.is_featured` (the founder's
  front-page picks, projected through `gallery_comics`, `listings`,
  and `public_profiles`), a helper `public.is_founder_collector()`,
  and one new table, **`reports`** (reporter, target book/member,
  reason, status open → resolved/dismissed, resolved_at). Featuring
  is enforced twice: "founder features" UPDATE policies are the only
  path to another member's row (collectors also gets a founder-only
  SELECT policy — an UPDATE can only reach rows the caller can see),
  and `guard_comic_featured` / `guard_collector_featured` triggers
  reject any is_featured change from a non-founder on ANY row and
  freeze every other column when the founder touches someone else's
  row — his reach into a member's data is exactly one boolean wide.
  Reports: any signed-in member inserts as themselves; SELECT and
  UPDATE are founder-only; there is no DELETE grant or policy at all,
  and `guard_report_update` freezes everything except status /
  resolved_at. The dashboard shows counts and activity only — no
  member's private values are involved anywhere.
- **Front end**: a seventh nav tab, **ADMIN**, that app.js adds to
  the nav only when the signed-in profile `is_founder` (removed for
  everyone else; wide screens give his nav a 7-column row). The view:
  OVERVIEW counts (members, books, signed, cover art, joins and books
  added in the last 7 days), REPORTS with MARK RESOLVED / DISMISS,
  FEATURED lists with UNFEATURE, FEATURE A BOOK (search across every
  shelf) and FEATURE A MEMBER pickers, NEW JOINS (latest 10), LATEST
  BOOKS (latest 10 community-wide). `render()` bounces a non-founder
  who somehow lands on the admin view back to the gallery. On the
  Gallery, a **⭐ FEATURED BY THE FOUNDER** strip sits under the hero
  (above the carousels) rendering featured books and members with the
  normal gallery / collector cards; it renders nothing when nothing
  is featured. Report entry points: a REPORT THIS BOOK button in the
  book detail and REPORT THIS MEMBER on profile pages — signed-in
  members only, never on your own book/profile — opening a short
  reason prompt that files into `reports` and confirms "Reported —
  the founder will see it."
- **Graceful before the SQL runs**: if the reports table / featured
  columns don't exist yet, Report buttons stay hidden, the reports
  section reads as switching on, and featuring answers with a notice
  — the rest of the site is untouched. Market stays closed; Stripe
  untouched.
- **Verified locally**: PGlite (real Postgres) — schema + migration
  apply cleanly and idempotently, **31/31 checks** (founder features
  another member's book and the member; non-founder cannot move
  is_featured anywhere, including their own book; founder cannot edit
  another member's fields through the featured path; member files a
  report, cannot read or answer any; founder reads, resolves, cannot
  rewrite or delete; anon locked out of reports but sees the flags in
  the public views). Headless Chrome at 390px with stubbed data —
  **29/29 checks** across founder / member / signed-out sessions:
  tab present only for the founder, all sections render, featuring a
  book puts it in the Gallery strip, resolving empties the reports
  list, a member's report files with the right reporter/target, a
  direct admin-view attempt by member or visitor lands on the
  gallery, no overflow, no JS errors.
- **Remaining step**: run `supabase/add-admin.sql` in the Supabase
  SQL Editor (handled separately). Until then the live site behaves
  exactly as before.

## Update — Direct Messages (2026-11-27)

Joshua's next pick from the common-features list: direct messages —
member-to-member private chat for everyone, so deals can be talked
out before offers get sent. (The Market stays closed; messaging works
regardless and touches no listing/price logic.)

- **Schema** (`supabase/add-messages.sql`, folded into `schema.sql`):
  one new table, **`messages`** (sender_id, recipient_id, body,
  created_at, read_at — NULL = unread; sender ≠ recipient check;
  indexes for the recipient inbox, the sender history, and thread
  lookup). Privacy is enforced in the database: the SELECT policy
  shows a row only to its two members — **the founder gets no special
  read access to other people's messages**, and there is no public
  path at all. INSERT is only as yourself and a new message must
  start unread (no spoofed senders, no pre-marked reads). UPDATE is
  open only to the member the message was sent TO, and
  `guard_message_update` freezes everything except `read_at` — body,
  sender, recipient, and send date can never be rewritten. There is
  no DELETE policy and no delete grant: messages persist. The
  migration is written against the LIVE schema: it touches no
  existing view and no `stripe_*` column (the Stripe migration has
  never run live — its columns exist only in this repo's schema.sql).
- **Front end**: a **MESSAGES** tab in the nav, present in the HTML
  but `hidden` until a member is signed in (visitors see no tab, and
  `render()` bounces a signed-out messages view back to the gallery).
  An unread-count badge rides on the tab. The wide-screen nav row
  widens for it (`has-messages`: 7 columns; the founder's nav with
  ADMIN too: 8). The view is an **inbox** — one row per conversation
  (avatar, name/@handle, last-message preview, time, unread pill),
  newest first — plus a **NEW MESSAGE** picker listing every other
  member, and a **thread view**: bubbles oldest → newest (mine in
  pink on the right, theirs on the left, with time and a "Read" mark
  on mine once seen), a send box, and a note that only the two
  members can read the chat. Opening a thread marks its incoming
  messages read (one UPDATE … `read_at is null`, optimistically
  applied so the badge clears at once). A **✉ MESSAGE** button on
  every collector card and profile page (never your own, never for
  visitors) jumps straight into that thread. While the Messages view
  is open a 15-second timer quietly reloads my rows — following the
  site's timer care: the interval is cleared and re-armed on every
  render so it never stacks, it skips hidden tabs, it re-renders only
  when something actually changed, and never over a draft being
  typed (the draft lives in state on every keystroke; the header
  badge still updates). Sending re-renders, scrolls to the newest
  message, and refocuses the box.
- **Graceful before the SQL runs**: if the messages table doesn't
  exist yet, the tab shows "Messages are being switched on" and the
  MESSAGE buttons stay hidden — the rest of the site is untouched.
  Market stays closed; Stripe untouched; no values anywhere.
- **Verified locally**: PGlite (real Postgres) — schema + migration
  apply cleanly and idempotently, **24/24 checks** (both parties read
  a conversation; a third member reads none of it; the FOUNDER cannot
  read a conversation he isn't in; spoofed sender and pre-marked-read
  inserts rejected; self-messages rejected; the sender cannot mark
  their own message read; only the recipient can, and only `read_at`
  moves — body/sender edits die on the guard trigger; no deletes; anon
  locked out entirely). Headless Chrome with stubbed Supabase —
  **75/75 checks** across member sessions at **360px, 390px and
  412px**, a founder session, and a signed-out session: tab visible
  only signed-in with the correct unread badge, inbox lists the
  conversation with preview + unread pill, opening a thread clears
  the badge via the mark-read PATCH, sending POSTs as the right
  sender and renders the bubble, the picker and the collector-card
  and profile MESSAGE buttons all land in the right thread, no
  MESSAGE button on your own card or anywhere signed-out, the
  founder's inbox shows only his own conversations, and at every
  width: nav labels fit their boxes, no horizontal overflow, no
  overlapping elements, no JS errors.
- **Remaining step**: run `supabase/add-messages.sql` in the Supabase
  SQL Editor (handled separately). Until then the live site behaves
  exactly as before.

## Update — Comments & Likes on books (2026-11-27)

Every book can now be liked, and every book's page carries a comment
thread — the community layer the comparison pass recommended third.

- **Database** (`supabase/add-comments.sql`, also folded into
  schema.sql): `public.book_likes` (comic_id + collector_id, the
  pair as primary key — a duplicate like is impossible; unliking
  deletes your own row) and `public.book_comments` (id, comic_id,
  author_id, body, created_at; blank bodies rejected by a check).
  Both are **public reads** (`to anon, authenticated`): like counts
  and threads are part of the book's public page and expose nothing
  private — no values are involved anywhere. Writes are narrowed
  hard: likes INSERT/DELETE only as yourself; comments INSERT only
  as yourself; comment DELETE by the author **or the founder**
  (`public.is_founder_collector()` — moderation). There is no
  UPDATE policy and no update grant on comments: a posted comment
  can never be edited, by anyone. The migration is written against
  the LIVE schema: it touches no existing view and no `stripe_*`
  column.
- **Front end**: a compact ♥ pill (heart + live count, filled pink
  when yours) in every book card — Gallery, profiles, the featured
  strip, My Shelf, and Market listings — and in the book page's meta
  column, where the card behind and the page always agree (toggling
  in the modal re-renders both). Signed-in members like/unlike;
  signed-out visitors see the count and tapping opens the join flow;
  a signed-in member without a profile gets the profile form. The
  book page gains a **COMMENTS (n)** section under the detail grid:
  rows of avatar + name/@handle + time + text, **oldest first**
  (chat order, matching Messages), a post box for members, a
  sign-in note instead for visitors. Delete rides on your own
  comments and on every comment for the founder, behind the site's
  usual confirm modal, and returns you to the book page. Likes load
  with the public data (one `book_likes` read); a book's thread
  loads when its page opens and re-renders the modal only if that
  book is still open.
- **Graceful before the SQL runs**: if either table is missing, the
  like buttons stay off the cards and the book page shows no like
  row or comments section — the rest of the site is untouched.
  Market stays closed; Stripe untouched; no values anywhere.
- **Verified locally**: PGlite (real Postgres) — schema + migration
  apply cleanly and idempotently, **25/25 checks** (like/unlike only
  as self; duplicate like dies on the PK; comment only as self;
  blank comment rejected; author deletes own; another member cannot
  delete; founder deletes any; NOBODY can edit a comment, founder
  included; anon reads both tables but writes neither; deleting a
  book cascades its likes and comments). Headless Chrome with
  stubbed Supabase — **94/94 checks** across member sessions at
  **360px, 390px and 412px**, a founder session, and signed-out
  sessions at 390px and 360px: card count starts at the stubbed 2,
  like → 3 filled, unlike → 2; detail-page like keeps the card
  behind in agreement; the thread renders, a posted comment appears
  with the header count growing, own-comment delete works through
  the confirm, the founder sees DELETE on every comment and removes
  another member's, signed-out visitors read the thread with the
  sign-in note and get the join flow from the like button (nothing
  written); plus **12/12** on a degraded run with both tables
  missing (no buttons, no section, no errors). At every width: no
  horizontal overflow, the modal fits inside the viewport, no JS
  errors.
- **Remaining step**: run `supabase/add-comments.sql` in the Supabase
  SQL Editor (handled separately). Until then the live site behaves
  exactly as before.

## Update — Follow a Collector (2026-11-27)

The light counterpart to Friends, and the fourth pick from the
comparison list: following a collector is one tap — no request, no
accept step, nothing pending — and it is a fully separate system
that shares no state with friendship.

- **Database** (`supabase/add-follows.sql`, also folded into
  schema.sql): `public.follows` (follower_id + followee_id, the
  pair as primary key — a duplicate follow is impossible; unfollowing
  deletes your own row; a check rejects following yourself; indexes
  on both ids). Follows are **public reads** (`to anon,
  authenticated`): follower and following counts are part of a
  collector's public card and profile, and a follow exposes nothing
  else — two member ids and a date. No values are involved anywhere.
  Writes are narrowed hard: INSERT and DELETE only as yourself in
  the follower role (`follower_id = current_collector_id()`), and
  there is no UPDATE policy or grant — a follow row is created or
  deleted, never changed. The migration is written against the LIVE
  schema: it touches no existing view and no `stripe_*` column.
- **Front end**: a **＋ FOLLOW / FOLLOWING ✓ + UNFOLLOW** toggle on
  every collector card, profile page and featured-strip member card
  (never on your own), with the public follower count in the card
  meta line and follower/following chips on the profile. Signed-in
  members toggle in place; signed-out visitors see the counts and
  the button, and tapping opens the join flow (a signed-in member
  without a profile gets the profile form) — nothing is written.
  My Shelf gains a **FOLLOWING** panel in the Friends panel's style:
  who you follow (avatar, name, @handle, UNFOLLOW), your follower
  count, and honest empty states; underneath it, a **NEW FROM
  PEOPLE YOU FOLLOW** section renders the latest books added by
  collectors you follow (newest first, capped at 12) as the site's
  standard book cards — your own books and unfollowed members' books
  never appear in it. Follows load with the public data (one
  `follows` read), and toggling updates the local rows so counts and
  buttons agree everywhere without a reload.
- **Graceful before the SQL runs**: if the table is missing, the
  follow buttons and counts stay off the cards and profiles and the
  shelf panel shows a short "being switched on" note — the rest of
  the site is untouched. Market stays closed; Stripe untouched; no
  values anywhere.
- **Verified locally**: PGlite (real Postgres) — schema + migration
  apply cleanly and idempotently, **20/20 checks** (follow/unfollow
  only as self; self-follow rejected by the check; duplicate follow
  dies on the PK; followee cannot delete a follow of themselves;
  nobody can update a follow; anon reads counts but writes nothing;
  deleting a collector cascades their follows). Headless Chrome with
  stubbed Supabase — **88/88 checks** across member sessions at
  **360px, 390px and 412px**, signed-out sessions at 390px and
  360px, and a degraded run with the table missing: card counts
  start at the stubbed values, follow flips the card and profile to
  FOLLOWING ✓ with the count updated, the shelf panel lists
  followees with unfollow, the feed shows a followed member's latest
  book and neither an unfollowed member's nor your own, unfollowing
  from the shelf returns the empty state and removes the feed,
  following from a profile feeds the shelf, signed-out visitors see
  counts and get the join flow from the button (nothing written),
  and with the table missing there are no buttons, no counts, just
  the switching-on note. At every width: no horizontal overflow, no
  overlapping elements, no JS errors.
- **Remaining step**: run `supabase/add-follows.sql` in the Supabase
  SQL Editor (handled separately). Until then the live site behaves
  exactly as before.

## Update — Profile picture upload (2026-11-27)

The last pick from the comparison list: a member's own photo in
place of the coloured initial, everywhere they appear.

- **Database** (`supabase/add-avatar.sql`, also folded into
  schema.sql): `collectors.avatar_url` (text, nullable) projected
  through `public_profiles` — recreated from its **current live
  definition** (…, referred_by, is_featured) with `avatar_url`
  appended and **no `stripe_*` reference anywhere** (the Stripe
  migration has never run live). The founder-feature guard
  (`guard_collector_featured`) is recreated with `avatar_url` in its
  frozen-column list, so a founder featuring another member still
  cannot touch their photo; a member editing their OWN profile is
  unaffected by the guard and sets/clears their own `avatar_url`
  through the normal owner policy.
- **Storage**: a dedicated public-read **`avatars` bucket**,
  mirroring the `covers` pattern exactly — uploads live under
  `avatars/<collector_id>/<file>` and the four storage policies
  (public read; insert/update/delete only inside your own folder,
  keyed on `(storage.foldername(name))[1] =
  public.current_collector_id()::text`) ship in the same migration.
- **Front end**: Edit Profile gains a **PROFILE PHOTO** section —
  current photo/initial preview, **📷 Take a photo** and **Pick a
  photo** buttons using the same capture/accept pattern as book
  covers. The picked file is converted through the cover
  identifier's canvas helper (HEIC and other phone formats become a
  plain JPEG, big camera shots shrink), uploads at once to the
  member's own avatars folder, and the public URL lands on
  `collectors.avatar_url`. `avatarHtml()` — the one renderer behind
  collector cards, profile pages, the header chip, friend lists,
  message inbox/threads, comment authors, admin rows and the
  featured strip — shows the photo (round, `object-fit: cover`,
  same sizes as the initial; a failed load removes the img and the
  initial underneath shows again). **REMOVE PHOTO** clears
  `avatar_url` back to null and the initial returns everywhere.
  Join-flow profile creation is unchanged (the photo is an
  Edit Profile surface; a brand-new profile has no collector id to
  key a storage folder on yet).
- **Graceful before the SQL runs**: if the collectors row has no
  `avatar_url` key, the photo section stays out of Edit Profile and
  every avatar stays the coloured initial — the rest of the site is
  untouched. Market stays closed; Stripe untouched; no values
  anywhere.
- **Verified locally**: PGlite (real Postgres) — schema +
  migration apply cleanly and idempotently (the migration was
  tested against the simulated LIVE shape: live `public_profiles`,
  no `avatar_url`, no stripe columns), **24/24 checks** (member
  sets/clears their own `avatar_url`; `public_profiles` exposes it;
  founder can still feature but cannot change another member's
  `avatar_url` or any other field; member cannot move their own
  featured flag; the `avatars` bucket is public with all four
  policies; uploads/deletes land only inside the owner's folder —
  founder included in the lock-out; anon reads photos but writes
  nothing). Headless Chrome with stubbed Supabase + stubbed storage
  — **78/78 checks** across member sessions at **360px, 390px and
  412px**, signed-out sessions at 390px and 360px, and a degraded
  run with the column missing: the pick-photo flow uploads to
  `avatars/<collector id>/…`, PATCHes `avatar_url`, and the photo
  renders in the form preview, the header chip, the collector card
  and the profile page; REMOVE PHOTO nulls it and the initial
  returns everywhere while another member's photo is untouched;
  signed-out visitors see photos and initials correctly; degraded
  shows no section and initials throughout. At every width: no
  horizontal overflow, the modal fits inside the viewport, no JS
  errors.
- **Remaining step**: run `supabase/add-avatar.sql` in the Supabase
  SQL Editor (handled separately). Until then the live site behaves
  exactly as before.

## Update — Message bubble styles (2026-11-27)

Joshua's ask, after test-messaging Alfred on the site: his sent
bubbles came out pink, Alfred's replies looked like plain boxes.
Now every member picks the colour and lettering of their OWN chat
bubbles, and bubbles wear site colours by default — yours Neon
Pink, the other member's Electric Blue.

- **Database** (`supabase/add-message-style.sql`, also folded into
  schema.sql): `collectors` gains `msg_color` (a hex string like
  '#FF2E88') and `msg_font` (a front-end font key), both nullable —
  NULL is the site defaults. Both are **public by design**: a
  member's bubble style shows to everyone they message, so both ride
  `public_profiles` (recreated from the current live definition with
  the two fields appended), exactly like `avatar_url`. The
  founder-feature guard is recreated with both fields in its
  frozen-column list, so featuring still can't rewrite a member's
  style. The messages table, its RLS and all message privacy are
  untouched; no new policy is needed — Edit Profile already PATCHes
  the member's own collectors row, and the style fields ride that
  same update. Written against the LIVE schema: no `stripe_*`
  column is referenced anywhere.
- **Front end**: Edit Profile gains a **MESSAGE STYLE** section
  (existing profiles only, like the photo section). Bubble colour:
  eight site-style swatches — Neon Pink #FF2E88, Electric Blue
  #2EA6FF, Red #FF3B30, Purple #9B5CFF, Cyan #22D3EE, Green #34D399,
  Orange #FF8A3D, Yellow #FFD23D — plus an any-colour
  `<input type="color">`. Lettering: seven tappable chips, each
  labelled in its own lettering — `site` (default), `comic`
  (Archivo Black), `marker` ('Permanent Marker'), `hand` ('Caveat'),
  `type` ('Courier New'), `serif` (Georgia), `heavy` (Arial Black
  stack). 'Permanent Marker' and 'Caveat' join the site's Google
  Fonts import in styles.css (display=swap; every stack falls back
  gracefully). A live preview bubble updates as you pick, a RESET
  TO SITE DEFAULTS button clears both picks, and everything saves
  with the profile form's normal save (empty picks save as NULL).
  In a thread, **each bubble wears its sender's style**: a dark tint
  of their colour over the site's bubble background (16% alpha), a
  2px solid border in the colour, a soft glow (35% alpha), and their
  lettering on the body text — text always stays the site's normal
  light text on a dark fill, so any colour, preset or custom, light
  or dark, stays readable. Timestamps keep the plain muted style;
  left/right alignment is unchanged.
- **Graceful before the SQL runs**: if the collectors row has no
  `msg_color`/`msg_font` keys, the section stays out of Edit
  Profile and every bubble wears the defaults — the rest of the
  site is untouched. Market stays closed; Stripe untouched; no
  values anywhere.
- **Verified locally**: PGlite (real Postgres) against the
  simulated LIVE shape (live `public_profiles` ending in
  `avatar_url`, the live founder guard, NO stripe columns) —
  migration applies cleanly and idempotently, **15/15 checks**
  (columns exist with NULL defaults, the view returns both fields,
  a member sets and clears their own style, a member cannot touch
  another's row, the founder can still feature but cannot rewrite a
  member's `msg_color`, anon reads the view but not the base
  table). Headless Chrome with stubbed Supabase — **59/59 checks**:
  defaults at 360px, 390px and 412px (mine pink / theirs blue,
  computed border colours exact, site lettering, a 110-character
  unbroken word stays inside the viewport); the full Edit Profile
  flow (section renders with 8 swatches, 7 lettering chips, custom
  colour input, preview and reset; swatch and custom picks update
  the hidden fields and preview live; the marker chip puts the
  Permanent Marker stack on the preview; saving persists
  `msg_color`/`msg_font` to the profile row and the member's
  bubbles pick the saved style up); a custom-styles run (my green +
  marker vs their purple + typewriter, from their public profiles);
  and a pre-migration run (no section, default bubbles). At every
  width: no horizontal overflow, no JS errors.
- **Remaining step**: run `supabase/add-message-style.sql` in the
  Supabase SQL Editor (handled separately). Until then the live
  site behaves exactly as before.

## Update — Famous-titles backdrop (2026-11-27)

Joshua's aesthetic ask: famous Marvel/DC comic titles worked into
the site's backdrop. A second fixed backdrop layer now sits WITH
the logo artwork, never instead of it.

- **What it is**: 24 iconic title NAMES — Avengers, Spider-Man,
  X-Men, Iron Man, Captain America, Thor, Hulk, Black Panther,
  Doctor Strange, Daredevil, Fantastic Four, Wolverine, Deadpool,
  Guardians of the Galaxy, Justice League, Batman, Superman,
  Wonder Woman, The Flash, Aquaman, Green Lantern, Teen Titans,
  Suicide Squad, Shazam — rendered as pure text in the masthead's
  Archivo Black lettering with its dark outline, scattered across
  the whole viewport. **Text only, deliberately**: no official
  logos, symbols, emblems or images — the names in comic lettering,
  same treatment as the masthead itself. No new image files, no
  hotlinks, no database step.
- **Layering**: `#titles-backdrop` in index.html sits directly
  after `#site-backdrop`; both are `position: fixed; z-index: 0`,
  so document order paints the titles ABOVE the faded artwork and
  BELOW the z-index 1 content (header z-30, modals z-50 untouched).
  The layer is `overflow: hidden; pointer-events: none` at
  **opacity 0.07** — it whispers; cards, text and forms read
  exactly as before.
- **Composition**: deterministic, in `web/titles.js` (the logo.js
  pattern — a data file index.html loads; it renders its own
  spans). Each title carries a centre point (% of viewport), a
  size class (s/m/l/xl, viewport-scaled via clamp() between phone
  and desktop, rem caps 2.1–6rem), a rotation in −6°..+6°, and a
  tone — neon pink / electric blue / soft white, balanced 8/8/8.
  Long titles bleed off the edges and are clipped by the layer,
  which is part of the collage look. Static — no animation.
- **Verified**: headless Chrome, signed-out AND signed-in
  (founder) at 360/390/412/430px with stubbed Supabase —
  **156/156 checks**: layer present with all 24 titles as text,
  computed opacity 0.07, tones 8/8/8, Archivo Black stack, sizes
  in band, zero images/SVGs in the layer, elementFromPoint over a
  nav tab hits the tab (never a title), real clicks switch views
  and open a book detail over the layer, gallery/masthead render
  unchanged, no horizontal overflow, no JS errors. Desktop and
  phone screenshots eyeballed: titles read as a faint collage
  behind the hero and panels; nothing competes with content.
  (Harness: `hidden_files/titles-test/` in the website goal
  workspace.)
- **REMOVED (2026-11-27, later the same day)**: at Joshua's
  request the titles backdrop came back out — `web/titles.js`
  deleted, the `#titles-backdrop` div and its script tag removed
  from index.html, and the `.titles-backdrop` / `.tb-*` rules
  removed from styles.css. The backdrop is the logo artwork only
  again (`#site-backdrop` from logo.js), exactly as it was before
  this update.

## Update — Milestone badges (2026-11-27)

Earned-only milestone badges on collector cards and profile pages,
computed in the front end from a member's PUBLIC counts — the same
gallery-derived counts those surfaces already show (books, signed
via `is_signed`, graded via `isGraded()` on the stored grade). Pure
front-end: NO database change, no migration, no values or prices
anywhere. Market stays closed; Stripe untouched.

- **Thresholds** (`MILESTONE_THRESHOLDS` in `web/app.js`): books
  1/10/25/50/100 → "First Book", "10 Books", "25 Books", "50 Books",
  "100 Books"; signed 1/10/25/50 → "First Signed", "10 Signed",
  "25 Signed", "50 Signed"; graded 1/5/10 → "First Graded",
  "5 Graded", "10 Graded". ALL earned thresholds show (not just the
  highest per category) — worst case today is 11 chips.
- **Where they render**: `milestoneBadgesHtml(counts)` (fed by
  `publicCountsForBooks()` / the collectors view's counts map) on
  (1) Collectors-view collector cards, (2) featured-strip member
  cards on the Gallery, and (3) profile pages, directly under the
  existing stat chips. A member with zero books earns nothing and
  renders no badge row at all — no empty section.
- **Style** (`.milestone-badges` / `.milestone-badge` in
  `web/styles.css`): compact pill chips, dark fill (#0d0b24) with a
  neon border/text accent per category (books pink, signed electric
  blue, graded gold); the row is flex-wrap so chips wrap cleanly at
  phone widths.
- **Verified**: headless Chrome at 360/390/412/430px with stubbed
  Supabase data mirroring live shapes — **32/32 checks**: a member
  with 66 books / 35 signed / 2 graded shows exactly First Book,
  10/25/50 Books, First Signed, 10/25 Signed, First Graded on the
  featured-strip card, the Collectors card, and the profile page
  (badges directly after the stat chips); a 0-book member shows no
  badges and no badge row; a 120-book member shows all 12 badges
  including "100 Books", "50 Signed" and "10 Graded"; no horizontal
  overflow at any width; zero JS errors.

## Update — Wall of Grails (2026-11-27)

Every member names ONE book their grail; the Gallery carries a
**🏆 WALL OF GRAILS** panel showing every member's grail together.

- **Schema** (`supabase/add-grail.sql`, folded into `schema.sql`):
  `comics.is_grail boolean not null default false`, plus a partial
  unique index `comics_one_grail_per_collector` on
  `comics(collector_id) WHERE is_grail` — the database itself
  guarantees at most one grail per member. `is_grail` is projected
  (appended last) through `gallery_comics` and `listings`, recreated
  in the migration from their CURRENT live definitions (the
  add-admin.sql versions — no `stripe_*` column and no
  `payouts_enabled` field is referenced anywhere; the Stripe
  migration has never run live). RLS is unchanged: the owner update
  policy on comics already covers the flag. `guard_comic_featured`
  is recreated with `is_grail` in its frozen-column list, so the
  founder featuring another member's book still cannot move that
  member's grail. No values or prices are involved anywhere.
- **Front end**: on your own book's detail page, a **🏆 Make this
  my Grail** button (or **🏆 This is my Grail — Remove** when it
  already is). Setting a new grail REPLACES the old one in the only
  order the unique index allows: the previous grail's `is_grail` is
  cleared first, then the new book's is set; failures surface via
  the normal notice. A gold **🏆 GRAIL** badge rides the book's
  cover everywhere standard cards render (it lives in
  `badgesHtml`, so Gallery, profiles, My Shelf, Market and search
  cards all get it). The **WALL OF GRAILS** panel sits on the
  Gallery under the Featured strip, reusing `galleryCardHtml` (owner
  name on every card, no prices), ordered founder first, then
  newest; it renders nothing when no member has set a grail.
- **Graceful before the SQL runs**: rows simply have no `is_grail`
  field (the avatar/message-style pattern — `grailsReady` is derived
  from the returned rows) — no badge, no button, no Wall panel, and
  the book detail renders exactly as before.
- **Verified locally**: PGlite (real Postgres) against a simulated
  LIVE schema (live view definitions, no stripe columns) — the
  migration applies cleanly twice (idempotent); the partial unique
  index rejects a second grail for the same collector while
  allowing different collectors one each; clear-then-set
  replacement works; both views return `is_grail`. Headless Chrome
  at 360/390/412/430px with stubbed data mirroring live shapes —
  owner sets a grail from book detail with the previous grail's
  clear PATCHed before the new set PATCH, the badge renders on
  cards, the Wall lists grails with owner names founder-first, the
  panel is hidden when no grails exist, and pre-migration rows (no
  `is_grail` field) render with zero JS errors and no overflow.
  (Counts for both suites are in the feature report.)
- **Remaining step**: run `supabase/add-grail.sql` in the Supabase
  SQL Editor (handled separately). Verify with
  `select count(*) from public.comics where is_grail;`. Until then
  the live site behaves exactly as before. Market stays closed;
  Stripe untouched.

## Update — Grail of the Week (2026-11-27)

One member's grail in a gold-framed spotlight on the Gallery,
rotating weekly — the front-page companion to the Wall of Grails.

- **Front end only** (`grailOfWeekHtml()` in `web/app.js`): sits on
  the Gallery between FEATURED BY THE FOUNDER and the WALL OF
  GRAILS, clearly labelled "🏆 GRAIL OF THE WEEK" and framed in gold
  (`.grail-week` in `web/styles.css`) so it never reads as the
  founder's picks. The spotlight card is the standard
  `galleryCardHtml` — owner name on the card, no prices or values.
- **Rotation**: a pure function of the calendar week and the grail
  set — no database field, no founder action, nothing scheduled.
  Grails are sorted into a fixed order (collector id, then oldest
  first) and an ISO-8601 week stamp (`isoWeekStamp()`: ISO year ×
  100 + week) modulo the grail count picks the slot, so the same
  book holds the spotlight all week and another takes over when the
  week turns. Adding/removing a grail reshuffles future picks, never
  the current week's mid-week.
- **Hidden states**: renders nothing when no member has set a grail,
  and nothing before `add-grail.sql` (rows have no `is_grail` key) —
  the same graceful pattern as the Wall.
- **Verified**: headless Chrome at 360/390/412/430px with stubbed
  Supabase data mirroring live shapes — **46/46 checks**: with three
  grails the spotlight card is exactly the ISO-week pick (cross-checked
  against an independent week-stamp implementation) at every width,
  the sub-line names the owner, the gold frame is computed, the Wall
  still renders below; hidden with zero grails and with
  pre-migration rows; a single grail is always the pick; no
  horizontal overflow; zero JS errors. Market stays closed; Stripe
  untouched; no database step.

## Update — Newest collectors welcome strip (2026-11-27)

- **Front end only** (`newestCollectorsHtml()` in `web/app.js`): a
  "👋 NEWEST COLLECTORS" strip on the Gallery under the Wall of
  Grails. The three most recent joiners from `public_profiles`
  (sorted by `created_at`, newest first — profiles load oldest-first,
  so the sort matters), each a pill chip (`.newest-chip`) with the
  member's avatar (photo or initial), name (+ FOUNDER tag), handle
  and join month, tapping through to their shelf via the existing
  `goto-profile` action. Public profile data only.
- **Hidden states**: renders nothing when there are no profiles;
  with fewer than three members it shows who there is. Chips wrap
  (flex-wrap, break-word names) so long names/handles never push
  the page sideways at phone widths.
- **Verified**: headless Chrome at 360/390/412/430px with stubbed
  data mirroring live shapes — **41/41 checks**: exactly the three
  newest of five profiles, newest-first, correct ids/handles/join
  months; a chip tap lands on that member's profile; hidden with
  zero profiles; one chip for one profile; a 40-character unbroken
  name + handle causes no horizontal overflow; zero JS errors. No
  database step; market stays closed.

## On this day in comics (queue #2, feature 5 — 2026-11-27)

Static dataset web/onthisday.js (window.MCC_ON_THIS_DAY: dataUpdated,
sourceNote, entries keyed "MM-DD" -> {year, headline, detail}), loaded
by index.html like the other data files. 26 entries covering all 12
months. Sourcing rules (also in the file header): real comic history
only; every date verified on the web (publisher announcements,
Wikipedia, on-sale records) before inclusion; ON-SALE dates, not
cover dates; a date known only to the month is LEFT OUT rather than
given a fake day (e.g. Batman: The Killing Joke, March 1988, is
deliberately absent). Gallery strip "ON THIS DAY IN COMICS"
(onThisDayHtml/onThisDayPick in app.js) sits under the newest-
collectors strip: today's entry when one exists, otherwise the
nearest date's entry (day-of-year distance, wrapping the year end),
labelled with its date. Hidden when the dataset is missing/empty.
No database step; no values; market stays closed.
Tests: 41/41 headless Chrome @360/390/412/430 (dataset integrity —
26 entries, 12 months, valid keys/facts; pick logic for today /
nearest / year-wrap; graceful absence; overflow; zero JS errors).

## Polls (queue #2, feature 6 — 2026-11-27)

Migration supabase/add-polls.sql (folded into schema.sql): polls
(id, question, created_by, is_active default true, created_at),
poll_options (id, poll_id fk, label, comic_id fk nullable, sort;
an option needs a label or a comic), poll_votes (poll_id, option_id,
collector_id; PK (poll_id, collector_id) = one changeable vote per
member). RLS: SELECT public for all three (vote counts are community
data); polls/options INSERT and polls UPDATE only when
public.is_founder_collector() (polls also created_by = self); votes
INSERT/UPDATE/DELETE only as self. A guard trigger keeps a vote's
option inside its own poll. Front end degrades gracefully until the
migration runs (pollsReady from the loadPolls probe in the public
load chain). Gallery: "COMMUNITY POLL" panel under the On This Day
strip showing the newest ACTIVE poll — options as rows with cover
thumbs for comic-linked choices, live % bars + totals; members tap
to vote / tap another to change; signed-out visitors see results
with a join note. Admin dashboard gains a POLLS section: create
(question + up to 4 choices, each a label and/or a pick from the
founder's own books; ids are client-generated UUIDs so the create
works in one round trip) and CLOSE/REOPEN per poll.
Tests: PGlite 19/19 against a simulated live schema (idempotency,
founder-only writes, public read, PK/trigger enforcement); Chrome
56/56 @360/390/412/430 (results for visitors, vote + change-vote
write shapes and counts, admin create/close flows, panel hides with
no active poll, overflow, zero JS errors). Market stays closed.

## Notifications center (queue #2, feature 7 — 2026-11-27)

Migration supabase/add-notifications.sql (folded into schema.sql):
one column — collectors.notifications_seen_at timestamptz (nullable).
Deliberately NOT projected into public_profiles: it is the member's
private "seen" watermark, read from their own collectors row (the
own-profile load) and written through the existing update-own
policy. No new tables, views or policies. Front end: NOTIFICATIONS
panel at the top of My Shelf (below the values panel), aggregating
client-side from data already loaded — likes on my books
(book_likes), comments on my books (book_comments, loaded newest-50
in loadMine via loadMyBookComments), new followers (follows),
pending friend requests (friendships), unread messages grouped per
sender (messages), offers received (offers, included even while the
market is closed), and want-list matches (feature 9 plugs into the
same builder via notificationWantEvents). Newest first, cap 30,
relative times (timeAgo), unread = newer than the watermark (all
unread when NULL). "MARK ALL SEEN" PATCHes the watermark and
re-renders. Panel hidden until the migration runs
(notificationsReady from the key's presence on my own row, the
avatarReady/msgStyleReady pattern).
Tests: PGlite 8/8 against a simulated live schema (column lands,
stays out of public_profiles, own-row-only writes); Chrome 55/55
@360/390/412/430 (6-event aggregation with self/other exclusions,
4-unread watermark math, mark-seen write + state clear, NULL
watermark = all unread, pre-migration hidden, overflow, zero JS
errors). Market stays closed; no values anywhere in the panel.

## Community Pulse (queue #2, feature 8 — 2026-11-27)

Front-end only, NO database step. A "📡 COMMUNITY PULSE" panel on
the Gallery (under Hot Up & Coming, above the book grid) merging
the latest PUBLIC community activity newest-first, capped at 12
rows (avatar + one line + relative time): books added (from the
gallery data), comments posted, and members joined.
book_comments is already a public read, so the newest 12 comment
rows now load with the public data (recentComments, in
loadBookSocial next to the existing comments probe) — the panel
names the book from the gallery data and falls back to "a book"
when the book is gone. Public data only: no values anywhere, and
messages, offers and friendships are private by design and never
surface here. The panel renders nothing when there is no activity
at all, and simply carries books + joins if the comments table is
absent. Market stays closed.
Tests: Chrome 87/87 @360/390/412/430, signed-in and signed-out
(9-event merge in exact time order, comment naming its book and
the removed-book fallback, join rows, avatar + time on every row,
no "$" anywhere, the 12-row cap with 15+ events, hidden when
empty, books + joins only with no comments table, overflow, zero
JS errors).

## Want list (queue #2, feature 9 — 2026-11-27)

Front-end only, NO database step and no form change — the
Add/Edit form already offers a Wishlist status. Books saved with
status "wishlist" are books the member wants but does NOT own:
they now get their own **🎯 WANT LIST** panel on My Shelf (under
Notifications), apart from the owned shelf, listing each wanted
book with its cover thumb. Matching runs client-side over the
gallery data already loaded: another member's book matches when
the normalised titles agree (case/punctuation-insensitive) and
the issue numbers agree whenever both sides name one; the other
member's own wishlist rows and sold rows never count, and neither
does the member's own copy. A matched row reads "✓ A member has
this — <owner names>"; an unmatched one reads "Not on a member's
shelf yet". Matches also flow into the Notifications panel
through `notificationWantEvents()` — the hook the Notifications
build left for exactly this (capped at 10 events there). With no
wishlist books the panel explains how to add one. Existing count
surfaces (shelf totals, badges) treat status exactly as they did
before this feature — unchanged; the new My Stats page (feature
10) is where owned-only counting applies.
Tests: Chrome 40/40 @360/390/412/430 (both wants listed; exact +
normalised matches named with both owners; wrong-issue, own-copy,
their-wishlist and sold copies all correctly NOT matches; exactly
2 want events in Notifications counted as new; empty-state
explainer with no rows and no events; overflow, zero JS errors).

## My Stats (queue #2, feature 10 — 2026-11-27)

Front-end only, NO database step. A "📊 MY STATS" panel on My
Shelf (under the Want List) computed from data already loaded:
headline grids (books on shelf, total paid, current value;
signed, graded, remarqued; with cover art, with COA, on your want
list) plus bar breakdowns BY PUBLISHER, BY COVER TYPE (a
multi-type cover counts under each of its types), TOP SIGNERS
(top 5) and BY STATUS. Wishlist books are NOT owned, so counts
and totals run over the owned shelf only — including the member's
own paid/value totals, which stay private on their own shelf
exactly like the values panel above; BY STATUS covers every book
so wishlist and sold rows still reconcile. Long publisher and
artist names wrap inside their rows. The panel renders nothing
on an empty shelf. Market stays closed; no values anywhere
outside the owner's own shelf.
Tests: Chrome 37/37 @360/390/412/430 (exact headline numbers
with a wishlist book's $999 value correctly excluded, publisher /
cover-type / signer bars with widths, Jim Lee counted once
despite a second wishlist copy, status rows summing to all
books, 40-char unbroken names with no overflow at 360px, hidden
on an empty shelf, zero JS errors).

## Export your shelf (queue #2, feature 11 — 2026-11-27)

Front-end only, NO database step. An "⬇ EXPORT MY SHELF (CSV)"
button in the My Shelf values panel (shown when the shelf has at
least one book) downloads `my-shelf-export.csv`, built entirely
client-side from data already loaded on the member's device: one
row per book on their shelf (every status, wishlist and sold
included) with Title, Issue, Publisher, Variant, Grade, Signed,
Signed by, COA, Remark, Cover type (semicolon-joined), Status,
Asking price, Purchase price and Current value. Money is plain
dollars-and-cents (25.99). The asking price is exported ONLY
where the book is actually listed for sale; purchase price and
current value come from the member's own private comic_values
rows — this is the owner's own file, the one place those numbers
may leave the site, and the confirmation notice says so. Fields
are RFC 4180-escaped (quoted when they contain a comma, quote or
newline; inner quotes doubled), CRLF line endings, UTF-8 BOM so
Excel opens it cleanly. Nothing is sent anywhere — the file is a
Blob download. Market stays closed; no other member's data is
ever included.
Tests: Chrome 30/30 @360/390/412/430 (button present and
labelled at every width, no overflow, zero JS errors; the real
download captured both as a Blob and as a file on disk via CDP —
filename and full byte content verified including the BOM; CSV
parsed back and every cell asserted: a title containing a comma
and quotes round-trips with doubled quotes, a newline inside a
variant round-trips, for-sale asking price exports while an
asking price sitting on an owned book does not, null/missing
values export blank; no button on an empty shelf or signed out).

## Share previews (queue #2, feature 12 — 2026-11-27)

Front-end only, NO database step. `web/index.html` now carries
Open Graph and Twitter card meta tags so a shared link to the
site previews properly in chats and social feeds: og:title
"Magic City Culture — The Collector's Hub", og:description built
on the tagline ("Magic City Culture presents The Collector's
Hub — a shared gallery for comic collectors. EVERY COLLECTOR.
ONE COMMUNITY."), og:type "website", og:url
https://magic-city-culture.vercel.app/, and matching
twitter:card "summary" / twitter:title / twitter:description.
There is deliberately NO og:image: the site has no hosted image
file (the favicon is a `data:` URI and the logo artwork ships as
JS data), so previews are text-only rather than hotlinking an
image from somewhere else. If a real hosted logo file is ever
added under web/, add og:image pointing at it then. Nothing else
changed — config.js untouched, market stays closed.
Tests: Chrome 12/12 @390 (page loads and renders the app with
zero JS errors and no horizontal overflow; every tag read back
from the DOM head with its exact value; og:image asserted
absent).

## Free Reads library (2026-11-27)

Front-end only, NO database step. A "📚 FREE READS — THIS HOUR"
panel on the Gallery (after Community Pulse, before the book
grid), visible to everyone, signed in or not. Six public-domain
Golden Age comics with covers and a READ FREE button each; the
button opens the book's page at the source in a new tab. Under
the panel: "Free and legal — public domain classics, read at
the source."

**Data — `web/library.js`** (`window.MCC_LIBRARY = { dataUpdated,
sourceNote, items }`, loaded by index.html between onthisday.js
and app.js, following the other dataset files' pattern). Each
item: `{ title, issue, publisher, year, note, coverUrl, readUrl,
source }`. Launch pool: **37 items**, interleaved across titles
and publishers so any six consecutive picks are varied.

**LEGAL LINE — absolute.** Every pick is a **public-domain**
comic (Golden Age material hosted by the Internet Archive — the
same catalogue the Digital Comic Museum and Comic Book Plus
carry) or an officially free publisher offering. **No pirate or
scanlation sites, no modern copyrighted comics, no exceptions.**
The site only ever **links out** to the source's read page; comic
files are never copied, rehosted or embedded. (One candidate was
dropped during verification for turning out to be a 2011 Marvel
comic mislabeled in the source scratch — check every item, not
just its label.)

**Verification rule (applied to every item before inclusion).**
Both URLs are checked live: (1) `coverUrl` must return HTTP 200
with an image content type — the launch pool's covers were
additionally downloaded and inspected to confirm they are the
real covers (a few archive.org thumbnails are small letterboxed
images; they are genuine, and the card's placeholder tile sits
behind the image in case one ever fails). (2) `readUrl` must
resolve to a live item page (HTTP 200) whose files include the
full scanned book (text/BookReader files present) and which is
**not** lending-restricted (`access-restricted-item` unset).
Title/issue/publisher/year come from the item's own archive.org
metadata, cross-checked against Grand Comics Database / Comic
Book Plus publication data; era `note`s make only claims those
sources support (first appearances, famous issues). Candidates
that failed any check — or whose issue/year could not be pinned
down accurately (a single-story upload, an unidentifiable
Phantom Lady item, Cat-Man Comics #2/#3 with their tangled
Temerson/Holyoke numbering) — were dropped, not guessed at:
8 dropped for cause out of 64 candidates checked, 19 more
verified but held back for pool variety.

**Rotation — HOURLY.** `freeReadsPick(hourIndex)` in app.js:
`hourIndex = Math.floor(Date.now() / 3600000)`;
`offset = (hourIndex * 6) % pool.length`; take six, wrapping.
Deterministic — every visitor in the same hour sees the same
six, and a fresh six steps in on the hour. No database step,
no per-visitor randomness. If library.js is missing or empty
the panel renders nothing.

**Refresh:** replace `items` and `dataUpdated` in library.js,
re-verify BOTH urls of every new item exactly as above, keep
the pool interleaved, and push that single file.

Files: `web/library.js` (new), `web/app.js` (panel — landed with
this update), `web/index.html` (script tag), `web/styles.css`
(`.reads-*` panel styles, electric-blue frame mirroring the
Heat Monitor panel).

## Update — Shop tab: the founder's Shopify merch store (2026-12-10)

Joshua's ask: "Make my Shopify store part of my Magic City website."

- **What it is**: a seventh nav tab, **SHOP**, carrying Joshua's own
  Magic City Culture merch store (Shopify, qzeara-cv.myshopify.com)
  inside The Collector's Hub. It is NOT the member Market: no member
  listings, no on-site checkout, no prices stored anywhere on the
  site — and `MCC_MARKET_OPEN` does not gate it (the closed switch
  covers member-to-member buying/selling; this is the owner's own
  store). Market and Trade stay exactly as closed as before.
- **Data**: no database step, no new file. When the tab is first
  opened, app.js fetches the store's public feed
  `https://qzeara-cv.myshopify.com/products.json?limit=250`
  (verified live: HTTP 200, `Access-Control-Allow-Origin: *`, lists
  only products published to the online store). Products with at
  least one available variant render as cards — first photo, title,
  and a price read from the feed at load time (the lowest available
  variant price, "From $X" when sizes differ) — so a price change in
  Shopify (e.g. the Dec 10 move to $25 tees / $24.95 caps) shows up
  on the next visit with no site change. Nothing is hard-coded.
- **Front end**: `viewShopHtml` / `shopCardHtml` / `shopPriceLabel` /
  `loadShopProducts` / `wireShop` in app.js, following the other
  views' patterns (state object, load-on-first-open via the render
  wire-up, re-render on completion only while the shop view is open).
  Every card is one link out to
  `https://qzeara-cv.myshopify.com/products/<handle>` in a new tab,
  where checkout happens. Degradation: feed failure shows a
  "THE SHOP DIDN'T LOAD" panel with a TRY AGAIN button
  (`shop-retry` action); an empty store shows an empty-shelves note;
  the rest of the site never depends on the feed. Cards reuse the
  shared `.grid` / `.card` system with a square `.shop-img` photo
  area, pink price and blue "VIEW IN THE SHOP →" line.
- **Nav fit**: SHOP joins the bordered-box tab row (base tabs are
  now seven; the wide-screen row widens to 7, and to 8/9 with
  MESSAGES / ADMIN, matching the existing has-messages / has-admin
  rules). The label rides the same fitText measuring as every other
  tab — no mid-word splits, no spill.
- **Verified**: the shop functions were exercised in Node against
  the real feed — 33/33 live products produced cards, every card
  with a valid product link, a formatted price and an image. The
  push (commit 22791e26) was diffed against the prior remote head so
  the only changes are the shop edits, and the deployed
  index.html / app.js / styles.css on magic-city-culture.vercel.app
  were fetched back and match the local files byte for byte;
  config.js still serves `MCC_MARKET_OPEN = false`, and a sample
  product page resolves with HTTP 200. The one check left to human
  eyes is the in-browser tap-through at phone width (the view reuses
  the Gallery's grid/card CSS and the site's overflow guarantee).

## Update — Community Pulse removed (2026-12-10)

At the founder's request, the Community Pulse feature (queue #2,
feature 8, added 2026-11-27) is removed completely. Front-end only,
no database step — the `book_comments` table and every other
feature that reads it (book pages, Notifications) are untouched.

- **Removed from `web/app.js`**: the `communityPulseHtml()` renderer
  and its header comment, the `${communityPulseHtml()}` call in the
  Gallery view (the panel sat between Up & Coming and Free Reads),
  the `recentComments` state, and the block in `loadBookSocial()`
  that loaded the newest community comments just to feed the panel.
  The `book_comments` existence probe in the same function stays —
  book pages still gate their comment threads on it.
- **Removed from `web/styles.css`**: the `.pulse-panel` /
  `.pulse-rows` / `.pulse-row` / `.pulse-text` / `.pulse-time`
  rules. The `radar-pulse` keyframes are the Signing Radar's blip
  animation — a different feature — and stay.
- **Nothing else changed**: the pre-push diff against the remote
  head showed removals only (zero lines added or modified in either
  file), so shelves, Gallery panels, Shop, messages, radar and the
  rest behave exactly as before. `MCC_MARKET_OPEN` untouched.
- **Verified**: commit `b66f4904`; after the deploy, the served
  `app.js` / `styles.css` on magic-city-culture.vercel.app match
  the local files byte for byte, contain zero references to
  Community Pulse, and the homepage serves HTTP 200 with the
  GALLERY / RADAR / SHOP nav intact.

## Update — My Barcode: personal collection links + shirt requests (2026-12-11)

Joshua's ask: every Collector's Hub account gets its own link /
barcode that lands straight on that member's collection, and a
member can ask for a shop shirt carrying their barcode.

- **Personal link per account — no database change.** A member's
  collection link is `<site>/?collector=<handle>` (the collector id
  works too), the same shape as the referral link but answering
  "show me THIS shelf". `collectorFromUrl()` in `web/app.js`
  resolves it against `public_profiles` at boot and opens that
  collector's ordinary public profile page — the page a phone lands
  on when it scans a shirt. An unknown handle just leaves the
  Gallery as the opener. Values privacy is untouched: the shelf is
  the same public profile as always, values private unless the
  owner opted in. The link is also what the member sees in their
  panel, so what they copy is exactly what the QR encodes.
- **Barcode panel on My Shelf** (`barcodePanelHtml`, right after
  the Invite panel): "MY COLLECTION BARCODE" — the line "Anyone
  who scans this lands on your collection. Put it on a shirt from
  the Shop.", a QR drawn on the member's own device, the link as
  text with a COPY LINK button, and a GET IT ON A SHIRT button
  into the Shop tab. The QR library is **bundled**: `web/qrcode.js`
  is Kazuhiko Arase's MIT-licensed qrcode-generator 1.4.4, loaded
  by `index.html` before `app.js` — no CDN, no API key, works
  offline; `drawCollectionQr()` paints it into the panel's canvas
  after every render. If the library ever failed to load, the link
  still stands on its own. No table is involved, so the panel
  works whether or not the request SQL has run.
- **Shirt requests from the Shop** (`shirtRequestPanelHtml` under
  the product grid): signed-in members pick a design from the live
  tee lineup (the same Shopify feed as the cards — caps filtered
  out) and submit; the row lands in `shirt_requests` and the panel
  answers "Request in — your private shop link will be sent to
  you." and lists their requests. Each personal shirt is then a
  one-off build by hand (member's QR on the back) with a private
  shop link — there is no on-site checkout for these. Signed-out
  visitors see a join/sign-in line; signed-in members without a
  profile get the create-profile step. NOT gated by
  `MCC_MARKET_OPEN` — like the Shop itself, this is the founder's
  own merch, not member-to-member selling (the flag is untouched
  and still serves `false`).
- **Schema** (`supabase/add-shirt-requests.sql`, folded into
  `schema.sql`): one table, **`shirt_requests`** (collector_id,
  handle snapshot, design, created_at). INSERT only as yourself;
  SELECT only your own — plus the founder, who reads all (his
  ADMIN page gains a BARCODE SHIRT REQUESTS work list with a
  VIEW SHELF jump per request). No update/delete policy or grant:
  a filed request stands as written. No anon path at all, and no
  values anywhere.
- **Graceful before the SQL runs**: if the table doesn't exist,
  `loadMyShirtRequests` flips `shirtRequestsReady` off and the
  Shop panel + ADMIN section say requests are being switched on;
  links, panels and QRs are unaffected.
- **Verified**: PGlite (real Postgres) against a simulated live
  schema, migration applied twice — **14/14** (file/read only your
  own, founder reads all but files only as himself, anon locked
  out, updates/deletes impossible). Headless Chrome at 390px with
  a stubbed Supabase — **29/29**: `?collector=` by handle and by
  id open the right shelf signed-out, unknown handle falls back
  to the Gallery, the panel shows the exact link + line, the
  picker lists tees only (no caps), a submit inserts exactly
  {collector_id, handle, design} and confirms word for word,
  signed-out Shop shows the join line and no picker, the ADMIN
  list shows two members' requests, no overflow, no JS errors.
  The QR the panel drew was exported and decoded independently
  (OpenCV): it reads exactly the member's collection link; a QR
  generated from the bundled library for the production-format
  link `https://magic-city-culture.vercel.app/?collector=alfred`
  decodes to that exact string too. Live, after the deploy: the
  served `app.js` / `styles.css` / `index.html` / `qrcode.js`
  match the local files byte for byte, and a Chrome run over the
  deployed bytes against the REAL database (transport relayed —
  this VM's Chrome cannot tunnel direct) opens Alfred's real
  shelf from `?collector=alfred` with his books rendered, and the
  signed-out live Shop shows the products plus the barcode
  panel's join line — **8/8**.
- **Remaining step**: run `supabase/add-shirt-requests.sql` in the
  Supabase SQL Editor (handled separately — it needs the
  dashboard). Until then the live request table returns 404 and
  the panels show the switching-on state, exactly as designed;
  deep links and barcode panels are already fully live.

## Update — Collectors tab + Newest Collectors strip removed (2026-12-11)

At the founder's request, two things come off the site. Front-end
only, no database step.

- **Collectors tab removed**: the COLLECTORS button is gone from
  the nav (`web/index.html`), along with the `viewCollectorsHtml()`
  renderer and its router branch in `web/app.js`, the view-kind
  mention in the `view` state comment, and the profile→collectors
  special case in the nav's aria-pressed sync (a profile page now
  simply leaves every tab unpressed). The wide-screen nav grid
  counts drop by one to match (base 7→6, +ADMIN 8→7, +MESSAGES
  8→7, both 9→8). The Friends panel copy no longer points at the
  tab ("from their profile page"). Individual shelves are NOT
  affected: profile pages still open from the Featured strip,
  Gallery cards and group heads, Friends/Follow rows, search, and
  the `?collector=<handle>` deep link — only the browse-all-members
  page is gone. The `.collector-*` card styles stay: the Featured
  by the Founder strip renders its member cards with them.
- **Newest Collectors strip removed**: the Gallery's "👋 NEWEST
  COLLECTORS" welcome strip (the site's new-member announcement
  display) is gone — the `newestCollectorsHtml()` renderer, its
  call in the Gallery view, and the `.newest-*` rules in
  `web/styles.css`. Nothing else announced joins site-wide:
  Notifications are per-member only (likes, comments, followers,
  friend requests, messages, offers, want matches) and are
  untouched, as are the founder-only Admin stats. `joinedLabel()`
  stays — profile pages and featured cards still show a member's
  own join month on their own card.
- **Nothing else changed**: the pre-push diff against the remote
  head (78d388d0) showed only these removals plus the comment/copy
  touch-ups that named the removed pieces. `MCC_MARKET_OPEN`
  untouched; the My Barcode panel and shirt requests untouched.
- **Verified**: commit `bd7e5829`; after the deploy, the served
  `index.html` / `app.js` / `styles.css` on
  magic-city-culture.vercel.app match the local files byte for
  byte and contain zero references to the Collectors view or the
  newest strip; the homepage serves HTTP 200 with the nav reading
  GALLERY / MARKET / TRADE / MY SHELF / RADAR / SHOP, and the
  served `app.js` still carries the profile view, the
  `?collector=` deep link, Friends/Follow and the Shop.

## Update — Friends & Following combined into one panel (2026-12-11)

At the founder's request, the two separate My Shelf panels become
one. Front-end only, no database step.

- **One panel**: `friendsPanelHtml()` and `followingPanelHtml()` are
  replaced by a single `friendsFollowingPanelHtml()` — one
  `.values-panel` headed "FRIENDS & FOLLOWING" holding two labelled
  groups: the Friends group (`friendsGroupHtml()`) and the Following
  group (`followingGroupHtml()`), each introduced by a new
  `.ff-group-title` heading with its count ("Friends — N friends",
  "Following — N collectors followed"). The My Shelf view calls the
  one panel where it used to call the two.
- **Everything inside is unchanged**: incoming requests with
  ACCEPT / DECLINE, sent requests with CANCEL, the friends list with
  REMOVE (all still `friendRowHtml` rows), the following list with
  UNFOLLOW (still `followRowHtml` rows), follower counts, both
  empty states, and tapping a name still opens that collector's
  shelf. The "NEW FROM PEOPLE YOU FOLLOW" feed still rides directly
  underneath the panel (`followFeedHtml()`), exactly where it sat
  under the old Following panel. The two systems still share no
  state — friendships stay private request/accept rows, follows stay
  public one-tap rows; only the layout merged. Each group keeps its
  own "being switched on" note for while its table doesn't exist,
  so a half-switched-on site now shows one panel with a note in the
  affected group instead of a whole separate panel. One stale line
  went with the merge: the Following note no longer says "it's
  separate from Friends" (they share a panel now) and points at the
  feed "right below".
- **Styles**: one addition, `.ff-group-title` in `web/styles.css`
  (uppercase group heading between the panel tag and the small
  `.label` sub-headings, wrapping normally so it can't push the
  page sideways). No styles were removed — both old panels used the
  shared `.values-panel` / `.friend-list` / `.friend-item` rules,
  which the combined panel still uses.
- **Nothing else changed**: the pre-push diff against the remote
  head (859570df) showed only the merge in `web/app.js` plus the
  one new CSS rule. `MCC_MARKET_OPEN` untouched; the My Barcode
  panel, Shop, shirt requests and Notifications untouched.
- **Verified**: commit `c701fdf5`. Before the push, the merged
  renderers were exercised in Node against mock state (the real
  functions extracted from `app.js`): **33/33** — exactly one
  values-panel in every state (populated, friends-off, follows-off,
  both empty), both group headings and counts, every action
  (friend-accept / friend-remove / follow-toggle / goto-profile)
  present, the follow feed after the panel showing only followees'
  books. After the deploy, the served `app.js` / `styles.css` on
  magic-city-culture.vercel.app match the local files byte for
  byte, the homepage serves HTTP 200, the served code carries the
  combined panel and both groups with zero references to the old
  panel functions, and the served `config.js` still serves
  `MCC_MARKET_OPEN = false`.

## Update — Referral / invite link removed (2026-12-11)

At the founder's request, the whole referral feature comes out.
Front-end only, no database step (the `referred_by` column and the
`public_profiles` field simply go unread; `supabase/referrals.sql`
stays in the repo as history).

- **Invite panel gone**: `invitePanelHtml()` and its call in the My
  Shelf view are removed — no "INVITE A COLLECTOR" panel, no
  referral-link field with COPY LINK, no SEND REFERRAL EMAIL form,
  and no "message for your friend's Muse" box. The My Collection
  Barcode panel that sat right after it is untouched and still
  renders in the same place.
- **Referral plumbing gone** (`web/app.js`): the whole referrals
  block — `captureReferral()` (the `?ref=` capture + `mcc_ref`
  localStorage key), `resolveReferrer()` and its `refreshAll()`
  call, `referralLinkFor()`, `referralCountFor()` — plus
  `claudeInviteText()`, `copyReferralLink()`, `copyTextFromField()`
  (which existed only for the invite message), the `#invite-form`
  mailto wiring, the `copy-ref-link` / `copy-ref-claude` action
  cases, and the `captureReferral()` call in `boot()`.
- **Sign-up is referral-free**: the join modal and the
  create-profile form no longer show an "Invited by @…" note, and
  profile creation inserts the plain payload — the `referred_by`
  field, its not-installed retry, and the post-signup referral
  cleanup are all gone. Normal account creation and sign-in are
  otherwise byte-identical.
- **Profiles**: the public profile page no longer shows an
  "Invited by @…" line (`p.referred_by` is no longer read).
- **Styles** (`web/styles.css`): the dead ask-your-Muse rules go
  with it — `.claude-panel`, `.claude-panel .cp-tag`, and
  `textarea.copy-text` (verified: in the pre-change file their only
  consumer was the invite panel's textarea, or nothing).
- **Nothing else changed**: the pre-push diff against the remote
  head (2bd97f8e) showed only these removals plus two comment lines
  reworded where the barcode comment mentioned the referral link,
  and `let` → `const` on the profile insert now that the retry
  reassignment is gone. `MCC_MARKET_OPEN` untouched; Friends &
  Following, Shop, shirt requests, Notifications and the barcode
  panel untouched.
- **Deployed and verified live (2026-12-11)**: local checks —
  `node --check` passes; a case-insensitive sweep of the edited
  files for referr/invite/referred_by finds zero hits; the edited
  `app.js` behaves identically to the pre-change file under a Node
  load harness (both stop only at the unstubbed Supabase client).
  Code push: commit `b48a5e32` (`web/app.js`, `web/styles.css`);
  the GitHub copies match the local files byte for byte (blob SHAs
  identical). Live after the deploy: the homepage serves, the
  served `app.js` carries zero referral/invite references and no
  "INVITE A COLLECTOR" panel, the served `styles.css` has no
  `.claude-panel` / `copy-text` rules, the My Shelf view still
  renders its panels (Friends & Following, then the My Collection
  Barcode panel — no invite panel between them), sign-up and
  profile creation are intact with the plain insert payload (no
  `referred_by`), and the served `config.js` still serves
  `MCC_MARKET_OPEN = false`.

## Update — Top-five gap fixes: forgot password, Privacy, Terms, Guidelines, Contact (2026-12-11)

The five top gaps from the 2026-12-11 gap audit, built in one push.
Front end only for four of them; Contact adds one new table whose
SQL is written but — like shirt_requests before it — **still has to
be run live by hand (step 3 at the bottom)**.

- **Forgot password / account recovery** (`web/app.js`): the
  sign-in form gains a "Forgot password?" link under the password
  field. It opens a reset box (email prefilled from the sign-in
  form) whose submit calls Supabase `resetPasswordForEmail` with
  `redirectTo` set to the site origin + path, then shows a neutral
  "CHECK YOUR EMAIL" box — the same answer whether or not the
  address has an account, so the site never confirms who is or
  isn't a member. The recovery landing is caught two ways:
  `sb.auth.onAuthStateChange` opens the set-a-new-password form on
  the `PASSWORD_RECOVERY` event (the SDK fires it for both the
  implicit hash landing and the PKCE code exchange — verified in
  the bundled SDK source, which maps the exchange's recovery
  redirect type to that event), and `boot()` reads the URL hash
  itself: `type=recovery` arms the same form once the session is
  in, while an `error`/`otp_expired` hash shows a plain "that link
  has expired — request a fresh one" notice and cleans the URL.
  The set-password form asks for the new password twice (mismatch
  gets a plain error), saves via `updateUser`, cleans the URL,
  confirms with a notice, and lands the member signed in (or in
  the create-profile form if they have no profile yet).
  **Dashboard note**: the redirect only lands if this site's URL
  is on the Supabase Auth redirect allowlist (Authentication → URL
  Configuration). Step 3 of the original build notes said to set
  the Site URL so email links land right; whether it was actually
  saved is unconfirmed — if reset emails land wrong, check there
  first.
- **Privacy Policy, Terms of Service, Community Guidelines**
  (`web/app.js`, new `.prose` styles in `web/styles.css`): three
  new views (`privacy`, `terms`, `guidelines`) in the site's plain
  comic voice, true to how the site works — values private by
  default and shared only by member choice, no selling personal
  data, cookies only for sign-in, account deletion via the Contact
  page; members own their content, founder can remove rule-breaking
  content/accounts, member buying/selling stated as currently
  paused, site provided as-is. Each page cross-links the other
  three plus Contact.
- **Footer links** (`web/index.html`, `.footer-links` styles): the
  existing static footer gains a pill-button row — PRIVACY POLICY /
  TERMS OF SERVICE / COMMUNITY GUIDELINES / CONTACT — wired through
  the same global `data-action="goto-page"` delegation as every
  other button. The join flow carries the agreement lines too: the
  join form ("Joining means you agree to the Terms of Service…")
  and the create-profile form link Terms + Privacy.
- **Contact page + founder inbox** (`web/app.js`,
  `supabase/add-contact-messages.sql`, folded into
  `supabase/schema.sql`): a fourth new view (`contact`) with a
  simple form — name, email, message; a signed-in member's name and
  account email come prefilled and the row carries their
  `collector_id`. Submissions insert into the new
  `public.contact_messages` table; the founder reads them in a new
  CONTACT MESSAGES section on his ADMIN page (sender, email,
  member tag when the sender was signed in, message, date). The
  migration mirrors `add-shirt-requests.sql`: INSERT open to
  visitors and members (a member may only attach their OWN
  collector id), SELECT founder-only, no update/delete for anyone,
  check constraints reject blank/oversized fields. **Until the SQL
  runs live, the front end degrades exactly like shirt_requests
  did**: a member's load probes the table and the Contact page
  shows "Contact messages are being switched on", a visitor's
  failed submit lands on the same note, and the ADMIN section says
  the same — never a broken form.
- **Nothing else changed**: `MCC_MARKET_OPEN` untouched (still
  `false` in `web/config.js`); no existing view, panel or flow was
  modified beyond the auth modal's two added lines and the Admin
  page's added section.
- **Verified locally (2026-12-11)**: `node --check` passes. SQL:
  the full `schema.sql` + `add-contact-messages.sql` (run twice —
  idempotent) under PGlite with Supabase auth/storage stubs —
  13/13 checks: visitor insert with no collector id OK, visitor or
  member claiming someone else's id rejected, visitor select
  denied outright, member select returns zero rows, founder reads
  the inbox, blank/oversized fields rejected, no update/delete for
  anyone, collector deletion nulls the link but keeps the message.
  Front end: headless Chrome at 390px with the Supabase backend
  stubbed — 25/25 checks across six scenarios: visitor (gallery
  loads, all four footer links navigate, all three pages render,
  no horizontal overflow, visitor contact submit posts the right
  row, sign-in form shows Forgot password?, the recover request
  carries `redirect_to` = the site origin, the join form shows the
  agreement line); recovery landing (form opens, mismatch error,
  `updateUser` completes, success notice); member (contact form
  prefilled, submit carries their collector id); missing table
  (switching-on note, site otherwise fine); founder (ADMIN lists
  both messages with the member tag); expired link (plain notice,
  no form, hash cleaned).
- **Deployed (2026-12-11)**: code commit `27e93549` (`web/app.js`,
  `web/index.html`, `web/styles.css`,
  `supabase/add-contact-messages.sql`, `supabase/schema.sql`).
  **Step 3 — still to run live**: paste
  `supabase/add-contact-messages.sql` into the Supabase SQL Editor
  and run it, exactly like `add-shirt-requests.sql`; until then the
  Contact page shows its switching-on note by design. Also worth a
  glance while there: Authentication → URL Configuration — confirm
  the Site URL / redirect allowlist covers
  `https://magic-city-culture.vercel.app` so password-reset emails
  land back on the site.

## Update — Landing hero moved above the section tabs (2026-12-11)

Joshua's call from his phone screenshot: the order on the landing
page was header → section tabs → hero (big logo, name, tagline). He
asked for the reverse — logo and name first, tabs below them.

- **What moved** (`web/index.html`, `web/app.js`, `web/styles.css`):
  the hero is no longer rendered by `viewGalleryHtml()` into `#app`.
  It now lives in `index.html` as a static `#site-hero` section in
  its own `.wrap`, between the header and a matching `.wrap` that
  holds `#main-nav` (the nav moved out of the sticky header; the
  button markup is byte-identical). Document order is now header →
  hero → nav → notice slot → main. The hero's logo image uses the
  existing `data-mcc-logo` fill-in, same as the header badge.
- **Visibility**: the hero belongs to the Gallery view alone, as
  before. It starts `hidden` in the HTML and `render()` unhides it
  only when `view.kind === "gallery"` — after `renderHeader()` has
  bounced any unvisitable view (admin for non-founders, messages
  signed out) back to the gallery, so the fallback gallery render
  keeps its hero. `.hero[hidden] { display: none; }` was added
  because the flex display would otherwise beat the hidden
  attribute. Every other view shows header → nav → content, exactly
  as it did when the hero simply wasn't in that view's markup.
- **Nothing else changed**: all nav wiring is by `#main-nav` /
  `.nav-btn` selectors (click handlers, `renderHeader()`'s ADMIN /
  MESSAGES handling, fitText measuring), so tab switching, active
  states and label fitting are untouched; the hero's own styles are
  unchanged. The nav carries its own `padding: 0.6rem 0` now that it
  no longer sits inside the header. One visible side effect of the
  move: the sticky header is now just the masthead + brand row —
  the tabs scroll away with the page instead of sticking.
  `MCC_MARKET_OPEN` untouched.
- **Verified**: pre-push, all three files' local blob SHAs matched
  the remote head (`63fe0653`) exactly, so the change is the only
  diff. `node --check` passes. A parser pass over the new
  `index.html` confirms the order header → hero → nav → main, the
  nav outside the header, the hero starting hidden with a
  `data-mcc-logo` image, and all seven nav buttons intact.
  Code push: commit `6392bf5c` (`web/index.html`, `web/app.js`,
  `web/styles.css`); the pushed blobs match local byte for byte.
  Live after the deploy: the served `index.html` / `app.js` /
  `styles.css` on magic-city-culture.vercel.app match the local
  files byte for byte, the served HTML carries the hero above the
  nav, and the homepage returns HTTP 200. A fresh in-browser
  tap-through at phone width was not run (this agent context can't
  drive the live browser); the hero show/hide rests on the render()
  check above plus the structural checks.

## Update — Header banner row removed; account controls moved to the footer (2026-12-11)

Joshua's call from his phone screenshot: the banner strip directly
under the "MAGIC CITY CULTURE" masthead — small logo thumbnail,
"PRESENTS / THE COLLECTOR'S HUB", his round avatar and the SIGN OUT
button — duplicated the hero right below it. The whole row is gone;
the sticky header is now the masthead alone.

- **What changed** (`web/index.html`, `web/app.js`, `web/styles.css`):
  the `.header-row` block (logo badge, `.brand`, `#header-actions`)
  is removed from the markup, and `renderHeader()` now fills a new
  `#footer-actions` slot in the footer, right under the
  Privacy/Terms/Guidelines/Contact links. Members get SIGN OUT
  there — always reachable at the foot of every page. The controls
  that shared the old row ride along so no path is lost: CREATE
  PROFILE for a signed-in user with no profile yet, and JOIN for
  signed-out visitors (every view also keeps its own sign-in/join
  buttons, untouched). The avatar chip is gone with the row; the
  MY SHELF tab is the way to your shelf, as before.
- **Sign-out itself is untouched**: the footer button carries the
  same `data-action="sign-out"` and runs the same delegated handler
  (`sb.auth.signOut()` → notice → refresh → gallery). Dead styles
  went with the row (`.header-row`, `.logo-badge`, `.brand`,
  `.header-actions`, `.me-chip` and its phone media query), and
  `fitBranding()` no longer measures the removed brand labels — it
  still fits the masthead and the tab labels. `MCC_MARKET_OPEN`
  untouched.
- **Verified**: pre-push, all three files' remote blob SHAs at the
  branch head (`fb728964`) matched their last sync base (`6392bf5c`)
  exactly, so the change is the only diff. `node --check` passes;
  zero `header-row` / `header-actions` / `me-chip` / `logo-badge` /
  brand-label references remain in the three files; a parser pass
  over the new `index.html` confirms the order header (masthead
  only) → hero → nav → main → footer, with `#footer-actions` inside
  the footer. Code push: commit `aa1bcf88` (`web/index.html`,
  `web/app.js`, `web/styles.css`); the pushed blobs match local
  byte for byte. Live after the deploy: the served `index.html` /
  `app.js` / `styles.css` on magic-city-culture.vercel.app match
  the local files byte for byte, the served markup carries no
  banner row and does carry the footer slot, and the homepage
  returns HTTP 200. A fresh signed-in tap-through of the footer
  SIGN OUT button was not run (this agent context can't drive the
  live browser); the sign-out rests on the unchanged delegated
  action handler plus the render checks above.

## Update — Convention redesign: the site framed as a comic con (2026-12-11)

Joshua's direction: "I want people to feel the excitement of going
to a comic con when they come to my website. Make my website look
like you're going to a convention." A reframing + landing
restructure only — every feature, view, route and data flow works
exactly as before; only display labels, section framing, the
landing's order and the signage styling changed.

- **The landing is the entrance + Main Stage** (`web/index.html`,
  `web/app.js`, `web/styles.css`): a new `#main-stage` band sits
  between the hero and the floor-map tabs, filled by `render()`
  only while the Gallery view shows (same pattern as the hero) via
  a new `mainStageHtml()`. It presents the three standing
  announcements as stage cards, reusing the features' own pick
  logic — `grailOfWeekPick()` (split out of `grailOfWeekHtml()`,
  which now calls it) for the Grail of the Week (its card opens the
  book's detail page), `heatItems()[0]` for the Exclusives Board's
  #1, and `onThisDayPick()` + the shared `onThisDayWhenLabel()` for
  On This Day. The Grail of the Week and On This Day floor sections
  moved up into the band, so nothing shows twice; the full
  Exclusives Board carousel and the Wall of Grails stay on the
  floor. Signed-out visitors also get the badge pitch in the band
  ("Welcome to the con! The floor is free to browse… Grab your
  badge: joining is free") with the same JOIN / SIGN IN buttons the
  site already uses; members see the stage without the pitch, and
  the band hides entirely when there is nothing to announce.
- **The tabs are the floor map** (labels only; `data-view` routing
  untouched): GALLERY → **EXHIBIT HALL**, MY SHELF → **MY BADGE**,
  SHOP → **DEALERS ROOM**; MARKET / TRADE / RADAR / MESSAGES / ADMIN
  keep their labels. `fitText` shrinks the longer labels into their
  boxes as before. The Shop view follows its tab: title **THE
  DEALERS ROOM**, matching loading / error / empty lines, and the
  barcode panel's pointer now says "from the Dealers Room" (the
  product cards still say VIEW IN THE SHOP — they open the actual
  Shopify store). The My Shelf header reads **MY BADGE — <name>**.
- **Con names inside the views** (headers only): Signing Radar →
  **AUTOGRAPH ALLEY** (its sub-line still says "the signing radar"
  so it stays plain); Heat Monitor → **EXCLUSIVES BOARD —
  HOTTEST COMICS RIGHT NOW**; Hot Up & Coming → **COMING SOON TO
  THE FLOOR — COMICS TO WATCH** (both carousels render on the
  Exhibit Hall and on profiles, so the new names apply wherever
  they appear); Featured by the Founder → **FOUNDER'S PICKS**; the
  poll → **PANEL ROOM — COMMUNITY POLL**; Free Reads → **FREE SWAG
  TABLE — FREE READS**; the gallery's book floor gains a **FRESH ON
  THE FLOOR** header (the list is newest-first, as loaded). A
  collector's public shelf carries a **🎨 ARTIST ALLEY — THIS
  COLLECTOR'S TABLE** line under the handle (`.table-line`). The
  closed Market/Trade panel is framed as the trading floor:
  "THE TRADING FLOOR IS CLOSED — FOR NOW… the trading floor opens
  later" — the switch and behaviour are unchanged.
- **Convention signage look** (`web/styles.css`, appended block):
  `.heat-title` / `.upc-title` section headers are now hanging
  aisle signs — a filled plaque with border and hard shadow, hung
  from two short CSS cables — and the Main Stage is a
  marquee-framed band (pink border, gradient wash, a row of CSS
  marquee bulbs over the ON THE MAIN STAGE sign, three stage cards
  in a row on wide screens, stacked on phones). Existing palette
  and comic lettering only; no new imagery, no extra requests.
- **Nothing else changed**: `MCC_MARKET_OPEN` untouched (still
  `false` in `web/config.js`); Shop feed, shirt requests, My
  Barcode, Friends & Following, DMs, Admin (contact inbox + shirt
  requests), the footer pages and forgot-password all verified
  rendering as before.
- **Verified locally (2026-12-11)**: `node --check` passes.
  Headless Chrome (390px and 1280px) against a copy of the front
  end with the Supabase backend stubbed — visitor run 35/35 and
  member run 40/40 checks: landing order hero → Main Stage → tabs
  → content measured on the page; all three stage cards present
  (member run: no badge pitch); the stage grail card opens the
  book's detail modal; renamed tabs all route to their original
  views; Exhibit Hall shows Founder's Picks, Wall of Grails,
  Exclusives Board, Coming Soon, Free Swag Table, Panel Room poll
  and Fresh on the Floor with no duplicated Grail/On This Day;
  Autograph Alley renders; the Dealers Room loads the live-feed
  product and the barcode-shirt panel; Market shows the closed
  trading floor; a collector's profile carries the Artist Alley
  table line; My Badge shows the shelf + My Collection Barcode
  panel; Messages renders; no horizontal overflow anywhere.
- **Deployed (2026-12-11)**: pre-push, the local `index.html` /
  `app.js` / `styles.css` matched the live served files byte for
  byte (the deployed head was the previous change's), so the push
  is the only diff. Code push: commit `0dd7e439` (`web/index.html`,
  `web/app.js`, `web/styles.css`); the pushed blobs match local
  byte for byte. Live after the deploy: the served three files on
  magic-city-culture.vercel.app match local byte for byte, every
  new label (EXHIBIT HALL, DEALERS ROOM, MY BADGE, ON THE MAIN
  STAGE, EXCLUSIVES BOARD, COMING SOON TO THE FLOOR, FREE SWAG
  TABLE, FRESH ON THE FLOOR, AUTOGRAPH ALLEY, FOUNDER'S PICKS,
  PANEL ROOM, ARTIST ALLEY table line, the trading-floor closed
  panel) is present in the served markup/code, and the homepage
  returns HTTP 200. A live in-browser tap-through was not run —
  this agent context's browsers can't reach the live site; the
  behaviour rests on the identical files' local headless runs
  above, the same standard as the previous changes.

## Update — Lovable prototype ported into the real landing (2026-12-12)

Joshua picked the route himself: "Rebuild the real site's landing
to match it" — the Lovable landing prototype (miami-comic-collector-
hub.lovable.app, project 57e50bd7-b76d-498d-95b5-431ea2bb20d6) was
studied (its `src/routes/index.tsx` + `src/styles.css`) and its
design re-implemented in the site's own vanilla code and palette.
No React/Tailwind was imported and nothing about routing, views or
data changed.

- **Marquee hero** (`web/index.html`, `web/styles.css`): the hero is
  now the prototype's entrance marquee — a hard-edged frame (ink
  border, hard shadow, pink glow, sunset-to-pink wash) with rows of
  blinking marquee bulbs top and bottom (pure CSS, off under
  prefers-reduced-motion), an orange starburst ("MIAMI!") in the
  top-right corner, and the tagline on the prototype's tilted white
  chip (its blue half darkened for contrast on white). The flex
  layout moved to a new `.hero-inner` wrapper so the bulb rows span
  the frame. Inside: the energy line "🎪 The comic convention that
  never closes." and a hard-shadow ENTER THE FLOOR button
  (`data-action="enter-floor"`) that scrolls to the floor map. The
  hero still shows on the Gallery view alone, above the Main Stage
  and the tabs — the approved order is unchanged.
- **Main Stage cards, prototype styling** (`web/styles.css`,
  appended overrides): hard ink borders, hard pink offset shadows,
  the announcement tag as a bordered chip overlapping the card's top
  edge (gold / orange / blue per announcement), and the middle card
  riding 0.45rem higher on wide screens. The cards' markup, pick
  logic and click behaviour are untouched.
- **THE FLOOR MAP** (`web/app.js`: `floorMapHtml()`, `floorNav()`,
  new `floor-nav` / `enter-floor` click cases): the first section
  of the Exhibit Hall floor, directly under the tabs and above the
  book floor — "YOU ARE HERE ★ / THE FLOOR MAP" over eight
  hanging-sign cards in the prototype's style (two CSS cables,
  plaques tilted ±1.2°, alternating pink and sunset orange,
  straightening on hover/focus; two columns on phones, four on wide
  screens). Wiring: EXHIBIT HALL scrolls to Fresh on the Floor,
  ARTIST ALLEY to Founder's Picks, PANEL ROOM to the poll,
  EXCLUSIVES BOARD to the heat carousel, FREE SWAG TABLE to Free
  Reads (those sections gained the anchor ids `sec-fresh`,
  `sec-featured`, `sec-panel`, `sec-exclusives`, `sec-swag`, plus a
  6rem scroll-margin so titles clear the sticky masthead);
  AUTOGRAPH ALLEY switches to the Radar view and DEALERS ROOM to
  the Shop view; MY BADGE follows the visitor's state — a member
  lands on their shelf, a signed-in user without a profile gets the
  profile form, a visitor gets the join box. A target section that
  isn't on the floor (no active poll, nothing featured) falls back
  gracefully — Artist Alley then opens a featured/founder shelf.
- **YOUR BADGE strip** (`web/app.js`: `badgeStripHtml()`): under
  the floor map, the prototype's tilted all-access badge card — a
  drawn sample barcode (the real QR still lives on the member's
  shelf in the My Collection Barcode panel) — beside the pitch.
  Members see their own @handle on the badge with SEE MY BADGE /
  GET IT ON A SHIRT buttons; a signed-in user without a profile
  gets the create-profile version; visitors get @YOUR_NAME and
  GRAB YOUR BADGE — JOIN FREE / SIGN IN.
- **Nothing else changed**: tab labels and order, every view and
  feature (Shop feed, My Barcode, shirt requests, Friends &
  Following, DMs, Admin incl. the contact inbox, footer pages,
  forgot password), values privacy, and `MCC_MARKET_OPEN` (still
  `false` in `web/config.js`).
- **Verified locally (2026-12-12)**: `node --check` passes.
  Headless Chrome against a copy of the front end with the Supabase
  backend stubbed — functional run 49/49 (visitor + member): the
  landing order hero → Main Stage → tabs → floor map measured on
  the page; all three stage cards; ENTER THE FLOOR and every
  floor-map card exercised (section scrolls land on their targets,
  Radar/Shop switch views, the badge card opens the shelf for a
  member and the join box for a visitor); no page errors.
  **Mobile-fit release gate (Joshua's standing rule)**: a dedicated
  audit at 360 / 375 / 390 / 414 / 430px, visitor and member, at
  rest and scrolled — 92/92 checks: no document or body horizontal
  overflow; no ported element (hero pieces, stage cards and chips,
  plaques, badge card, nav buttons, masthead) spilling off-screen;
  no text spilling out of or clipped inside its box; no unintended
  overlaps (burst vs logo/headline, tag chips vs card text or the
  neighbouring card, rotated plaques vs each other, badge card vs
  its text, tagline chip vs headline/lede, nav buttons pairwise);
  hit-tests confirm no tap target is covered; a floor-map jump
  leaves the section title clear of the sticky masthead. Screenshots
  at 360px (hero, stage, floor map, badge strip) were also read
  visually — everything sits inside its box. Nothing needed fixing.
- **Deployed (2026-12-12)**: pre-push, the local files' only diff
  against the live served files (deployed head `263d1b8b`) was this
  change. Code push: commit `6fcbd6ee` (`web/index.html`,
  `web/app.js`, `web/styles.css`); the pushed blobs match local
  byte for byte. Live after the deploy: the served three files on
  magic-city-culture.vercel.app match local byte for byte, every
  new piece (marquee hero, bulbs, starburst, floor map, badge
  strip, section anchors) is present in the served files, the
  homepage returns HTTP 200, and `MCC_MARKET_OPEN` is still `false`
  in the served `config.js`. A live in-browser tap-through was not
  run — this agent context's browsers can't reach the live site;
  the behaviour rests on the identical files' local headless runs
  above, the same standard as the previous changes.

## Update — the convention design goes site-wide (2026-12-12)

Joshua's direction: "Concentrate on making my whole website look
like that landing page." The landing's design language — the
Lovable prototype's marquee system (hard ink edges, hard offset
shadows, hanging-sign plaques, announcement-tag chips, the site
palette) — is now applied across every other view. **One file
changed: `web/styles.css`.** No markup, labels, copy, routing,
ids, data or behaviour changed anywhere; `MCC_MARKET_OPEN` is
still `false`; members' message-bubble colours and lettering are
untouched (the rollout styles the Messages chrome around them
only). Two supporting moves: `:root` gained `--ink` (the marquee's
#0d0b24 edge) and definitions for the legacy `--panel` / `--line`
/ `--pink` aliases a few older components were written against —
the Panel Room poll, On This Day card, notification rows and the
My Stats bars now render with the fills they were always meant
to have.

- **Panels (the site's one panel, `.values-panel`)**: ink edge,
  a soft pink wash at the top, extra top padding — and every
  panel's `.vp-tag` is now an announcement-tag chip riding the
  panel's top edge, Main Stage style (blue fill, ink border,
  Archivo Black). That one move restyles My Badge's numbers,
  notifications, want list, stats, friends & following, barcode
  and payouts panels, the Dealers Room barcode-shirt panel, the
  Contact page and the trade counter-offer alike. Inside the
  numbers panel, each stat now sits in a rounded speech-bubble
  frame (ink-edged, hard shadow) with its number wrap-guaranteed
  to fit inside; the collection QR's white card takes the badge
  card's hard pink shadow; in-panel group labels (Friends /
  Following, stat groups) became small bordered chips.
- **View titles** (`h2.view-title` — Dealers Room, Market, Trade,
  Messages, Admin, Autograph Alley, the four footer pages) hang
  as plaques with the aisle signs' twin cables; **section
  sub-titles** (`h3.sub-title`, comments and follow-feed titles)
  wear the same plaque one size down. The Panel Room poll gained
  the panel walls it was missing, its options the hard row
  treatment; the On This Day card took the hard edge and shadow.
- **Rows everywhere** — friends, message inbox, deal pickers,
  want list, admin rows, reports, offer sides, form photo rows —
  moved from 1px hairlines to 2px edges, 10px corners and short
  hard shadows. Buttons, chips, tabs and inputs took the hard
  offset shadow / 2px edge; avatars the ink ring and shadow;
  shelf and profile names the floor-map title's pink drop; the
  Artist Alley table line is now a little bordered sign; status
  pills and tags got ink outlines.
- **Radar**: cards and carousel covers take the ink edge, the
  alert strip and arrows hard shadows, rank/date badges ink
  outlines — and the radar's two bare text boxes (artist search,
  city/ZIP) are dressed as `.input`s here, since they never took
  the class. **Market/Trade closed panels**: ink edge plus a row
  of marquee bulbs over the notice. **Modals** (book detail,
  sign-in/join, profile and book forms): the badge card's frame —
  3px ink edge, hard pink shadow. **Footer**: hard top edge, a
  marquee bulb row across it, hard-edged link buttons; the
  footer pages' section heads got a pink spine. The sticky
  masthead took the marquee's hard bottom edge.
- **Fit fix found by the gate**: dressing the radar's place
  input widened its flex row's intrinsic size past the controls'
  single implicit grid column at 360px (the view ran 3px wide).
  The column is now explicitly `minmax(0, 1fr)` (the ≥640px
  two-column split is unchanged) and the row shrinks as it
  should. A specificity catch was fixed the same session: the
  panel chip's selector had to match the base rule's
  (`.values-panel .vp-tag`) or the tag kept its old blue-on-blue
  colours.
- **Verified locally (2026-12-12)**: a dedicated headless-Chrome
  gate (stubbed backend, fixtures enriched to exercise every
  restyled surface — featured/grail books, a poll with votes,
  friend requests, follows, messages, a report, a shirt request,
  a contact message, stress-test money on the shelf) at 360 /
  375 / 390 / 414 / 430px, visitor and founder-member — **175/175
  checks**: gallery, footer, market, trade, radar, shop, the
  four footer pages, a collector's profile, the book detail,
  auth, edit-profile and add-book modals, My Badge with every
  panel, messages inbox and thread, and Admin — no document or
  element horizontal spill, no clipped text in the restyled
  components, no covered tap targets, and every panel chip
  inside its panel and clear of its first content. Screenshots
  at 390px (shelf, poll, admin, radar) were read visually — the
  chips, plaques, bubble frames and rows all sit in their boxes.
  Two first-run findings were checked against the pre-rollout
  stylesheet before being cleared: radar blips stacking on the
  scope (pin-on-pin) fails identically there — it is the map's
  own design, not a rollout finding — and the thread header
  under the sticky masthead only occurred mid-scroll in the
  test flow; at rest it is clean on both stylesheets.
- **Deployed (2026-12-12)**: pre-push, the branch head matched
  the sync record (`1820c8a8`) and local `app.js` / `index.html`
  / `config.js` matched the live served files byte for byte;
  `web/styles.css` was the only diff. Code push: commit
  `da1f1fc0` (`web/styles.css`).

## Update — THE KEY VAULT (2026-12-12)

Joshua's direction: mirror the FUNCTION of Key Collector Comics
(key-issue database, categories, search, keys-in-your-collection,
want list) with 100% original data, wording and design in the
site's comic-con style — "function as clean as theirs" — with the
KEY NOTES (what's in the issue) as the centrepiece. Legal/data
discipline, held throughout: facts only (issue, year, publisher,
first appearances and issue contents are public facts); every
description and note written in this site's own words; no Key
Collector text, layout, branding or data, and no scraping of
keycollector.com (its pages were never fetched); NO prices
anywhere — no Low/Mid/High bands, no invented values (the book
detail's existing estimator flow is untouched); covers only when
verifiably the exact issue — a spot check of MyComicShop search
showed it conflates the 1962 and 2004 Amazing Fantasy #15, so
every entry ships `coverUrl: null` and wears the site's styled
placeholder tile, exactly like a member book with no photo yet.

- **Data (`web/keys.js`, new)**: `window.MCC_KEYS`, the same
  static-file pattern as heat.js / upcoming.js. **50 entries** —
  Golden 8, Silver 15, Bronze 11, Modern 16 (era derived from the
  year in app.js: ≤1955 / ≤1969 / ≤1984 / later). Types: 39 First
  Appearances, 4 Major Events, 3 Origins, 2 Iconic Covers, 2 First
  Solo Titles. Each entry: id, title, issue, year, publisher,
  type, characters, a one-line `desc` in our words, and
  **`keyNotes` — 1–3 short factual notes about what's IN the
  issue** (first appearances, introductions, origins told, major
  events), also our words. Validated programmatically: all fields
  present, notes 1–3 per entry, ids unique, all coverUrls null.
- **The vault view (`view.kind === "vault"`)**: search box
  (title + character + issue), category chips — All Keys / First
  Appearances / Origins / Iconic Covers / First Solo Titles /
  Major Events / Golden / Silver / Bronze / Modern — and a tidy
  `.grid` of key cards (placeholder tile, title, year + era, type
  chip in its own colour, and "🗝️ YOU OWN THIS KEY" for members
  whose shelf matches). The header is a hanging-sign
  `.heat-title` ("🗝️ THE KEY VAULT") with a gold-edged entry
  section (`.vault-entry`) on the Exhibit Hall under the Wall of
  Grails. **No ninth nav tab**: reached from a new ninth floor-map
  card (THE KEY VAULT → `setView({kind:"vault"})`) and the Exhibit
  Hall entry sign; a "← BACK TO THE EXHIBIT HALL" button returns.
- **Key detail (`renderKeyModal`)**: the site's book-detail modal
  shape — tile, Publisher / Year / Era / Key type / Featuring
  facts, our description, the key-notes panel, and the member
  state: visitors get the join pitch; a signed-in user without a
  profile gets the create-profile path; a member who owns a match
  gets a gold "🗝️ YOU OWN THIS KEY" banner + VIEW MY COPY (opens
  their own book's detail); a member already hunting it sees
  "Already on your Want List"; otherwise a **WANT IT** button.
- **WANT IT reuses the Want List exactly**: it inserts a normal
  `comics` row with `status: "wishlist"` (same row Add a Book
  makes), so the My Badge Want List panel, its member-match notes
  and the want-list Notifications all pick it up with no new
  plumbing and no database step. Guards: already-owned and
  already-wanted keys say so instead of double-filing.
- **KEY NOTES beyond the vault (Joshua's added requirement)**:
  `keyNotesSectionHtml()` rides `renderDetailModal` at the TOP of
  the detail meta — any book (gallery, shelf, listing) whose
  normalised title + issue matches a vault entry shows the
  gold-framed **"🗝️ WHAT'S IN THIS BOOK"** panel: KEY ISSUE
  badge, key-type chip, year + era, the entry's notes, and a
  "SEE IT IN THE KEY VAULT →" button. Matching books also wear a
  small white-on-ink **🗝️ KEY badge** on every card via
  `badgesHtml` (gallery, shelves, profiles, market picks).
  Matching reuses the Want List's own normalisers
  (`wantTitleKey` / `wantIssueKey`); ownership checks run only
  against the signed-in member's own `myComics`, for their own
  eyes — the public badge reveals only the public fact that the
  book is a key issue, never a value. Known ambiguity, accepted:
  title + issue can't tell apart same-title/same-issue reboots
  (both X-Men #1s are themselves vault keys; a 2011 Batman #1
  would badge as the 1940 key) — books carry no year field to
  disambiguate with.
- **Untouched**: every other view/feature, tab labels and order,
  `MCC_MARKET_OPEN` still `false`, values privacy. Files changed:
  `web/keys.js` (new), `web/index.html` (one script tag),
  `web/app.js`, `web/styles.css` (one appended vault section +
  the floor-map comment's card count), this file.
- **Verified locally (2026-12-12)**: `node --check` passes on
  app.js and keys.js. Headless Chrome gate against a stubbed
  backend (visitor + member fixtures: a member who owns New
  Mutants #98, wants Incredible Hulk #181, and browses Fernando's
  NM98, the founder's ASM #300 grail and a non-key Capes #13) at
  360 / 375 / 390 / 414 / 430px — **visitor 151/151, member
  148/148 checks**: vault opens from the floor map with all 50
  keys, search "Wolverine" narrows to exactly 2, the Golden Age
  chip to exactly 8, key modals show 3 notes and no price bands,
  the member's owned/wanted/want-it flows all land (want files,
  notice shows, modal flips to "Already on your Want List"),
  gallery + book-detail surfaces show the KEY badge and the
  WHAT'S IN THIS BOOK panel (3 notes) while the non-key book
  shows neither — and at every width: no document overflow, no
  element spill, no clipped text in vault/nav/card components.
  Screenshots at 390px (vault view, vault detail, book detail)
  read visually: the hanging-sign title, chips, tiles and the
  gold key-notes panel all sit inside their boxes. (One harness
  false positive was identified and excluded: the site's sr-only
  search labels sit at left:-9999px by design, the gallery's own
  included.)

## Update — COLLECTION IMPORT (2026-12-12)

Joshua's direction: "Add a way for every Collector to import their
collection from other sites easily" — then sharpened twice: it
must work from ANY other site, not just the named platforms, and be
as easy as possible; and the panel must carry simple numbered
step-by-step instructions, in plain words, visible up front (he
asks for walkthroughs slowly and simply — no help toggles).

- **The panel (`importPanelHtml`, My Badge, under the barcode
  panel)**: a `.values-panel` tagged "📥 IMPORT YOUR COLLECTION"
  carrying BOTH instruction sets before anything else — WAY 1 —
  BRING YOUR FILE (5 one-line steps: open the other site/app →
  find Export / Download / Backup → save the CSV → tap CHOOSE
  FILE → check the list, tap IMPORT) and WAY 2 — COPY & PASTE
  (4 steps: open your collection there → copy the list → paste
  it in the box → BUILD MY LIST, check it, IMPORT). Generic
  wording throughout — no platform is named in the panel, because
  the routes work from anywhere.
- **CSV route (the file never leaves the device)**: the file is
  read with `file.text()` and parsed in the browser; the only
  thing saved is the book rows, to the member's own shelf. The
  reader is built for tolerance: comma / tab / semicolon
  delimiters sniffed from the first line, RFC-4180 quoting
  (commas and newlines inside quotes, doubled quotes), a BOM,
  CRLF. Header names are normalised (case/punctuation stripped)
  and matched in two passes — exact first, then prefix — against
  synonym lists covering League of Comic Geeks ("Series Name",
  "Publisher Name", "Release Date", "Price Paid", "Condition"),
  CLZ Comics ("Series", "Issue", "Variant Description",
  "Purchase Price"), Key Collector shapes and plain spreadsheets,
  plus this site's own shelf export, which round-trips (its
  "Asking price (USD)" and "Current value (USD)" deliberately do
  NOT map to price paid; "Purchase price (USD)" does). A file
  whose first row names no title column is read loosely, cell by
  cell (year / grade / $-price / bare-issue cells find their
  homes, first text cell is the title), so unknown shapes still
  land in the preview for the member to confirm. A file with NUL
  bytes (an .xlsx or other binary) or no readable books gets one
  plain friendly error — nothing half-imports.
- **Paste route (first-class)**: `parseImportPasteLine` forgives
  what a copy from a web page actually looks like — bullets and
  list numbers stripped, "(1988)" read as the year, "CGC 9.8" /
  a trailing decimal read as the grade, the word "signed" read
  as signed, "#300" or a trailing bare number read as the issue,
  and "Spawn | 1 | 1992 | Image Comics | 9.4" read as the
  separated list it is. The paste draft lives in state, so a
  re-render never eats it.
- **Preview + confirm (required, shared by both routes)**: every
  parsed row lists with a keep checkbox, its publisher / year /
  grade / signed / paid line, and a ✕ to take it off the list.
  Duplicates — against the member's OWN owned books via the Want
  List's own matcher (`wantBooksMatch` / `wantTitleKey` /
  `wantIssueKey`), and against earlier rows in the same list —
  are flagged "Already on your shelf", start unticked, and count
  as skipped unless the member ticks them back on. Want-list
  books do NOT count as duplicates (importing a book you were
  hunting is the point). The result line reads "Imported X
  books, skipped Y duplicates." Cap: 500 rows per import, with a
  plain note when a list is trimmed. Status maps where a file
  says it plainly (a "wish" value → wishlist row, "sold" →
  sold); everything else lands owned.
- **Field mapping**: title, issue, publisher, variant, grade
  (numeric only — the form's rule; "Near Mint 9.8" keeps 9.8, a
  word-only condition drops), signed / signed-by, COA, remark,
  cover type, notes and purchase price. The insert mirrors Add a
  Book exactly (same payload shape, same OPTIONAL_COMIC_COLUMNS
  drop-and-retry, batched 50 at a time with a row-by-row salvage
  pass) and the price + notes ride in the member's PRIVATE
  `comic_values` row — the comics payload carries no money at
  all, so values privacy is untouched. Imported books get a
  palette placeholder tile and NO cover URL — covers are never
  guessed. **Dropped, by the schema rule: the publication year.**
  The comics table has no year column and `purchase_date` means
  the day the member bought it, so the year is shown in the
  preview (it helps the member spot the right book) but never
  stored; no migration was added for this feature.
- **Untouched**: every other view/feature, tab labels and order,
  `MCC_MARKET_OPEN` still `false`, no database step. Files
  changed: `web/app.js` (state, the import block, one panel call
  in `viewShelfHtml`, `wireImport()` in `render()`, five action
  cases), `web/styles.css` (one appended import section), this
  file. The pre-push diff against the live served files was
  pure additions — zero changed or removed lines.
- **Verified locally (2026-12-12)**: `node --check` passes.
  Headless Chrome gate against a stubbed backend (member whose
  shelf owns New Mutants #98 and Saga #12 and wants Incredible
  Hulk #181; inserts/upserts captured) at 360 / 375 / 390 / 414 /
  430px — **75/75 checks**: panel renders with both step sets;
  parser units for the League shape (grade "Near Mint 9.8" →
  9.8, price $25.00 → 2500¢), CLZ tab-delimited shape (variant,
  grade, purchase price), a generic Title / Issue # / Year /
  Cost sheet, the site's own export round-trip, a headerless
  file, binary and empty files (friendly errors, no preview,
  zero writes); paste units for "#300 (1988)", trailing-number,
  pipe-list, "CGC 9.8 signed", bulleted and plain lines; the
  paste UI flow end to end (4 rows, 2 duplicates flagged and
  unticked, a row removed, result "Imported 1 book, skipped 2
  duplicates.", the saved payload carrying no year, no price and
  no cover); the file UI flow (preview meta line, ticking a
  duplicate back on updates the IMPORT count, price found ONLY
  in the comic_values upsert); want-list books not flagged as
  duplicates; the 500-row cap with its plain note; and at every
  width no document overflow, no element spill and no clipped
  text in the panel, the steps or the preview. Screenshots at
  390px (shelf, panel with preview) were read visually — steps,
  chips, rows and buttons all sit inside their boxes. (Three
  first-run failures were wrong expectations in the test itself
  and one was real — loose-cell reading picked the longest text
  cell as the title and swapped a short title with its publisher;
  fixed to first-text-cell-is-the-title and re-run clean.)

## Hero "MIAMI!" starburst removed (2026-12-12)

- Joshua's direction from his screenshot of the live landing: "See
  the star on the top right that says miami remove that please."
  Removed ONLY the orange "MIAMI!" starburst badge (`.hero-burst`)
  from the landing hero — its `<span>` in `web/index.html` and its
  rule in `web/styles.css`, plus the three comment mentions of it.
  The marquee bulb rows, hero frame, tagline chip, "The comic
  convention that never closes." line and the ENTER THE FLOOR
  button are all exactly as they were; nothing else on the site
  changed, and `MCC_MARKET_OPEN` is untouched (still `false`).
- **Verified (2026-12-12)**: pre-push, the local `web/index.html`,
  `web/styles.css` and this file matched their sync bases on
  GitHub blob-for-blob, so this push is the only diff. After the
  push, the served `index.html` / `styles.css` on
  magic-city-culture.vercel.app match local byte for byte, the
  served files contain no `hero-burst` / `MIAMI!` / `starburst`
  anywhere, and the homepage returns HTTP 200.

## Radar removed — Signings tab is announcements only (2026-12-12)

- Joshua's direction: "Lets also remove the radar, lets keep the
  signings announcements under a tab but remove the actual radar."
  The radar scope is gone entirely: the circular map (OpenStreetMap
  tiles, rings, sweep, blips, center dot), the USE MY LOCATION
  button, the city/ZIP place form, the automatic geolocation
  attempt, the Nominatim geocode lookup, and blip/card selection
  (`radar-select`) were all deleted from `web/app.js`, along with
  their state (`radarLoc`, `radarGeoTried`, `radarSelectedId`,
  `radarMsg`) and every scope style in `web/styles.css`
  (`.radar-scope`, `.radar-grid-bg`, `.radar-tiles`,
  `.radar-map-shade`, `.radar-ring*`, `.radar-sweep`,
  `.radar-center`, `.radar-blip*`, both radar keyframes,
  `.radar-place`, `.radar-card.sel`).
- **What stays**: the signing announcements themselves — the whole
  Autograph Alley content. The view is now a clean announcements
  list in the con design language: hanging-sign AUTOGRAPH ALLEY
  title, the member alert strip (unchanged wording — e.g. Dan Mora
  "is signing ~4.3 miles away at Florida Supercon"), the "Find a
  signature artist" search with its suggestions and SHOW ALL filter
  bar, and the announcement cards (event, venue — city, state,
  dates, signing artists with ★ for the member's own shelf signers,
  notes, OFFICIAL PAGE link, source). Distances are still true
  haversine miles but are now measured from the standing Miami, FL
  center (there is no location control anymore) and say so: cards
  read "~4.3 mi from Miami" and a line under the search reads
  "📍 Distances measured from Miami, FL — closest first." Mail-ins
  still read "MAIL-IN — mail your books in (CGC HQ is ~… mi from
  Miami)". Card names are plain text now (they were buttons only
  to highlight a blip). The list still sorts closest-first.
- **Tab renamed**: the nav button (index.html) now reads SIGNINGS
  (was RADAR); `data-view="radar"` and the internal view kind are
  unchanged, so the floor-map AUTOGRAPH ALLEY card routes exactly
  as before. Member-facing "radar" wording was cleaned everywhere
  it named the feature (view sub-copy, empty-search line, code
  comments, signings.js header). The Exclusives Board and Coming
  Soon carousels were not touched; `MCC_MARKET_OPEN` is untouched
  (still `false`).
- **Verified (2026-12-12)**: pre-push, the local `web/app.js`,
  `web/index.html`, `web/styles.css` and this file matched their
  sync bases on GitHub blob-for-blob, so the push is the only diff.
  Headless Chrome (stubbed backend: local Supabase JS, empty REST)
  ran **58/58 checks**: at 360/375/390/414/430px the SIGNINGS tab
  shows AUTOGRAPH ALLEY with every signing event listed as a card,
  no scope/blip/sweep/tile/place-form/geolocate/select element
  exists, no horizontal overflow, no card spill, the search input
  fits; the Dan Mora artist filter narrows to his events and SHOW
  ALL restores the full list; a simulated member with two Dan
  Mora-signed books gets the alert strip with the exact Dan Mora
  line and ★ hits on his cards; the floor-map Autograph Alley card
  still routes to the view. A 390px screenshot was read visually —
  clean announcements list, Florida Supercon first at ~4.3 mi.

## Content refresh — Heat, Up & Coming, On This Day, Signings, Free Reads (2026-12-12)

One-time refresh at Joshua's direction ("update all aspects — the hot
list, the up and coming, the on this day, all of it"). Data files
only; no app code changed; `MCC_MARKET_OPEN` untouched (still
`false`). The scheduled refresh job stays disabled — this was a
manual run.

- **Heat Monitor (`web/heat.js`)** — full rebuild from the CovrPrice
  Top 10 for the week ending Sunday, Dec 6, 2026 (via Bleeding Cool,
  Dec 9). New #1: Thought Bubble Anthology 2019 (first prototype
  Chainkata appearance). Also new: Creature Corps #1 recalled booster
  bundle, Star Wars: Legacy #1, Secret Wars #10 and #6 (Doomsday
  hype), Black Panther #3 (first Tosin Oduye), Nova #1 (1976).
  Returning: Fireborn #1, Lost Fantasy #5, Absolute Batman #17.
  Covers 9/10 — every cover downloaded and viewed before use; the
  recalled Creature Corps bundle's own pack art could not be
  verified, so its coverUrl is an honest null (the regular #1 cover
  is a different edition and was NOT substituted). Traps avoided: a
  MyComicShop "Secret Wars #10" scan that was actually the modern
  $4.99 facsimile, a Star Wars: Legacy 3rd-printing back cover, and
  Penguin Random House's "Cover Coming Soon" placeholder, which is
  what the old Absolute Batman #17 PRH URL now returns — replaced
  with a verified retailer scan of the Dragotta cover.
- **Hot Up & Coming (`web/upcoming.js`)** — Black Cat #17 and The
  Princess Murders #1 came off (both released Dec 9). Added: Avengers
  #2 (Dec 16 — Zdarsky/Checchetto; the preview has Spider-Man
  confessing his forgotten Mephisto deal) at #2, and Absolute Black
  Canary #1 one-shot (Jan 20, 2027 — first Absolute Wildcat) at #8.
  Chainkata #2 stays #1. Covers 9/10: all kept PRH/Image/Third Eye
  URLs re-downloaded and confirmed live real covers (PRH serves its
  placeholder image for wrong UPCs — the UPCs in this file are the
  correct ones and return the real art; Black Cat #18's PRH cover
  was viewed and is the exact standard cover). Absolute Black
  Canary's final cover art is not served anywhere verifiable yet —
  honest null.
- **On This Day (`web/onthisday.js`)** — two verified additions:
  12-12 The Batman Who Laughs #1 (on sale Dec 12, 2018, per DC.com's
  official issue page) and 12-26 Amazing Spider-Man #700 (released
  Dec 26, 2012 — Peter Parker's death / Superior Spider-Man begins;
  Wikipedia + Marvel's own press release). Dataset now 39 entries.
- **Signings (`web/signings.js`)** — freshness pass. CORRECTION:
  Florida Supercon's 2027 comic guest list is NOT announced (the
  official guest page says so, checked today) — the Dan Mora
  announcement on file was for the 2026 show, which has already
  happened. The entry now lists no artists and says the list is to
  come; the 2027 dates (Jul 9–11, Miami Beach CC) were re-confirmed.
  Supercon and MegaCon Orlando 2027 dates both re-verified against
  official sites. Added two CGC Signature Series mail-ins with
  Dec 31, 2026 deadlines: Jim Steranko and Adam Hughes. No events
  had passed (Sanford Greene's shop signing is today, Dec 12).
- **Free Reads (`web/library.js`)** — all 37 Internet Archive read
  URLs re-checked Dec 12, 2026: every one returns HTTP 200. No
  changes needed; file untouched.

## The Founder — the founder's public name becomes a mystery (2026-12-12)

Joshua's direction: "everywhere my name is supposed to be on the site
I want it to say The Founder. I want to be the mystery of the site
kinda like a comic book villain, the founder sees all and knows all."

- **Display-layer override, keyed on the flag that already exists.**
  Three helpers in `web/app.js` — `shownName(profile)`,
  `shownOwnerName(book)`, `shownSellerName(listing)` — return
  `"The Founder"` whenever the profile is the founder's
  (`is_founder`, or a book's `collector_is_founder`, with a
  profile-lookup fallback for listing-shaped rows). Every render
  site that used to print a name now goes through them: Exhibit Hall
  book cards and grouped-by-collector heads, Founder's Picks cards,
  Grail of the Week (section + Main Stage card), public profile /
  shelf header, book detail "Collector" line, comments, likes /
  comments / follows / friend-request / message / offer / want-match
  notifications, the Want List match line, Friends & Following rows,
  message picker + conversation list + thread header, market /
  trade / order cards and the buy-flow modals, Admin (reports,
  featured lists, shirt requests, contact inbox, latest joins /
  books), the Contact page's "signed in as" line, and his own
  MY BADGE header ("MY BADGE — THE FOUNDER"). Gallery and Admin
  search also match the shown name, so searching "founder" finds
  his books. His avatar initial follows the shown name ("T").
- **Stored data is never rewritten.** His profile still holds its
  real display name in the database (the Edit Profile form and the
  Contact form's name box still show him his own stored value —
  those are his own data-entry fields, not site identity). His
  @handle is untouched, so `?collector=` barcode links and every
  @mention keep working exactly as before. Fully reversible: drop
  the helpers' founder branch and his name returns everywhere.
  FLAGGED for Joshua: his handle is `@joshua` — his first name — so
  the handle printed next to "The Founder" still carries it.
  Changing the handle would change his collection link / barcode
  URL, so it was left alone for him to decide.
- **The redundant FOUNDER tag retired.** The three places that
  printed his name with a separate "FOUNDER" badge (featured card,
  gallery group head, profile header) now just say "The Founder" —
  the name carries it.
- **Mystery flavor, kept to one line.** His Artist Alley table sign
  reads "THE FOUNDER'S TABLE" (everyone else's stays "THIS
  COLLECTOR'S TABLE"), with one quiet italic line under it on his
  shelf only: "The Founder sees all." (`.founder-mystery` in
  styles.css). The featured strip header is now "THE FOUNDER'S
  PICKS", and member-facing copy that referred to him now says
  "The Founder" throughout: report modal + notice, Privacy, Terms,
  Guidelines, Contact page, and the Shop tab's "The Founder's own
  tables". One stray sighting removed: the profile form's example
  placeholder "e.g. Joshua" is now "e.g. ComicFan305".
- **Untouched:** every other member's name everywhere, all
  features and routing, values privacy, and `MCC_MARKET_OPEN`
  (still `false`; config.js not in this push).
- **Verified (2026-12-12):** `node --check` passes. The changed
  renderers were exercised in Node against fixture data (founder
  profile "Joshua"/@joshua + a second member): 32/32 checks —
  helpers, avatar initial, gallery cards, featured card + strip,
  Grail of the Week, Main Stage card, profile header / table line /
  mystery line (and their absence on a member's shelf), comments,
  notifications, want-list matches, book detail, MY BADGE header.
  A diff of the live served `app.js`/`styles.css` against the
  edited local files shows exactly this change and nothing else.
  Caveat, same as prior changes: no live in-browser tap-through
  from this agent context (the bundled Chromium here won't drive
  pages) — the touched surfaces are text-only swaps inside layouts
  that already fit longer member names, plus one short block line
  under the table sign inside the profile header's text column.

## The Founder's handle — @joshua becomes @thefounder (2026-12-12)

Joshua approved the follow-up the mystery change flagged: his
handle itself carried his first name, so it is renamed to match
the persona. Two halves — a data update still to run, and the
front-end work, which is live.

- **The data update is prepared, NOT yet run.**
  `supabase/rename-founder-handle.sql` (committed alongside this
  change) is a one-time SQL Editor run in the established pattern:
  a guard that stops the run if any OTHER member already holds
  'thefounder', then a single UPDATE scoped to the founder's row
  (`where handle = 'joshua' and is_founder`), then a proof SELECT.
  Uniqueness was verified against the live data before writing it
  (2026-12-12): no collector holds 'thefounder' in any case, and
  exactly one founder row exists (`f0000000-…-000000000001`,
  handle 'joshua'). The anonymous REST path cannot do this —
  profile updates are owner-only under RLS (a publishable-key
  PATCH matched zero rows) — and the Edit Profile form offers no
  handle field for an existing profile, so the SQL Editor is the
  route, exactly like add-shirt-requests.sql and
  add-contact-messages.sql before it. The founder guard trigger
  passes it (it returns early when auth.uid() is null).
- **The moment the SQL runs, everything follows on its own.** The
  front end resolves `?collector=<handle>` live from
  public_profiles and the MY COLLECTION BARCODE panel builds his
  link + QR from `profile.handle` — no code change needed for the
  new link `?collector=thefounder` to work or for his barcode
  panel to re-issue it. His `?collector=<collector-id>` link never
  changes. Display stays "The Founder" everywhere (the override
  keys on the founder flag, not the handle).
- **Old-link alias (live now, front end only, no schema change).**
  `collectorFromUrl()` gained one narrow fallback: if the
  requested handle matches no member AND is the retired 'joshua',
  it resolves to the profile holding 'thefounder'. Shirts and
  links already printed with `?collector=joshua` keep landing on
  his shelf. A future member registering 'joshua' wins the normal
  lookup first, so the alias can never hijack a real account.
- **Handle sweep.** The one member-facing hardcoded handle left —
  the create-profile form's handle placeholder "e.g. joshua" —
  now reads "e.g. comicfan305". Everything else prints handles
  from data. Historical setup docs (seed.sql, schema.sql,
  set-founder-covers.sql, web/README.md) still mention the
  original 'joshua' seed/claim — left as the record of how the
  founder row was created; the rename SQL above is the record of
  this change. shirt_requests rows already filed keep the handle
  snapshot from filing time; new requests carry the new handle.
- **Untouched:** every other member, all features, values
  privacy, and `MCC_MARKET_OPEN` (still `false`; config.js not
  in this push).
- **Verified (2026-12-12):** `node --check` passes. The resolver
  was exercised in Node against fixture profiles: 9/9 checks —
  new handle resolves, old handle aliases to it (any case), the
  collector-id link still resolves, an unknown handle still
  falls through, pre-rename data still resolves the old handle
  directly, and a hypothetical future 'joshua' member wins over
  the alias. Pre-push, the remote `web/app.js` at branch head
  matched the local pre-edit file blob-for-blob, so the push is
  the only diff; the SQL file is a new path, confirmed absent
  remotely. Caveat, same as prior changes: no live in-browser
  tap-through from this agent context, and the new link itself
  can only be exercised live once the SQL above has run.

## The Founder on the floor — welcome video + portraits (2026-12-12)

Joshua's direction: The Founder's face stays covered and unknown —
mysterious, NOT a villain — his images appear around the site in
appropriate places (e.g. pointing toward a feature), and his
welcome video greets visitors on the landing.

- **The media pattern is the repo's own.** This repo is pushed
  through a text-only connection (the snapshot push rejects binary
  files), which is why the logo has always ridden as a data URI in
  logo.js. The Founder's media follows exactly that pattern:
  `web/founder.js` carries the two portraits as data URIs
  (`window.MCC_FOUNDER_PORTRAIT`, the welcoming pose at the con
  entrance; `window.MCC_FOUNDER_POINTING`, the inside-the-hall
  pose gesturing toward an exhibit), and `web/founder-video.js`
  carries the welcome video the same way
  (`window.MCC_FOUNDER_VIDEO`). Both portraits were recompressed
  for the web (900px wide, WebP q80: 767 KB → 166 KB and
  787 KB → 177 KB); the video was re-encoded from the 9.0 MB
  master to 720×900 H.264/AAC at ~2.9 MB (20.07 s, faststart),
  and the embedded copy was decode-verified byte-identical to
  that encode. There are deliberately no .mp4/.webp files in the
  repo — there cannot be, over this connection.
- **Placement 1 — the landing (hero).** A "🎙️ A WORD FROM THE
  FOUNDER" panel inside the entrance marquee in index.html,
  under the hero proper, so it shows only on the Gallery view
  like the rest of the hero. The `<video>` (portrait 4:5 frame,
  native controls, playsinline, preload="none") ships with NO
  src: app.js sets its poster from founder.js at init, and the
  play overlay (▶ HEAR HIS WELCOME) is the tap target. The tap
  runs `playFounderVideo()`, which injects founder-video.js on
  demand, hands the data URI to the element, hides the overlay
  and plays — with sound, on a deliberate gesture; the landing
  never downloads the ~3 MB greeting uninvited, and a second tap
  reuses the loaded video. A failed load puts the overlay back
  with a plain notice.
- **Placement 2 — the floor map.** floorMapHtml() gained a host
  row: the POINTING portrait (fixed 4:5 box, lazy) stands beside
  the YOU ARE HERE heading — "The Founder points the way — pick
  a hall, take your time." — gesturing down at the nine cards.
- **Placement 3 — the Key Vault entry.** vaultEntryHtml() is a
  flex row now: the copy and ENTER THE VAULT button in a
  min-width:0 grow column, the welcoming PORTRAIT at the right
  edge in the vault's gold. The pointing pose is used only at
  the floor map, the portrait only here and as the video poster,
  so no screen repeats an image.
- **Bonus — his own shelf.** viewProfileHtml() shows the same
  small portrait at the head of The Founder's shelf only (next
  to THE FOUNDER'S TABLE); every other member's shelf is
  untouched, verified by fixture.
- **Untouched:** all features, every other member, values
  privacy, the "The Founder" display override, and
  `MCC_MARKET_OPEN` (still `false`; config.js not in this push).
- **Verified (2026-12-12):** `node --check` passes on app.js,
  founder.js and founder-video.js. The three changed renderers
  plus the video lazy-load path were exercised in Node against
  fixtures (the real founder.js / founder-video.js payloads):
  26/26 checks — floor map and vault carry the right poses with
  alt "The Founder", the founder's shelf carries the portrait
  and a member's shelf does not, a tap injects founder-video.js
  exactly once, the video src becomes the MP4 data URI, the
  overlay hides, play() fires. The pre-push diff against remote
  head `cdcaeb55` showed exactly this change set and nothing
  else. Fit: the new boxes are fixed-aspect and width-capped
  (frame min(100%, 19rem); floor-map figure 6.4rem beside a
  min-width:0 text column; vault figure 5.4rem beside a
  min-width:0 grow column; shelf portrait rides .shelf-head's
  existing flex-wrap), so at 360px — the tightest of the
  360/375/390/414/430 gate — every row resolves inside the
  screen with room to spare. Caveat, same as prior changes: no
  live in-browser tap-through from this agent context (the
  bundled Chromium refuses non-brokered launches); the served
  files were verified byte-for-byte after the deploy.

## Founder media swap — Hub marquee + welcome video v2 (2026-12-12)

Joshua's edits to the Founder media shipped earlier today: the
background marquee should carry the site's own name, and the
welcome video should drop the line about his face being hidden.
Placements, markup, copy and behavior are unchanged — only the
two media payloads moved.

- **Portrait (`web/founder.js`).** The `MCC_FOUNDER_PORTRAIT`
  payload is the re-rendered welcoming portrait: same pose, same
  art, but the marquee behind him now reads "THE COLLECTOR'S
  HUB" instead of "MIAMI COMIC CON". Recompressed with the same
  spec as before (900×1125, WebP q80; 923 KB master → 189 KB).
  Because the poster, the Key Vault entrance and his shelf head
  all read this one payload, all three updated in the same move.
  The `MCC_FOUNDER_POINTING` payload is byte-for-byte untouched.
- **Video (`web/founder-video.js`).** The `MCC_FOUNDER_VIDEO`
  payload is welcome video v2 (9.1 MB master): the same greeting
  minus the hidden-face line, with the backdrop marquee reading
  THE COLLECTOR'S HUB. Re-encoded with the same spec as before
  (720×900 H.264/AAC, faststart, 20.07 s, 2,945,821 bytes), and
  the embedded copy was decode-verified byte-identical to that
  encode. Frame grabs from the encode show the COLLECTOR'S HUB
  marquee in frame; duration and streams match the brief (no
  local transcription tool, so the dropped line is verified by
  the master's provenance plus duration/streams, not by ear).
- **Untouched:** every placement and renderer, all features,
  values privacy, the "The Founder" display override, and
  `MCC_MARKET_OPEN` (still `false`; config.js not in this push).
- **Verified (2026-12-12):** `node --check` passes on founder.js
  and founder-video.js. Pre-push, the served founder.js and
  founder-video.js matched the local pre-change files exactly
  (no divergence from remote head `ed98f83f`). Media push commit
  `5e0932e7`; after the deploy the served files were verified
  byte-for-byte against local and the homepage returned 200.

## The Pre-Show — the Founder's welcome as the entry experience (2026-12-12)

Joshua's direction: the welcome video should be the first thing a
visitor sees the moment they enter the site — "kinda like a comic
would do it, kinda like a theme park ride intro." The greeting now
opens as a pre-show before the floor.

- **The overlay (`web/index.html` `#site-intro`, styles in
  `web/styles.css`).** A full-screen fixed overlay (z-index 90,
  near-black `#0B0B10`) holding one marquee card in the site's
  design system: bulb rows top and bottom, a "🎬 THE PRE-SHOW"
  kicker, the hanging-sign title "BEFORE YOU ENTER THE FLOOR…",
  the line "The host of the Hub has a word for you.", the portrait
  video frame, and an actions row. It ships `hidden` and inert —
  if scripts fail it never renders, so it can never block the
  floor.
- **Autoplay reality, handled.** Browsers refuse autoplay with
  sound, so the greeting autoplays MUTED (the shared payload is
  loaded for the intro — the one exception to the hero panel's
  tap-only rule). **🔊 TAP FOR SOUND** restarts it from the top
  with sound and retires itself. **ENTER THE FLOOR ↓** (the hero's
  own `.btn-marquee`) is visible from the first second, a plain ✕
  sits in the corner, and Escape dismisses too — nobody is
  trapped. When the greeting ends, the sub-line becomes "The
  floor is yours, collector." and ENTER pulses as the screen's
  hero (`.intro-enter-hero`). Dismissal fades the overlay out,
  pauses the video and unlocks the page scroll (`body.intro-open`).
- **Once per visit.** A `sessionStorage` flag (`mcc_intro_seen`)
  is set the moment the pre-show opens: moving around the app or
  refreshing within the visit never replays it; a fresh visit
  (new session) gets it again, signed-in members included. No
  permanent opt-out and no setting, per the brief. A
  password-reset landing (`#…&type=recovery`) skips the pre-show
  entirely — and doesn't burn the flag — so the reset form is
  never stepped in front of.
- **Failure is a door, not a wall.** If the payload script errors,
  the video errors, or muted autoplay is refused, the poster stays
  up with a play button and (for load failures) the plain note
  "His welcome wouldn't load — but the floor is open."; ENTER
  works throughout. Setup is wrapped so a throw anywhere in it
  hides the overlay and frees the scroll.
  `prefers-reduced-motion`: no autoplay and no payload download —
  the poster still, a play button (which starts the greeting WITH
  sound, with native controls), and ENTER; the fade and the ENTER
  pulse are disabled in CSS.
- **One payload, two doors (`web/app.js`).** The hero panel's
  inline script injection became a shared promise-cached loader,
  `ensureFounderVideo()` (resets on failure so a later tap can
  retry); `playFounderVideo()` keeps its exact old behaviour on
  top of it. Whichever door asks first injects `founder-video.js`;
  the other reuses `window.MCC_FOUNDER_VIDEO` — no second copy is
  shipped or downloaded. The hero's "A WORD FROM THE FOUNDER"
  panel is otherwise untouched.
- **Fit gate.** The frame is `width: min(100%, 19rem, 40svh)` at
  the video's 4:5 (so at most 50svh tall), centred in a card
  capped at 26rem; the overlay itself scrolls as a last resort.
  Stack arithmetic from the shipped numbers fits every gate
  viewport with room to spare (worst case 360×568: ~517px of
  stack in a 568px viewport).
- **Untouched:** the landing under the intro, every feature,
  values privacy, the "The Founder" display override, and
  `MCC_MARKET_OPEN` (still `false`; config.js not in this push).
- **Verified (2026-12-12):** `node --check` passes on app.js. The
  flow was exercised in a jsdom fixture harness against the REAL
  index.html, the real founder.js payloads and the real app.js
  region: 58/58 checks — first visit shows the intro and sets the
  flag, poster is the portrait, muted autoplay from the shared
  payload, ended-state makes ENTER the hero, dismiss pauses and
  fades out, no replay in the same visit, payload injected exactly
  once across intro + hero panel, TAP FOR SOUND unmutes and
  restarts, payload-error path fails soft with ENTER working,
  reduced-motion path never autoplays or downloads, recovery
  landings skip, fresh sessions replay, plus the static wiring
  checks and the fit arithmetic above. The pre-push diff against
  remote head `65c0ec4a` showed exactly this change set (pure
  additions in index.html/styles.css; in app.js only the loader
  refactor, the Escape line, and additions). Code push commit
  `b4754831`; after the deploy, the served index.html / app.js /
  styles.css (and the untouched config.js) match local byte for
  byte by SHA-256 and the homepage returns 200. Caveat, same as
  prior changes: no live in-browser tap-through from this agent
  context — the checks above are fixture- and arithmetic-based,
  with the live byte-match confirming what actually shipped.

## The Pre-Show goes poster-first (2026-12-12, later)

Joshua's design change, approved the same evening the muted-
autoplay version above shipped (code `b4754831`): one tap, full
voice — "like a ride pre-show about to start." The autoplay
version was live only briefly; this entry and the one above are
both kept so the record shows the change, not just the result.

- **What changed.** The intro no longer autoplays anything. It
  opens on The Founder's portrait filling the framed panel (the
  video's poster, set from `founder.js` as before) with the big
  play overlay visible from the first frame:
  **▶ HEAR THE FOUNDER'S WELCOME**. That first tap is a
  sound-allowed gesture, so the greeting starts **with full
  sound** and gains its native controls — no muted pass, no
  restart, no 🔊 TAP FOR SOUND button (the button, its `intro-
  sound` action, the `introSoundOn()` function and its CSS are
  all removed, along with the `muted` attribute on the intro
  `<video>`). The payload is not even downloaded until the tap:
  `initIntro()` now only sets the poster, unhides the overlay and
  wires the ended/error listeners — it never calls the loader or
  `play()` (asserted in the harness against the function body).
- **What didn't.** Everything else from the entry above stands:
  ENTER THE FLOOR visible from the first second and pulsing as
  the hero when the greeting ends (sub-line becomes "The floor
  is yours, collector."), the corner ✕ and Escape, once per
  visit via the `mcc_intro_seen` sessionStorage flag (members
  included, no opt-out), the password-reset landing skip, the
  shared `ensureFounderVideo()` payload with the hero panel, and
  the fail-soft paths — a failed load now simply leaves the
  portrait, the play button, the "wouldn't load" note and ENTER
  in place. `prefers-reduced-motion` needs no branch anymore:
  every visitor gets the same still poster and buttons, and
  there is no motion difference to honour (the CSS still kills
  the fade and the ENTER pulse under reduced motion).
- **Verified (2026-12-12):** `node --check` passes on app.js.
  The jsdom fixture harness was rewritten for the poster-first
  flow and re-run against the real index.html, founder.js and
  app.js region: 62/62 checks — poster + play button up front,
  zero plays and zero downloads on open, the tap plays the shared
  payload unmuted with controls and hides the button, the tap is
  what injects founder-video.js (once, shared with the hero
  panel), the error path fails soft, reduced-motion is the same
  screen, recovery landings skip, fresh sessions replay, no
  autoplay remnants anywhere (`intro-sound`/`muted = true` greps
  are empty), and the same fit arithmetic at 360–430px. The
  pre-push diff against remote head `7b3dbdcf` showed exactly the
  poster-first conversion and nothing else. Code push commit
  `17bdc752`; after the deploy, the served index.html / app.js /
  styles.css (and the untouched config.js) match local byte for
  byte by SHA-256 and the homepage returns 200. Same standing
  caveat: no live in-browser tap-through from this agent context.

## The Founder's Universe goes noir — the graphic-novel reskin (2026-12-12)

Joshua approved the graphic-novel noir mockup ("Let's do it.
Those aesthetic looks cool. Like a real comic.") and the whole
site changed its clothes again — the same way the convention
rollout worked, this is a styles.css-led reskin plus one piece of
masthead markup, and nothing else. Files changed:
`web/styles.css` (one `@import` line widened, plus one appended
"noir" section at the end) and `web/index.html` (the issue corner
box only). app.js, config.js and every data file are untouched;
`MCC_MARKET_OPEN` is still false.

- **The system.** Cinematic graphic-novel noir: a deep
  charcoal-black ground (`--bg #0a0a0b`, warm-ivory text) with the
  faintest pink bloom at the top of the page; wide panels with
  THIN 1px borders and small radii; hot pink #FF2E88 demoted from
  paint to neon light (pressed-tab underline, outlined primary
  buttons, the section numbers, glows); warm amber/gold takes
  over every job the electric blue used to do through a single
  token remap (`--blue` now resolves to `#d9a13b`, so links,
  signed badges, poll fills and date chips all glow gold at
  once). The chunky hard-shadow plaque system retires in full:
  every hard offset shadow is gone, and EVERY tilt the marquee
  system shipped (tagline chip, Founder panel tag, floor-map
  plaques, the badge card, all three Founder images, the stage
  middle card) is set back to 0° — the page is straight panels
  on one grid, per Joshua's "clean, not messy" rule.
- **Numbered section bars.** Section headers are now the
  mockup's slim chapter bars: a pink index number, the plain
  name in condensed letterspaced capitals (Oswald, loaded in the
  same font import; EB Garamond italic serif rides along for
  narration), and a hairline underneath. The numbers are pure
  CSS counters scoped to `#app`, so each view renumbers itself
  from 01 in DOM order with no markup or copy changes: the
  Exhibit Hall runs Founder's Picks 01 → Wall of Grails 02 →
  Key Vault 03 → Panel Room 04 → Exclusives Board 05 → Coming
  Soon 06 → Free Reads 07 → Fresh on the Floor 08; Admin reads
  like a ledger, 01–10. View titles, the heat/upcoming titles
  and the sub-titles all take the bar; the floor-map title, the
  badge-strip title, the Main Stage sign and the shelf head
  ("MY BADGE — <NAME>") take the same typography unnumbered
  (wayfinding and a member's own name are not chapters). The
  hanging-sign cables are gone — the `::before` that drew them
  now prints the number.
- **Narration.** Subtitles and ledes became the mockup's caption
  voice: italic EB Garamond in warm ivory behind a slim pink
  tick (`.view-sub`, the hero lede, the Pre-Show sub, the floor
  host line, the stage welcome, On This Day details, the Key
  Vault descriptions, the closed-floor note). Body copy stays
  the clean sans it was; comic character comes from the panels,
  captions and art, not from hard-to-read fonts.
- **Masthead.** The MAGIC CITY CULTURE bubble letters stay (they
  are the brand, font pinned to Archivo Black because
  `--font-display` now means Oswald) but are recolored: ivory
  fill, thin dark stroke, a soft pink under-glow, and the blue
  drop shadow is gone. New beside it on wide screens (≥1000px):
  the issue corner box from the mockup — NO. 01 / 2026 /
  MIAMI, FL in a thin frame at the masthead's right
  (`index.html`, `aria-hidden`, pure decoration; on phones the
  fitted title needs the whole width, so the box simply isn't
  there).
- **Per area.** The marquee bulb rows (hero, Pre-Show card,
  closed-market notice, footer rule) collapse into one
  gold-to-pink hairline drawn four ways; the tagline chip
  straightens into a slim black caption bar; ENTER THE FLOOR is
  a dark button with a pink outline. The Main Stage sign is
  letterspaced ivory over the hairline and its cards lose the
  hard pink offset for hairline panels with slim dark tags (the
  wide-screen middle card sits back in line). Floor-map plaques
  come down off their cables into straight dark panels; the
  badge card becomes a dark credential with a pink-outlined
  band and ivory barcode bars. The Founder's three appearances
  keep their art and places — frames go thin with deep soft
  shadows and a faint pink glow. Book cards are calm panel
  tiles: hairline borders, even grids, and the halftone on
  placeholder tiles drops to a whisper. Panels, rows, modals
  and inputs all take the 1px system; the Key Vault and Grail
  gold frames thin to a 1px muted-gold line; member panel tags
  become slim dark chips with gold letterspaced text. Nav,
  buttons, chips, tabs and footer links all carry 48px+
  targets.
- **Kept readable on purpose (flagged, not forced).** The
  carousel arrows and dots and the in-card like pill stay
  compact — growing them to 48px would break the fixed-height
  carousel tracks; order-status pills keep their coloured fills
  and book badges keep theirs (small fills carry meaning; the
  signed badge now reads gold via the token remap, and the KEY
  badge is an ivory fill). The shelf head takes no chapter
  number. Member-chosen message bubble colours and lettering
  are untouched, as are all features: the poster-first
  Pre-Show, the Founder video payload, the Key Vault and its
  key notes, collection import, the signings list, messages,
  friends, admin, "The Founder" display override and values
  privacy.
- **Also this session:** a planned site theme-music wiring was
  cancelled by Joshua before any part of it was built — no
  audio payload, toggle or element exists or was removed; there
  was nothing to take out.
- **Verified (2026-12-12):** a CDP-driven headless-Chrome gate
  (stubbed Supabase fixtures; the sandbox proxy refuses Chrome's
  tunnel to public CDNs, so supabase-js was served from a local
  copy and the font CSS stubbed — computed font stacks still
  assert correctly, glyphs fall back locally) ran visitor /
  member / founder scenarios: 123/129 automated checks, the 6
  exceptions being the harness's own read of `counter()` content
  (Chrome returns the unresolved expression), which was then
  verified visually instead — scrolled 390px screenshots show
  "08 — FRESH ON THE FLOOR" closing the gallery sequence and
  Admin numbering 01 ADMIN / 02 REPORTS, the straightened
  floor map, the dark badge card, and the Founder's shelf with
  its stress-value bubble fitting. Zero element spill at
  360/375/390/414/430px across gallery, market (closed), trade
  (closed), signings, dealers room, shelf, messages, admin,
  the Key Vault, profiles, the book detail modal and the
  privacy page; no page exceptions in any scenario; the
  Pre-Show still opens on a fresh visit and dismisses on ENTER.
  The pre-push sync-base check confirmed remote head `97e1820b`
  matched the local files byte for byte. Code push commit
  `0219219f` (web/styles.css, web/index.html). Same standing
  caveat: no live in-browser tap-through from this agent
  context.

## The Founder's Universe — the restructure: doors, The Counter, The Wall (2026-12-13)

Joshua's direction (2026-12-13, ~02:14 EST): he loves the Hub
idea but doesn't know what people would like; Alfred gave a
trend-based assessment and a full design blueprint — "a comic
shop after dark, run by a man nobody's ever seen" — and Joshua
said "Ok make it happen alfred whatever you think is best."
Full creative direction granted. This build is STRUCTURE and
RHYTHM on top of the noir system that shipped hours earlier —
no new skin, no feature removed; entrances were relocated only.

- **Landing simplification (item 1).** The hero is now pure
  masthead dressing: logo, PRESENTS, the bubble-letter H1, the
  tagline and the Founder video panel stay; the lede paragraph,
  the "comic convention that never closes" line and the ENTER
  THE FLOOR button are gone (the tabs + the new doors do that
  job). The old `#main-stage` band is removed from index.html
  and from `render()`. The gallery view now opens with the
  SPLASH: one narration caption ("You're not just a reader here
  — you're part of the culture. Come on in.") and THREE DOORS —
  WALK THE FLOOR (scrolls to Exhibit Hall `#sec-fresh`), SHOW
  YOUR SHELF (My Badge; visitors land on the join path via the
  existing `gotoShelf()`), THIS WEEK (scrolls to The Counter).
  The floor map moved BELOW The Counter and The Wall; the rest
  of the floor (badge strip, featured strip, Wall of Grails,
  Key Vault entrance, poll, Heat and Coming Soon carousels,
  Free Reads, Fresh on the Floor) keeps its order underneath.
  Design decision: the Founder video panel stays in the static
  hero — moving it into the re-rendered `#app` would reset
  playback on every render.
- **THE COUNTER — "THIS WEEK" (item 2).** One chapter-banded
  section (`#the-counter`, takes a chapter number through the
  existing `.heat-title` counter — screenshots confirm it reads
  01 on the landing) gathering existing data only: HOTTEST
  RIGHT NOW (top 3 Heat books, SEE ALL → the Heat carousel),
  ON THIS DAY IN COMICS (today's entry from onthisday.js, SEE
  ALL → the Free Reads section, which carries the full strip),
  COMING SOON (top 3 Up & Coming, SEE ALL → the carousel, which
  now carries `id="sec-upcoming"`), SIGNINGS — COMING UP (the
  soonest 3 upcoming signings from signings.js, SEE ALL →
  Autograph Alley), THIS WEEK'S PULLS and COVER BATTLE (below).
  Sub-panel heads use a dedicated `.counter-head` class on
  purpose: the chapter counter counts The Counter once, never
  its panels.
- **THE WALL (item 3).** Grail of the Week reframed as "ON THE
  WALL — STORY OF THE WEEK": same ISO-week pick over members'
  `is_grail` books, presented big (large cover, display-type
  title, owner link with the Founder override). The story line
  is composed ONLY from the book's existing public fields
  (variant, signed-by, grade, cover types, remark flag) — the
  gallery view carries no notes field and private
  `comic_values` notes are never read here. When a book has no
  such facts, a Founder-voice caption runs instead ("Every
  grail has a story. This one's still being told — ask its
  owner why this book, of all books." — The Founder). No
  member's story is ever invented. `grailOfWeekHtml()` and
  `mainStageHtml()` are deleted; `stageThumbHtml()` is kept
  and reused by The Counter.
- **COVER BATTLE (item 4).** Two Key Vault landmark keys face
  off as styled tiles (`keyCoverComic` dresses a key as a book
  for the existing cover renderer): live percentages, vote
  counts, one vote per member per battle, members can change
  their pick. The pairing lives in a small static data file,
  **web/battles.js** (`window.MCC_BATTLE` — battle id, question,
  the two key ids, and a `champion` slot for the reigning
  winner's line); weekly rotation = edit that one file (move
  the winner into `champion`, new id + two new key ids) and
  push it. First battle (2026-w50): Amazing Fantasy #15 vs
  Incredible Hulk #181; champion is null — no fabricated
  winner. Votes live in a new Supabase table
  `cover_battle_votes` mirroring `poll_votes` exactly (PK
  (battle_id, collector_id); public select; insert/update/
  delete own via `public.current_collector_id()`). SQL:
  **supabase/add-cover-battles.sql** (also folded into
  supabase/schema.sql). ⚠️ THE SQL HAS NOT BEEN RUN — until it
  is run in the dashboard, `loadBattles()` fails soft and the
  battle panel simply does not render (verified in the gate);
  everything else on the landing is unaffected.
- **WEDNESDAY PULLS (item 5).** In The Counter: books members
  added since the most recent Wednesday (gallery `created_at`,
  wishlist/sold excluded, cap 12) as a horizontal snap rail of
  covers with owner names (Founder override applies); tapping a
  card opens the book. Empty state is the Founder's line:
  "Wednesday is coming. What will you bring me?"
- **A WORD FROM THE FOUNDER (item 6).** A small panel under
  The Counter (portrait + one line), rotating weekly by
  ISO-week date math over 7 in-voice lines in
  **web/founder-words.js** (`window.MCC_FOUNDER_WORDS`). Static
  file, no admin UI in v1.
- **FIRST-BOOK NUDGE (item 7).** On My Badge, a member whose
  shelf is empty sees a warm gold-edged panel — "Your shelf is
  empty, collector. Every legend starts with one book." — with
  an ADD YOUR FIRST BOOK button into the existing add flow,
  replacing the old one-line empty message. Non-empty shelves
  never see it (verified for the founder's shelf in the gate).
- **CSS.** One appended section in styles.css ("THE FOUNDER'S
  UNIVERSE — the restructure") in the shipped noir language:
  hairline panels, straight corners, pink as neon only, EB
  Garamond italics for narration, ≥48px targets on every new
  control (doors are 64px). Dormant `.main-stage` / `.stage-*`
  / `.grail-week` rules from earlier builds were left in place
  intentionally, as with prior retirements.
- **Verified (2026-12-13):** `node --check` clean on app.js,
  battles.js, founder-words.js. A CDP headless-Chrome gate
  (this build's Chromium needs its WebGL domain-policy switches
  and refuses loopback HTTP under Local Network Access checks,
  so the harness served the real web/ files over file:// with
  the Supabase REST/auth surface stubbed by fixtures and
  supabase-js served from a local copy) ran 54/54 checks:
  visitor (doors/counter/wall order, pulls incl. wishlist
  exclusion, battle 75/25 visitor tallies, Founder masking —
  the stored name never renders), visitor with the battle
  table MISSING (panel hidden, counter intact, no errors),
  member vote flow (POST on first vote → 60/40 + YOUR PICK;
  PATCH on change of pick → 80/20), empty-shelf member
  (nudge shows; its button opens the book form), founder
  (MY BADGE — THE FOUNDER; no nudge; market/trade/radar/
  shop/messages/admin all render), and the Pre-Show still
  opening and dismissing on a fresh visit. Fit gate: zero
  document width overflow and zero element spill at
  360/375/390/414/430px (the off-screen `.sr-only` label and
  the pulls rail's own scroll content excluded by design).
  Scrolled 390px screenshots confirm the doors, The Counter
  wearing chapter 01, the battle tiles and bars, and The Wall
  with its facts line + Founder caption + the rotating word
  panel. Pre-push divergence check: remote head `e6f4a272`
  matched the sync record; index/app/styles unchanged since
  their sync bases; schema.sql compared directly — local is
  remote plus exactly the appended battle block; the three
  new files confirmed absent remotely. Code push commit
  `33e41c8c` (web/index.html, web/app.js, web/styles.css,
  web/battles.js, web/founder-words.js,
  supabase/add-cover-battles.sql, supabase/schema.sql).
  Post-push: all five served web files byte-match local
  (SHA-256) at magic-city-culture.vercel.app, homepage 200,
  and live config.js still reads `MCC_MARKET_OPEN = false`.
  Same standing caveat: no live in-browser tap-through from
  this agent context.
- **⚠️ ONE MANUAL STEP REMAINS:** run
  `supabase/add-cover-battles.sql` in the Supabase dashboard
  SQL Editor (project `ekdgbjnztnfrfjrhljpz`). Until then the
  Cover Battle panel stays hidden by design.

## The Founder recast — the mentor (2026-12-13)

Joshua's direction: The Founder changes character. The hooded
figure is retired; The Founder is now a serene, all-knowing
MENTOR — a distinguished bald man in a tailored suit who
understands everyone in his hall (an original character in the
telepathic-headmaster archetype). He does not hide — he
understands. Same placements, new man.

- **Portraits (`web/founder.js`).** Both payloads replaced from
  the new masters, same spec as before (900×1125, WebP q80).
  `MCC_FOUNDER_PORTRAIT` is the master seated in his observatory
  above the convention floor (807 KB master → 172,060 bytes) —
  because the pre-show poster, the hero welcome panel's poster,
  the Key Vault entrance, his shelf head and the Word From The
  Founder panel all read this one payload, all five updated in
  the same move. `MCC_FOUNDER_POINTING` is the same man inside
  the hall, presenting the exhibits (1,008 KB master → 203,452
  bytes), still used only at the floor map. The file's header
  comment was rewritten for the new character.
- **Video (`web/founder-video.js`).** `MCC_FOUNDER_VIDEO` is
  welcome video v3 (8.3 MB master): the mentor introduces
  himself as the man who knows every mind that walks through
  his door — no hidden-face content anywhere. Re-encoded with
  the same spec as before (720×900 H.264 + AAC 96k, faststart,
  20.07 s, 2,981,970 bytes). Frame grabs from the master, the
  embedded copy and the served copy all show the mentor in his
  observatory; embedded and served payloads decode
  byte-identical to the encode (SHA-256 checked).
- **Copy sweep.** Every reference to the old character was
  found and rewritten in the new voice:
  * app.js, the floor map's host line (the only member-facing
    line tied to the old pose): "The Founder points the way —
    pick a hall, take your time." → "The Founder presents the
    floor — pick a hall, take your time."
  * index.html's hero comment, styles.css's Founder-section and
    floor-map comments, and founder.js's header: "masked host —
    face covered, identity unknown" wording replaced with the
    mentor description.
  * founder-words.js: the header's voice note now reads
    "serene and all-knowing, warm — a mentor who understands
    everyone in his hall." The 7 rotating lines themselves
    needed no changes — none depended on the hood or the
    shadow; "I read every shelf. Yes, yours too." and "I know
    which grail you're hunting. Don't worry — I won't tell."
    were already mentor-knowing lines. Count and weekly
    rotation untouched.
  * Kept exactly as they were, on purpose: the shelf line
    "The Founder sees all." (it fits the mentor even better),
    all alt texts ("The Founder"), and the display-name
    override — Joshua himself is still known on the site only
    as The Founder; that was never about the character's face.
  * keys.js mentions of masks/hoods are comic-book facts about
    Deadpool and Spider-Gwen, not the persona — untouched.
- **Untouched:** every placement, the pre-show flow, all
  features, values privacy, and `MCC_MARKET_OPEN` (still
  `false`; config.js not in this push).
- **Verified (2026-12-13):** `node --check` passes on
  founder.js, founder-video.js, founder-words.js and app.js.
  Pre-push, the served copies of all six files matched local
  exactly and the remote head matched the sync record
  (`4d1f7e37`) — no divergence. Code push commit `4b15047c`
  (web/founder.js, web/founder-video.js, web/app.js,
  web/index.html, web/styles.css, web/founder-words.js);
  snapshot sync record entry 51. Post-push: all six served
  files byte-match local, the served payloads decode to the
  new encodes, homepage 200, and live config.js still reads
  `MCC_MARKET_OPEN = false`. Same standing caveat: no live
  in-browser tap-through from this agent context.

## The Founder recast — the ageless showman (2026-12-13)

Joshua recast The Founder a third time, hours after the mentor:
the seated bald mentor is out. The Founder is now AGELESS — he
looks youthful and vital, with silver in his dark wavy hair,
but he is ancient ("since before the world had a name for what
we do") — and dramatic: a showman in a long dark coat and ivory
waistcoat, part solemn prophet, part joyful creator presenting
his park. One original character in both new images and in the
new video; nothing about the site's structure changed.

- **Portraits (`web/founder.js`).** Both payloads replaced from
  the new masters (WebP q80). `MCC_FOUNDER_PORTRAIT` is the
  master in his observatory above the Miami convention,
  one hand open in welcome (994 KB master → 900×1125, 204,366
  bytes) — the pre-show poster, the hero welcome panel's
  poster, the Key Vault entrance, his shelf head and the Word
  From The Founder panel all read this one payload, so all
  five updated in the same move. `MCC_FOUNDER_POINTING` is the
  same man inside the hall, arms open presenting the floor
  (966 KB master → 900×1350, 250,188 bytes), still used only
  at the floor map; its host line ("The Founder presents the
  floor — pick a hall, take your time.") stayed accurate and
  was kept. The file's header comment was rewritten for the
  new character.
- **Video (`web/founder-video.js`).** `MCC_FOUNDER_VIDEO` is
  welcome video v4 (24.5 MB master): a full SIXTY seconds —
  the welcome, a tour of the hall, and his purpose stated
  plainly: this place exists so collectors can talk about and
  show off their collections. Encoding note: the push
  connection rejected the first two encodes with HTTP 413
  (a ~7.0 MB 720×900 encode, then a ~4.9 MB one — the request
  body limit sits below both once base64 rides along), so the
  shipped encode is 640×800 H.264 + AAC 64k, faststart,
  60.07 s, 3,258,681 bytes — the same practical ceiling the
  v3 file lived under. Frame grabs from the master, the
  embedded copy and the served copy all show the new man —
  youthful, silver-streaked, long coat — and the face stays
  clean at this size; embedded and served payloads decode
  byte-identical to the encode (SHA-256 checked).
- **Copy sweep.** The persona descriptions were updated from
  "mentor" to the ageless showman wherever they appear:
  founder.js's and founder-video.js's headers (rewritten),
  founder-words.js's voice note ("ageless and all-knowing,
  warm and dramatic — a showman who has watched every
  beginning and still loves every arrival"), index.html's
  hero comment, and styles.css's Founder-section comment.
  Both video aria-labels in index.html now say "a one-minute
  greeting" (they said 20-second). The 7 rotating
  founder-words lines needed no changes — none depended on
  the bald head or the chair; "The Founder sees all." on his
  shelf was kept (an ancient who has watched everything —
  it fits him better than ever), as were all alt texts and
  the display-name override.
- **Untouched:** every placement, the pre-show flow
  (poster-first, tap to play — the 60-second runtime changes
  nothing), all features, values privacy, and
  `MCC_MARKET_OPEN` (still `false`; config.js not in this
  push).
- **Verified (2026-12-13):** `node --check` passes on
  founder.js, founder-video.js and founder-words.js.
  Pre-push, the remote head matched the sync record
  (`1799061e`) and the served/local copies of the three
  copy-edited files differed from remote by exactly these
  edits — no divergence. The push went in two commits
  because of the 413 above: code commit `c4ace55f`
  (web/founder.js, web/index.html, web/styles.css,
  web/founder-words.js), then video commit `02cd33ef`
  (web/founder-video.js); snapshot sync record entries
  53–54. Post-push: all six served files byte-match local,
  the served payloads decode to the new assets, homepage
  200, and live config.js still reads
  `MCC_MARKET_OPEN = false`. Same standing caveat: no live
  in-browser tap-through from this agent context.

## The Founder, final design — Joshua himself (2026-12-13)

Joshua settled The Founder's design for good: the face is
his own. Built from his photo — the long silver-streaked
hair, the full grey-flecked beard, the glasses — in the
long dark coat and ivory waistcoat of the showman design.
The character he plays is unchanged (the hall's ageless
host, a dramatic showman who has been collecting since
before the world had a name for it), but the man is now
the site's real founder; the ageless showman stranger of
the previous design is retired, like the hooded figure
and the seated bald mentor before him.

- **Portraits (`web/founder.js`).** Both payloads replaced
  from the new masters (WebP q80). `MCC_FOUNDER_PORTRAIT`
  is The Founder in his observatory above the Miami
  convention at night, one hand extended in welcome
  (902 KB master → 900×1203, 196,582 bytes) — the pre-show
  poster, the hero welcome panel's poster, the Key Vault
  entrance, his shelf head and the Word From The Founder
  panel all read this one payload, so all five updated in
  the same move. `MCC_FOUNDER_POINTING` is the same man
  inside the hall, arms open under THE FOUNDER banner
  (953 KB master → 900×1203, 233,680 bytes), still used
  only at the floor map; its host line ("The Founder
  presents the floor — pick a hall, take your time.")
  stayed accurate and was kept. The file's header comment
  was rewritten: The Founder is Joshua himself, in his
  own likeness.
- **Video (`web/founder-video.js`).** `MCC_FOUNDER_VIDEO`
  is the final welcome (37 MB master): FIFTY seconds —
  Joshua, in his own face throughout, names the site
  ("Magic City Culture, and The Collector's Hub"), says
  why he built it, tours the floor naming its real areas
  (the Exhibit Hall, the Key Vault, The Counter, The Wall,
  Signings, the Dealers Room) and closes on the welcome
  home. Encoded to the same practical ceiling as v4:
  640×866 H.264 + AAC 64k, faststart, 50.07 s, 3,271,725
  bytes. (The master is 768×1040, so the encode keeps its
  native frame at 640 wide rather than cropping to
  640×800.) Frame grabs from the master, the embedded
  copy and the served copy all show Joshua —
  silver-streaked hair, grey-flecked beard, glasses —
  greeting at the shelves and presenting at the Key Vault
  doors; embedded and served payloads decode
  byte-identical to the encode (SHA-256 checked).
- **Copy sweep.** The persona descriptions now say plainly
  that The Founder is Joshua himself, in his own likeness:
  founder.js's and founder-video.js's headers (rewritten),
  founder-words.js's voice note, index.html's hero
  comment, and styles.css's Founder-section comment. Both
  video aria-labels in index.html now say "a 50-second
  welcome and tour of the Hub from its founder" (they said
  one-minute). Member-facing copy otherwise unchanged:
  the 7 rotating founder-words lines, "The Founder sees
  all." on his shelf, all alt texts and the display-name
  override all stay. One stale line noticed and left as
  in the last swaps: the hero panel note still reads
  "Twenty seconds, straight from the host himself."
  under what is now a 50-second video.
- **Untouched:** every placement, the pre-show flow
  (poster-first, tap to play), all features, values
  privacy, and `MCC_MARKET_OPEN` (still `false`;
  config.js not in this push).
- **Verified (2026-12-13):** `node --check` passes on
  founder.js and founder-video.js. Pre-push, the remote
  head matched the sync record (`b765d469`) and the
  remote copies of the three copy-edited files differed
  from local by exactly these edits — no divergence. The
  push went in two commits, as with v4: code commit
  `9991e3bc` (web/founder.js, web/index.html,
  web/styles.css, web/founder-words.js), then video
  commit `a8021a59` (web/founder-video.js); snapshot sync
  record entries 56–57. Post-push: all six served files
  (the five above plus config.js) byte-match local, the
  served payloads decode to the new assets, homepage
  200, and live config.js still reads
  `MCC_MARKET_OPEN = false`. Same standing caveat: no
  live in-browser tap-through from this agent context.

## The Founder, definitive design — the Collector-King (2026-12-13)

Joshua's final word on The Founder's design: not his literal
face on the site ("kind of narcissistic"), but an original
character custom-made in his image — the Collector-King, a
fictional man carrying Joshua's signature look: the long
wavy silver-streaked hair, the full grey-flecked beard, the
round glasses, the long dark coat over an ivory waistcoat.
Members who know Joshua will see him in the character; the
man on the floor is a character. Same fictional man in both
portraits. He replaces the own-likeness design of the
previous entry, which was live only briefly (that swap's
agent was reported cancelled mid-flight, but its pushes had
in fact landed — commits `9991e3bc`, `a8021a59` and its
notes commit `80512dbe`; this swap's pre-push check found
the remote head at `80512dbe`, confirmed the local files
matched the served copies of all six checked files
byte-for-byte, and repaired the snapshot sync record with
those three entries, 56–58, before pushing).

- **Portraits (`web/founder.js`).** Both payloads replaced
  from the new masters (WebP q80, 900×1125).
  `MCC_FOUNDER_PORTRAIT` is the Collector-King in his
  observatory, "Collector-King of the Miami Convention,"
  one hand extended in welcome (953 KB master → 221,954
  bytes) — the pre-show poster, the hero welcome panel's
  poster, the Key Vault entrance, his shelf head and the
  Word From The Founder panel all read this one payload, so
  all five updated in the same move. `MCC_FOUNDER_POINTING`
  is the same man inside the hall, arms open presenting the
  exhibits (1.1 MB master → 240,770 bytes), still used only
  at the floor map; its host line ("The Founder presents
  the floor — pick a hall, take your time.") stayed
  accurate and was kept. The file's header comment was
  rewritten: The Founder is an original character made in
  the founder's image — resemblance, not likeness.
- **Video (`web/founder-video.js`).** `MCC_FOUNDER_VIDEO`
  is the definitive welcome (36 MB master): FIFTY seconds —
  the Collector-King throughout, in a cool, soft voice with
  a gentle Spanish accent — names the site ("Magic City
  Culture, and The Collector's Hub"), says why he built it,
  tours the floor naming its real areas (the Exhibit Hall,
  the Key Vault, The Counter, The Wall, Signings, the
  Dealers Room) and closes on the welcome home. Encoded to
  the same practical ceiling as before: 640×800 H.264 +
  AAC 64k, faststart, 50.07 s, 3,361,107 bytes. Frame grabs
  from the master, the embedded copy and the served copy
  all show the Collector-King — long silver-streaked hair,
  grey-flecked beard, round glasses — greeting at the
  shelves and presenting in the hall; embedded and served
  payloads decode byte-identical to the encode (SHA-256
  checked).
- **Copy sweep.** Persona descriptions now say The Founder
  is an original character made in the founder's image:
  founder.js's and founder-video.js's headers (rewritten),
  founder-words.js's voice note, index.html's hero comment,
  and styles.css's Founder-section comment. Both video
  aria-labels in index.html now say "a 50-second welcome
  and tour of the Hub" (the runtime is unchanged; the
  dropped tail was "from its founder," which no longer fits
  a character who is not literally the founder). The stale
  hero panel note was finally fixed: "Fifty seconds,
  straight from the host himself. Sound on." Member-facing
  copy otherwise unchanged: the 7 rotating founder-words
  lines, "The Founder sees all." on his shelf, all alt
  texts and the display-name override all stay.
- **Untouched:** every placement, the pre-show flow
  (poster-first, tap to play), all features, values
  privacy, and `MCC_MARKET_OPEN` (still `false`;
  config.js not in this push).
- **Verified (2026-12-13):** `node --check` passes on
  founder.js, founder-video.js and founder-words.js. The
  push went in two commits, as before: code commit
  `8d7ef6df` (web/founder.js, web/index.html,
  web/styles.css, web/founder-words.js), then video commit
  `fb54a408` (web/founder-video.js); snapshot sync record
  entries 59–60. Post-push: all six served files (the five
  above plus config.js) byte-match local, the served
  payloads decode to the new assets, homepage 200, and live
  config.js still reads `MCC_MARKET_OPEN = false`. Same
  standing caveat: no live in-browser tap-through from
  this agent context.

## The Founder, basso cut — edited portrait + deeper voice, clone ending (2026-12-13)

Two payload refinements to the definitive Collector-King
design; the design itself is unchanged.

- **Portrait (`web/founder.js`).** `MCC_FOUNDER_PORTRAIT`
  replaced with the edited observatory portrait (WebP
  q80, 900×1125, 228,290 bytes): same man, same art, but
  the caption now reads "Collector-King of the
  Collector's Hub — Welcome In." and the convention
  building's neon sign outside the window reads "THE
  COLLECTOR'S HUB" (both previously named the Miami
  Convention). All five placements read this one payload,
  so all updated in the same move. `MCC_FOUNDER_POINTING`
  is unchanged — its payload was verified byte-identical
  before and after the swap.
- **Video (`web/founder-video.js`).** `MCC_FOUNDER_VIDEO`
  is the new basso cut (19 MB master): FIFTY-SEVEN
  seconds, crossfaded throughout. The voice drops to a
  deeper baritone — still soft, still the gentle Spanish
  lilt; the character holds consistent across scenes;
  the Collector's Hub signage is correct; and the ending
  is new: the tour's guides are revealed as clones of
  The Founder — five of him stand together in the hall
  ("Five of me • one story"), one of his powers put on
  show — who merge back into one man for "Welcome home,
  collector." Encoded to the established ceiling:
  640×800 H.264 + AAC 64k, faststart, 57.17 s, 3,380,128
  bytes. Frame grabs from the master, the embedded copy
  and the served copy show the five Founders together
  at 49 s and the single merged Founder closing at
  56 s; embedded and served payloads decode
  byte-identical to the encode (SHA-256 checked).
- **Copy.** Only runtime facts moved: both video
  aria-labels in index.html now say "a 57-second welcome
  and tour of the Hub," the hero panel note reads
  "Fifty-seven seconds, straight from the host himself.
  Sound on." and founder-video.js's header comment was
  updated to match (57 seconds, deep baritone, the
  clone-reveal ending, 19 MB master). Persona wording,
  placements and everything else unchanged.
- **Untouched:** every placement, the pre-show flow
  (poster-first, tap to play), all features, values
  privacy, and `MCC_MARKET_OPEN` (still `false`;
  config.js not in this push).
- **Verified (2026-12-13):** `node --check` passes on
  founder.js and founder-video.js. Pre-push, all six
  served files byte-matched local — no divergence. The
  push went in two commits: code commit `c7cb5cd0`
  (web/founder.js, web/index.html), then video commit
  `63286169` (web/founder-video.js); snapshot sync
  record entries 62–63. Post-push: the served copies of
  both payloads decode byte-identical to the new
  encodes, all pushed files plus config.js byte-match
  local, homepage 200, and live config.js still reads
  `MCC_MARKET_OPEN = false`. Same standing caveat: no
  live in-browser tap-through from this agent context.

## The Founder, final cut — Matrix-style score, normal ending (2026-12-13)

The version Joshua settled on, replacing the basso cut.
The clone / Multiple-Man ending is cut at his direction;
the staged matrix encode from the blocked overnight push
was never shipped and is superseded by this cut.

- **Video (`web/founder-video.js`).** `MCC_FOUNDER_VIDEO`
  is the final cut (17 MB master): FORTY-EIGHT seconds,
  crossfaded throughout. Deep baritone — soft, smooth,
  gentle Spanish lilt — over a dark cinematic electronic
  (Matrix-style) score that runs beneath the whole piece.
  He names the site, says why he built it, walks the floor
  naming its real areas — the Exhibit Hall, the Key Vault,
  The Counter, The Wall, Signings (one smooth word), the
  Dealers Room — and closes alone, the one and only
  Founder, with "Welcome home, collector." The
  Collector's Hub signage is correct. Encoded to the
  established ceiling: 640×800 H.264 + AAC 64k, faststart,
  47.74 s, 3,373,181 bytes. Frame grabs from the encode
  and the served copy show The Founder alone in the
  observatory at 2 s (THE COLLECTOR'S HUB sign in frame)
  and the single Founder's smiling close-up at 46.5 s;
  embedded and served payloads decode byte-identical to
  the encode (SHA-256 checked).
- **Copy.** Only runtime facts moved: both video
  aria-labels in index.html now say "a 48-second welcome
  and tour of the Hub," the hero panel note reads
  "Forty-eight seconds, straight from the host himself.
  Sound on." and founder-video.js's header comment was
  rewritten to match (48 seconds, the score, the normal
  ending, 17 MB master).
- **Bug fixed in passing:** the file previously carried a
  stray truncated line — `window.MCC_FOUNDER_VIDEO.`
  directly above the assignment — which made the payload
  statement parse as a property chain and throw a
  TypeError at runtime, so `window.MCC_FOUNDER_VIDEO`
  was never set and the on-site video could not load.
  The rebuilt file carries the single clean assignment;
  verified by evaluating the file in Node, not just
  `node --check`. No other behavior changed.
- **Untouched:** the portraits (`web/founder.js` not in
  this push), every placement, the pre-show flow
  (poster-first, tap to play), all features, values
  privacy, and `MCC_MARKET_OPEN` (still `false`;
  config.js not in this push).
- **Verified (2026-12-13):** `node --check` passes on
  founder-video.js, and a Node eval confirms the payload
  variable is set at runtime. Pre-push, served index.html
  and config.js byte-matched local and the served video
  payload still decoded to the basso encode (3,380,128
  bytes) — no divergence; the local staged matrix encode
  was overwritten, never pushed. The push went in two
  commits: code commit `e2221c57` (web/index.html), then
  video commit `d470d563` (web/founder-video.js);
  snapshot sync record entries 65–66. Post-push: the
  served founder-video.js, index.html and config.js all
  byte-match local, the served payload decodes
  byte-identical to the new encode, homepage 200, and
  live config.js still reads `MCC_MARKET_OPEN = false`.
  Same standing caveat: no live in-browser tap-through
  from this agent context.

## Expansion Phase 0 + 1 (Wings foundation + Manga Wing) — migration prepared, live apply pending (2026-12-15)

Joshua approved the full fandom expansion plan
(`goals/magic-city-culture-comics-website/files/expansion-plan-2026-12-14.md`)
on Dec 15, 2026 — "lets put the expansion into effect" — with his
standing permission reaffirmed. Scope of this step: Phase 0
(category foundation) + Phase 1 (Manga Wing) only.

- **Migration (`supabase/add-wings.sql`, new; folded into
  `schema.sql`)**: `comics` gains `category` (`'comic'` default —
  every existing row is a comic; check constraint limits values to
  `'comic'` / `'manga'`), `format` (manga format) and `edition`
  (edition / language). A manga's volume number rides the existing
  `issue` column ("Vol. 3"). The three columns are projected
  through `gallery_comics` and `listings`, appended last per the
  create-or-replace rule, with the view rebuilds written against
  the LIVE definitions — verified Dec 15, 2026 against live REST
  rows: the live views carry NO Stripe projections (the Stripe
  migration has never run live), and neither does this one.
  No stored data changes beyond the category default;
  `MCC_MARKET_OPEN` untouched.
- **Verified locally (2026-12-15)**: PGlite (real Postgres) with
  stand-ins matching the live table and view column sets —
  **14/14 checks**: the migration applies twice (idempotent),
  existing rows default to `category = 'comic'` with empty
  format/edition, a manga insert stores and projects through
  both views, and the check constraint rejects a third wing
  value.
- **NOT yet applied live — the one remaining step.** The
  established path is the Supabase SQL Editor (the publishable
  key cannot run DDL; no secret key is used for this, per the
  house rule at the top of these notes). This build ran in an
  agent context with no dashboard/browser access, so the paste
  is still to do: Supabase dashboard → project
  `ekdgbjnztnfrfjrhljpz` → SQL Editor → paste
  `supabase/add-wings.sql` → Run. Verify afterwards with one
  REST call: a `comics` row should show `category: "comic"`.
- **Front end deliberately NOT built or shipped yet.** The
  wing front end (category-first Add form, wing-grouped
  shelves, floor-map Manga Wing card, Manga Key Vault) expects
  the `category` column; shipping it before the column is live
  would fake the wing. It follows in the next step, the moment
  the migration is confirmed live — the same discipline as
  every earlier migration in these notes, held stricter here
  because the wing is structural, not an optional column the
  form can drop and retry.

## Expansion Phase 0 + 1 — the front end: category-first Add, wing shelves, the Manga Key Vault (2026-12-15)

The migration above has since been run on the live project and
verified by REST (existing rows return `category: "comic"`), so the
front end ships now, against live columns. Same scope: Phase 0
(foundation) + Phase 1 (Manga Wing). `MCC_MARKET_OPEN` untouched;
`signings.js`, the founder files and Stripe code untouched; no
stored comic data changed.

- **Category-first Add (`web/app.js`)**: "+ ADD A BOOK" now opens a
  chooser — "What are you adding?" — with Comic Book and Manga each
  in its own bordered box (Joshua's standing form rule). The comic
  path is the exact form the site has always had: photo ID, Signed +
  Signed-by type-ahead, Has a remark, COA, Graded with typed
  1.0–10.0, the 23 cover types, up to 5 photos, no Current value
  box. The form carries its wing on `data-category`; the save writes
  `category` / `format` / `edition`, which joined
  `OPTIONAL_COMIC_COLUMNS`, so a save degrades gracefully by the
  house pattern if a column is ever missing. **Category is fixed on
  edit** — switching would orphan the comic-only fields (variant,
  cover types); a manga save instead preserves whatever those
  columns already hold rather than wiping them.
- **The manga form**: Series (title), Volume (the `issue` column,
  "Vol. 3"), Format (Tankōbon / Omnibus / Box Set / Hardcover /
  Single Issue → `format`), publisher as a text box with a manga
  publisher list (Viz Media, Kodansha Comics, Yen Press, Seven
  Seas, Dark Horse Manga, Vertical, Denpa, Square Enix Manga,
  Other), Edition / language (`edition`, free text with English /
  Japanese / 1st Edition / Deluxe suggestions). Shared with comics:
  photos (up to 5), Signed + Signed-by, Has a remark, COA, Graded,
  Status, and the private numbers (paid / date / source / notes →
  `comic_values`, the same estimator/value store comics use — there
  is no separate manga value path). No Variant box, no cover types.
  A manga cover photo sets the cover only: the identifier is
  trained on comic covers, so it never runs for the wing — a wrong
  auto-fill is worse than none.
- **Shelves by wing**: Exhibit Hall gains wing tabs (All wings /
  Comics / Manga, with counts) above the existing filter chips;
  gallery search also matches format and edition. My Shelf gains
  the same wing tabs; on All wings a two-wing shelf reads as two
  rooms — 📚 THE COMICS HALL, then 🌸 THE MANGA WING — each under
  its own heading, and the private values panel gains per-wing
  Books-or-Volumes / Total paid / Current value rows in the same
  speech-bubble style when the shelf spans both wings (owner-only,
  exactly as private as the combined numbers; public surfaces show
  no manga values either — a public profile groups its shelf into
  Comics / Manga sections with counts only). My Stats gains a BY
  WING group once manga is owned. Manga cards wear a sakura MANGA
  badge and a format • edition line; the detail page shows Wing /
  Format / Edition rows. No photo → the same random-colour
  placeholder tile as comics.
- **The floor map** gains a tenth door, THE MANGA WING, which opens
  the Exhibit Hall filtered to manga and scrolls to Fresh on the
  Floor — the wing lives inside the hall, under the same roof.
- **Manga Key Vault (`web/keys.js`, `web/app.js`)**: 15 landmark
  volumes join the 50 comic keys, each with `category: "manga"`,
  our own words, 1–3 factual notes, `coverUrl: null` — Astro Boy
  Vol. 1, Lone Wolf and Cub Vol. 1, Nausicaä Vol. 1, Akira Vol. 1,
  Dragon Ball Vol. 1, Berserk Vol. 1, Sailor Moon Vol. 1, One Piece
  Vol. 1, Naruto Vol. 1, Bleach Vol. 1, Fullmetal Alchemist
  Vol. 1, Death Note Vol. 1, Attack on Titan Vol. 1, My Hero
  Academia Vol. 1, Demon Slayer Vol. 1 (year = first appearance in
  Japan). Matching is **wing-locked**: a key only matches an item of
  its own category, so a comic named "One Piece #1" can never claim
  the manga key and vice versa; the 50 comic keys behave exactly as
  before. The vault gains a 🌸 Manga chip; the type/era chips stay
  comics-only, and "All" shows all 65. A manga key's panel reads
  WHAT'S IN THIS VOLUME / KEY VOLUME, its vault card and modal say
  Manga instead of an era, YOU OWN THIS KEY / WANT IT work as for
  comics, and WANT IT files the want with `category: "manga"` so it
  lands in the right wing.
- **Styles (`web/styles.css`)**: `.badge.manga` (sakura), the
  `.wing-meta` line, `.wing-tabs` (the house chips), the chooser's
  bordered `.wing-choice` boxes (two across, stacking to one under
  480px), `.key-type.manga`. Everything wraps — no fixed widths, no
  horizontal scroll at phone widths.
- **Verified locally (2026-12-15)**: `node --check` clean on both
  JS files, plus a DOM-stubbed runtime harness that loads the real
  `config.js` + `keys.js` + `app.js`, runs `initIntro()` and
  `boot()` to settlement, and asserts behaviour end to end —
  **41/41 checks**: market still closed; 65 keys (50 + 15, all
  manga keys coverless with notes); wing-locked key matching both
  directions; comic key matching and panel wording unchanged;
  vault filters (manga = 15, all = 65, type chips comics-only);
  floor-map Manga Wing door and its navigation; gallery wing tabs
  filtering both ways with badge + format line; shelf wing
  sections, per-wing private totals and wing tabs; BY WING stats;
  public profile grouping with no value leak; manga form fields
  present/absent as specified and the comic form byte-for-byte the
  old furniture; and a full manga submit whose captured insert
  payload carries `category: "manga"`, `format`, `edition`, the
  shared fields, and a `comic_values` row for the paid price.
  Served-file verification follows the push, as always.

## Full wing restructure — every wing first-class, comics keep everything (2026-12-15)

Joshua's direction the same morning the Manga Wing landed: "the
site was originally designed solely for comic books. Now that we're
expanding we should keep everything we built so far under the comic
tab. And build the same for every tab where it applies." The
database step (`supabase/add-wings-2.sql` — the category check
widened to comic | manga | cards | figures | games | cosplay, plus
the `line` column, projected through `gallery_comics` and
`listings`) was run live by hand before this build; this entry is
the front end, the `schema.sql` fold-in of that migration, and the
migration file itself joining the repo.

- **The wing tab bar (`web/app.js`, `web/styles.css`)**: one new
  spine for the whole Hub — COMICS / MANGA / CARDS / FIGURES /
  GAMES / COSPLAY, each tab in its own bordered box
  (`.wing-tabbar` / `.wing-tab`, wrapping, with the wing's item
  count), rendered at the top of the Exhibit Hall, the Key Vault,
  My Shelf and public shelves. The selection (`wingScope`,
  replacing the old per-view `galleryWing` / `shelfWing` tabs)
  scopes browsing, the vault, shelves, search and stats. The
  global tabs — Market / Trade (still closed,
  `MCC_MARKET_OPEN = false`, untouched), My Badge, Signings,
  Dealers Room, Messages, Admin — are not per-wing and did not
  change. The floor map gains a door per wing (`wing-<category>`
  targets; the original `manga` target stays as an alias), each
  opening the Exhibit Hall standing in that wing.
- **The Comics tab is everything that exists today**, scoped to
  comics, behavior unchanged: the landing (splash doors, The
  Counter, The Wall, Founder's word, floor map, badge strip,
  Founder's Picks, Wall of Grails, vault entry, polls, Heat, Up &
  Coming, Free Reads, Fresh on the Floor), the 50 comic keys with
  their type/era chips, Cover Battle, and the comic Add/Edit form
  byte-for-byte the old furniture. The featured strip and the
  grail walls now filter to comics, as befits the Comics Hall.
  Nothing comic members use regressed — the harness below asserts
  it directly.
- **Wing rooms**: standing in any other wing, the Exhibit Hall is
  that wing's room — wing tab bar, a "YOU ARE HERE" room head,
  the floor map, the badge strip, the wing's Key Vault entry (or,
  for Cosplay, its showcase note), and a Fresh section scoped to
  the wing with the same toolbar, filter chips (fitted per wing:
  no graded chip where the wing has no graded field, no signed
  chips for cosplay) and group-by-collector toggle.
- **Add/Edit per wing** via the category-first chooser, now all
  six wings in their own bordered boxes. The form is generated
  from a per-wing config (`wingFormConfig`) mapped onto the
  shared columns: CARDS — card name, card number (issue), Set
  (line), finish (format: Holo / Reverse Holo / Non-Holo / Foil /
  Other), edition note, game/franchise datalist (Pokémon, Magic:
  The Gathering, Yu-Gi-Oh!, Sports, Movie/TV, Other), graded on;
  FIGURES — figure/character, maker datalist (Hasbro, Mattel,
  NECA, Funko, Hot Toys, Bandai, McFarlane Toys, Diamond Select,
  Other), Line/series (line), Mint in Box / Loose / Statue / Bust
  (format), exclusive/variant note, NO graded; GAMES — title,
  Platform (line, full console datalist), Loose / Complete in
  Box / Sealed (format), region NTSC / PAL / Japan (edition),
  graded on; COSPLAY — character, source series (line), build
  stage Planning / Building / Finished (format), version note,
  photos the point. Category stays fixed on edit (the Phase 0+1
  decision); non-comic photos never run the comic-cover
  identifier; the submit reads fields tolerantly, so a wing save
  never wipes another wing's columns, and `line` joined
  `OPTIONAL_COMIC_COLUMNS`.
- **Cosplay is showcase-only, enforced everywhere**: its form has
  no paid-price fields, no graded, no signed, no sell section;
  its submit forces `asking_price_cents: null` and never writes
  a `comic_values` row; and every money surface suppresses it
  defensively — gallery/shelf card worth lines, sale badges, the
  detail modal's value row, public profile shared totals, the
  shelf's combined and per-wing totals, and My Stats (cosplay
  counts as items, never in money totals).
- **Key Vault per wing (`web/keys.js`)**: 45 new landmarks in the
  same honesty rule (real landmarks, our own words, 1–3 factual
  notes, styled tiles, `coverUrl: null`): **Key Cards (15)** —
  Charizard / Red Cheeks Pikachu / Blastoise (Base Set), Pikachu
  Illustrator, Black Lotus (Alpha), Blue-Eyes White Dragon / Dark
  Magician / Exodia (LOB), Honus Wagner (T206), Mickey Mantle
  (1952 Topps #311), Michael Jordan (1986 Fleer #57), Wayne
  Gretzky (1979 OPC #18), Tom Brady (2000 Contenders #144),
  LeBron James (2003 Topps Chrome #111), Luke Skywalker (1977
  Topps Star Wars #1); **Grail Figures (15)** — original G.I. Joe
  (1964), #1 Ponytail Barbie (1959), Mego Spider-Man and Batman
  (1972), Stretch Armstrong (1976), double-telescoping Luke
  Skywalker and Darth Vader (1978), the rocket-firing Boba Fett
  prototype (1979), He-Man and Skeletor (1982), Snake Eyes
  (1982), Optimus Prime and Megatron (1984), Lion-O (1985),
  Leonardo (1988); **Key Games (15)** — Super Mario Bros., The
  Legend of Zelda, Super Mario Bros. 3, Tetris, Pokémon Red,
  Super Mario 64, Ocarina of Time, Final Fantasy VII, Sonic the
  Hedgehog, Doom, Chrono Trigger, Symphony of the Night, Stadium
  Events, EarthBound, Halo: Combat Evolved. Matching generalised
  into `keyMatchesItem`: wing-locked, same normalised title, the
  wing's line compared by whole-word token containment ("NES"
  never matches "Genesis"), issue numbers equal — with comics
  and manga keeping the original strict rule (both sides must
  carry a number), so comic matching is unchanged. KEY badge,
  "WHAT'S IN THIS CARD / FIGURE / GAME" panels, YOU OWN THIS KEY
  and WANT IT all work per wing; WANT IT files the want in the
  key's wing carrying its line. Cosplay has no key list — the
  vault says why. Want-list member matching is wing-locked too.
- **Private stats for all wings**: the shelf's per-wing rows
  (speech-bubble style) and My Stats' BY WING group now cover
  every wing present, per-wing nouns (Books / Volumes / Cards /
  Figures / Games / Costumes); the combined shelf cap reads
  "Items". Values stay owner-only on every surface, every wing.
  Cards, figures and games flow through the same paid/value path
  (and so the same estimator path) as comics and manga.
- **Verified locally (2026-12-15)**: `node --check` clean on
  `app.js` and `keys.js`, plus the DOM-stubbed runtime harness
  extended for the restructure — **71/71 checks**: market still
  closed; 110 keys (50 + 15 + 15 + 15 + 15, all coverless with
  notes); wing-locked key matching for cards/figures/games
  including the set/platform negatives and the preserved comic
  strict rule; comic landing, comic form, manga form, manga
  submit and comic key panels unchanged; all six wing tabs
  scoping the hall, vault, shelf and profiles; each new wing's
  form fields present/absent as specified; captured submit
  payloads carrying each wing's category + mapped fields; the
  cosplay payload carrying no value fields and writing no
  `comic_values` row; cosplay money absent from cards, detail,
  profile totals, shelf totals and stats; per-wing private stats
  with no public leak. The harness caught one real bug before the
  push — plain substring line matching let "NES" match inside
  "Genesis"; line matching is whole-word now. Side fix in
  passing: the comic form's camera button label carried a literal
  `\U0001F4F7` escape instead of the 📷 emoji; it renders the
  emoji now. Served-file verification follows the push, as always.

## Covers everywhere — Key Vault covers, Heat/Up & Coming refresh, new Cover Battle (2026-12-15)

Joshua's direction: update everything on the site and make sure all
covers are present. A full cover audit ran first (every gallery book,
every vault key, both carousels, the battle pairing), then each gap
was closed only with a verified source — the standing rule held
throughout: a wrong cover is worse than none.

- **Key Vault covers (`web/keys.js`)**: all **110 keys now carry a
  cover** — 50 comic keys, 15 manga keys, 15 Key Cards, 15 Grail
  Figures, 15 Key Games. Every `coverUrl` was verified against a
  source page that identifies the exact issue / volume / card /
  figure / game before it was set (publisher and archive scans,
  GCD-sourced covers, the Pokémon TCG and Scryfall card scans,
  PriceCharting / museum / reference-site photos for figures and
  games); the high-risk grails (Amazing Fantasy #15, Action Comics
  #1, Detective Comics #27, Batman #1, New Mutants #98) were
  downloaded and eyeballed, not just link-checked. The file's header
  comment now records the Dec 15, 2026 cover pass and keeps the
  honesty rule verbatim in spirit: a cover is only ever set from a
  verified exact-issue source, anything unverifiable stays null and
  wears the styled tile. No titles, issues, notes or match data
  changed — covers only.
- **Heat Monitor (`web/heat.js`) refreshed to Dec 15, 2026** from
  the CovrPrice Top 10 for the week ending Dec 13, 2026 (via Comics
  Heating Up), with fresh sold counts and price signals — and a
  verified cover on **all 10** items. One drop: **Creature Corps #1
  (JOK Booster Bundle, Recalled Edition)** left the list — it is
  still genuinely hot, but its recalled-edition cover art remains
  secret (the publisher's own listing shows a placeholder), so
  there is no verifiable cover to show, and rather than show a
  wrong one the slot went to the week's top runner-up (Absolute
  Batman #25 Cover L foil). Absolute Black Canary #1's final cover
  art is out now, so its Up & Coming slide carries a cover too.
- **Hot Up & Coming (`web/upcoming.js`) refreshed to Dec 15, 2026** —
  releases Dec 16, 2026 through Feb 2027, dates and details from
  publisher solicitations and announcements, verified cover on
  **all 10** items.
- **Cover Battle (`web/battles.js`) rotated**: the finished w50
  pairing (Amazing Fantasy #15 vs Incredible Hulk #181) is retired
  with no champion declared (`champion` stays null), and the new
  current battle is **2026-w51 — Action Comics #1 vs Detective
  Comics #27**, the two founding grails, both now showing their
  verified covers. Votes are stored per battle id, so w51 starts at
  zero and the w50 tally stays in the table as the record.
- **Four Founder shelf covers identified from his own Whatnot
  orders** and appended to `supabase/set-founder-covers.sql` (run
  in the dashboard alongside this push): the Gwenom / White Widow
  Jamie Tyndall virgin, Mario's Punch Out (Scott McFarland magma
  foil) and the Görkem Demir signed blind bag use the sellers' own
  listing photos of the exact items he received; Superman #41 uses
  DC's official Mark Spears foil-variant art, the only foil edition
  of that issue. **Fourteen Founder auction-lot books still have no
  identifiable cover**: their Whatnot listings used promo posters,
  group fan photos or logos instead of the book itself, so the
  exact book in each lot cannot be proven from the listing — those
  keep the honest placeholder tile until the book itself is
  photographed or otherwise identified. No wrong covers were
  attached to fill the gap.
- **Verified locally (2026-12-15)**: `node --check` clean on
  `keys.js`, `heat.js`, `upcoming.js` and `battles.js`; payload
  counts executed and confirmed — 110 keys with **0 null
  coverUrls** (50 comic / 15 manga / 15 cards / 15 figures /
  15 games), Heat 10/10 covered, Up & Coming 10/10 covered, the
  battle's two key ids resolve in the vault and both carry covers,
  and `MCC_MARKET_OPEN` is still `false` in `web/config.js`
  (config untouched, as were `app.js` and `styles.css`).
  Served-file verification follows the push, as always.

## The Founder reborn — The Shadow, new welcome speech and video (2026-12-15)

- **New look (`web/founder.js`).** At Joshua's direction, The
  Founder is now **The Shadow**: an enigmatic comic-book host
  who hides his face from the world under a wide-brim hat —
  face in shadow, charming grin, the glint of round glasses,
  long silver-streaked hair and a grey-flecked beard —
  standing on the balcony above the whole Collector's Hub
  floor, the hall's banners overhead reading THE COLLECTOR'S
  HUB. The new portrait fills **both** slots
  (`MCC_FOUNDER_PORTRAIT` and `MCC_FOUNDER_POINTING`). The
  earlier Collector-King design is retired, along with every
  host before him.
- **New speech and video (`web/founder-video.js`).** A
  ~57-second vertical welcome with sound, approved by Joshua
  from the review cut before deploy ("That's a keeper"). The
  Shadow welcomes every kind of collector in and names all
  six wings — comics, manga, trading cards, action figures,
  video games, cosplay — and speaks to the heart of the
  place: the collecting-journey stories members bring and
  the friendly debates they settle like family, closing on
  "Welcome home, collector." Same voice as before (deep
  baritone, soft Spanish accent) and the same dark
  electronic score style underneath. Shipping encode matches
  the established spec: 640x800 H.264 + AAC, faststart,
  ~3.3 MB, shipped as a data URI like the cuts before it.
- **Verified locally (2026-12-15)**: `node --check` clean on
  `founder.js` and `founder-video.js`; both files node-evaled
  against a `window` stub and all three variables
  (`MCC_FOUNDER_VIDEO`, `MCC_FOUNDER_PORTRAIT`,
  `MCC_FOUNDER_POINTING`) set without errors; the embedded
  video extracted from `founder-video.js` and ffprobed —
  640x800, ~57 s, h264 + aac; `web/config.js` untouched with
  `MCC_MARKET_OPEN` still `false`. Served-file verification
  follows the push, as always.

## Per-wing collector fields — every wing asks its own questions (2026-12-15)

- **Why.** Joshua's direction, the same day as the wing
  restructure: the site was built for comics, so every wing's
  Add form must ask the questions a collector of THAT item
  expects, the way the big catalog sites do — his own example
  was a figure's release year and universe (Marvel / DC /
  somewhere else). The design lives in the website goal's
  `hidden_files/wing-fields-design-2026-12-15.md`; the
  migration is `supabase/add-wing-fields.sql` (nine new
  columns on `public.comics`, folded into `schema.sql`, views
  rebuilt with the nine appended last against the live
  definitions). Most fields ride columns that already existed,
  relabelled per wing; only the nine with no honest home are
  new.
- **Manga** (CLZ Books / MyAnimeList): Creator (author /
  artist, learned datalist) on `creator`; Demographic
  (Shōnen / Seinen / Shōjo / Josei / Kids) on `line`; Light
  Novel joins the Format list; Release year.
- **Cards** (PSA identification guidance, TCGplayer/TCGdex):
  Release year; Rarity (Common … Secret Rare, Promo) on
  `rarity`; Parallel / variant on `variant` (the serial print
  run rides the same box); raw Condition on the TCGplayer
  scale (Near Mint … Damaged) on `condition`, shown only
  while Graded is unticked; Grading company (PSA / CGC / BGS
  / SGC / TAG / Other) on `grader` and Cert number on
  `cert_number`, both inside the existing Graded row and
  shown only while it is ticked.
- **Figures** (hobbyDB / ActionFigure411): Universe (Marvel,
  DC Comics, Star Wars, …) on `franchise` — the pick Joshua
  asked for by name; Release year; Scale (1:4 … 1:18, Funko
  Pop! vinyl, Mini / Blind Box) on `scale`; Condition gains
  Mint on Card and Loose — Complete.
- **Games** (PriceCharting / GameValueNow): Release year;
  Format grows to PriceCharting's states (Loose, Game + Box,
  Game + Manual, Complete in Box, Sealed, Box Only, Manual
  Only); Edition / variant (First Print, Greatest Hits,
  Player's Choice, …) on `variant`; Grading company (Wata /
  VGA / CGC / Other) + Cert number in the Graded row.
- **Cosplay** (Cosplay.com / WorldCosplay): How it was made
  (Handmade by me … Mix of made & bought) on `variant`;
  Build story — a public textarea on `description`, the parts
  list, made-vs-bought, events worn at, photo credits; Build
  stage gains Retired. Showcase-only stands untouched: no
  price, paid, graded or signed field, the submit still
  forces `asking_price_cents: null` and never writes a
  `comic_values` row.
- **Display.** Detail view gains one row per new field, only
  when non-empty (Creator, Release year, Universe, Scale,
  Rarity, Grading company, Cert #, Condition; the variant row
  wears the wing's own name — Parallel / variant, Edition /
  variant, How it was made; the Build story shows publicly on
  a costume's page). Card meta lines: figures lead with
  Universe • Year, manga slips its year after the format,
  cards and games append the year.
- **Untouched, by design.** The comic form and the comic
  submit payload are exactly as they were (the payload keeps
  its original key set — the nine columns ride non-comic
  saves only); values stay private (no new column touches
  `comic_values`); the Market stays closed (`config.js`
  untouched); a wing stays fixed on edit; non-comic photos
  still never run the comic-cover identifier. The nine
  columns joined `OPTIONAL_COMIC_COLUMNS`, so a pre-migration
  save would have dropped just the new fields.
- **Verified locally (2026-12-15)**: `node --check` clean on
  `web/app.js` (the only web file changed). Runtime harness
  (`hidden_files/wing-fields-test/harness.js` in the website
  goal): **68/68 assertions pass** — per-wing form fields and
  option lists against the design, per-wing submit payloads
  (year as a number, grader + cert together, the no-wipe
  fallback on edits), the comic payload's key set unchanged,
  cosplay's forced-null price and missing values row, the
  Graded tick swapping raw Condition for the slab fields,
  market still closed, meta-line ordering and detail rows,
  and no money on a cosplay detail page. Served-file
  verification follows the push, as always.

## Site renamed: Magic City Fandom (2026-12-15)

At Joshua's direction, the site's public name changed from **Magic City Culture** to **Magic City Fandom** — it now reads "Magic City Fandom presents The Collector's Hub." Every user-visible occurrence was renamed: the masthead and "PRESENTS" line, the page <title> and meta/og/twitter descriptions, the footer line, the Dealers Room merch copy and shop aria-label, the Privacy Policy's shop reference, and the join welcome notice (web/index.html, web/app.js). Deliberately unchanged: the web address (magic-city-culture.vercel.app), the GitHub repo name, all code identifiers and MCC_* constants, "The Collector's Hub," the tagline, and the market switch (still closed). Names baked into image artwork were not text-editable: the hero logo's lettering (web/logo.js) still reads MAGIC CITY CULTURE, and one alt text keeps the words "MAGIC CITY CULTURE in pink comic lettering" because it describes that artwork literally; The Founder's portrait/video banners already say THE COLLECTOR'S HUB and were untouched. Code header comments and this log's older entries keep the old name as the historical record.

## Logo redrawn — MAGIC CITY FANDOM (2026-12-15)

- The one visible piece still carrying the old name after the site-wide
  rename (commit `c1a62db5`) was the hero logo artwork itself: the
  baked-in pink comic lettering in `web/logo.js` read "MAGIC CITY
  CULTURE". At Joshua's direction ("change it all"), the artwork was
  redrawn with the lettering changed to **MAGIC CITY FANDOM** — same
  comic-cover art (caped hero on the beach, Miami skyline at sunset,
  palms, dock), same bold pink bubble lettering with blue outline, same
  512×768 slot. The new image was visually verified letter by letter
  before shipping; it ships as the same WebP data URI in
  `window.MCC_LOGO` (119,406 bytes, vs 98,036 for the old encode).
- The hero logo's alt text in `web/index.html` now describes the new
  lettering ("MAGIC CITY FANDOM in pink comic lettering").
- Verified: `node --check` clean, the embedded payload extracted from
  the shipped file is byte-identical to the verified redraw, and
  index.html carries no remaining "MAGIC CITY CULTURE" text.

## Old-name hero logo removed from the front page (2026-12-15)

- Joshua redirected the logo work the same day: rather than putting the
  redrawn logo in, he wants the old comic-cover logo image **gone from
  the front page entirely**. The hero `<img class="hero-logo">` is
  removed from `web/index.html`; the landing now flows masthead →
  "MAGIC CITY FANDOM PRESENTS" → "THE COLLECTOR'S HUB" → tagline →
  the Founder's welcome panel. This supersedes the redraw entry above
  for the front page.
- Layout: with the image gone, `.hero-inner` keeps its centered column
  layout at every width (the ≥480px row switch is removed), and the
  now-dead `.hero-logo` rules are removed from `web/styles.css`.
- `web/logo.js` is left in place untouched. Note what still uses the
  logo image elsewhere: `app.js` (initBranding) sets it as the faded
  `.site-backdrop` page background (7% opacity) behind every view,
  including the landing — no readable lettering at that fade, and it
  was NOT removed in this change; flagged for Joshua if he wants it
  gone too. The redrawn MAGIC CITY FANDOM artwork (commit `57547cce`)
  is what currently sits in `logo.js`, so the backdrop shows the new
  name's art, not the old CULTURE lettering.

## New-look PREVIEW page (2026-12-15)

- Joshua asked to judge the proposed new colour scheme on the **real,
  live site** rather than in mockup pictures (the picture mockups read
  as "too cartoony"). So the new look ships as a separate preview page,
  `web/preview.html`, that loads the exact same app and data as
  `index.html` — same scripts, same Supabase — with the new design
  applied only there. The live homepage is byte-unchanged.
- The design is one override sheet, `web/preview.css`, linked after
  `styles.css` by `preview.html` only (styles.css and app.js are not
  edited): deep navy ground/panels (#101c33 / #18294a), warm cream
  cards (#f7efdc, ink #1d2a33), sunny yellow (#ffc72c) for the masthead
  brand and the KEY/grail badges, comic red (#e01f26) for primary
  buttons, the pressed nav tab, the active COMICS wing tab and the hot
  badges, and bright blue (#2d7ff9) + teal (#0f766e) alternating on the
  other pressed wing tabs. A red "★ PREVIEW — NEW LOOK ★" banner sits
  at the very top of the page so it can't be mistaken for the homepage.
- The backdrop changes too: `web/preview-backdrop.js` carries the
  photorealistic convention-floor photo (re-encoded from
  `backdrop-options/` at 1600px wide, WebP, ~199 KB) as
  `window.MCC_PREVIEW_BACKDROP`, and a small inline script in
  `preview.html` sets it on `#site-backdrop` after app.js's branding
  init puts the logo art there (a MutationObserver re-applies it for
  the first seconds). `preview.css` raises the backdrop opacity from
  0.07 to 0.18 with a slight dim, so the photo reads behind the page
  while the navy ground tints it and text stays readable.
- Verified before the push at phone width (390px, headless Chrome,
  real data): palette computed values match the blend, the backdrop is
  the photo (not the logo), document width equals the viewport — no
  horizontal scroll — and the cream cards / navy panels stay readable
  through the hero, The Counter and Cover Battle.
- If Joshua approves the look, the promotion path is mechanical: fold
  `preview.css`'s rules into `styles.css`, point the backdrop swap at
  `index.html`, and retire the preview files.

## New look promoted to LIVE — blended colors + convention backdrop (2026-12-15)

- Joshua approved the preview ("lets implement the new look"), so the
  blended palette and the convention-photo backdrop now dress the real
  homepage. `web/index.html` links the override sheet after
  `styles.css` and loads the backdrop file plus the same
  backdrop-setting inline script the preview used (no PREVIEW banner).
- The preview files were renamed for their permanent job:
  `preview.css` → `web/theme.css` (header rewritten, the dead
  `.preview-banner` rule dropped; every paint rule otherwise
  identical) and `preview-backdrop.js` → `web/backdrop.js` (the photo
  payload is byte-identical — md5-checked — and the global is now
  `window.MCC_BACKDROP`). The old preview-named files stay in the repo
  as the record of the preview; nothing references them anymore.
- `styles.css`, `app.js`, `config.js` and every data file are
  untouched — colors and backdrop only, market still closed, The
  Founder / Pre-Show and all features unchanged.
- `web/preview.html` is deleted: the preview served its purpose and
  the look is now the site itself.

## Preview: comic-shop background test (2026-12-15)

- Joshua did not like the convention-floor photo now live as the
  site backdrop and asked to preview a new background: a
  hyper-realistic comic-shop interior (long boxes down the aisle,
  a Funko wall, graded slabs in the case). `web/preview.html` is
  the current `web/index.html` copied with only three differences:
  a red "★ PREVIEW — NEW BACKGROUND ★" banner at the top of the
  body (styled inline, copying the old `preview.css` rule, since
  `theme.css` carries no banner rule), and the foot backdrop
  script loading `web/preview-shop-backdrop.js` instead of
  `backdrop.js`, its inline script reading the new global.
- `web/preview-shop-backdrop.js` carries the shop photo (from
  `backdrop-options/`, 2288×1088) re-encoded at 1600px wide, WebP
  — 269,758 bytes of photo in a 375,166-byte file — as
  `window.MCC_PREVIEW_SHOP_BACKDROP`. The preview sets it on
  `#site-backdrop` with the same observer pattern and the same
  0.18 opacity (theme.css) the live backdrop uses.
- The blended palette is unchanged — the preview loads the same
  `styles.css` + `theme.css` and every other script the live page
  loads. The live homepage is untouched: `index.html` (md5
  b3cc3cb94e810614ba1fbd7c98154cbc before and after), `theme.css`,
  `backdrop.js`, `styles.css`, `app.js` and `config.js` are all
  byte-identical. The live backdrop stays the convention photo
  until Joshua gives his verdict on the shop photo.

## Preview: Sample C "Miami sunset neon" colors (2026-12-15)

- Joshua found the blended live palette a bit dull and asked to
  pep it up with Miami neon colors. From the chat samples he
  picked Sample C — "Miami sunset": a deep purple-black ground
  (#12081c), dark plum panels and cards (#1e0f30 — the cards go
  dark in this scheme, not cream), a neon amber (#ff9e00) masthead
  and key badges, neon orange (#ff6b00) leading the wing-tab
  cycle, hot pink (#ff2975) on the primary buttons, hot badges
  and active nav, and neon teal (#00ffd0) on card borders and
  secondary accents. Wing tabs cycle orange / pink / teal / amber;
  text is white with soft lavender (#e3d5ff) underneath.
- `web/preview-neon.css` is the repaint: it mirrors `theme.css`
  role for role (palette variables, ground and backdrop, masthead,
  nav and controls, entrance, panels, boards, cards, badges, wing
  tabs, footer) and adds a tight neon glow — `box-shadow` /
  `text-shadow` — on the masthead, the lit wing tab, and the
  primary buttons, kept subtle so all text stays fully readable.
- `web/preview.html` is the only page that loads it: a `<link>`
  to `preview-neon.css` after `theme.css`, and the banner now
  reads "★ PREVIEW — NEW COLORS + BACKGROUND ★". The comic-shop
  backdrop (`preview-shop-backdrop.js`, 0.18 opacity) is exactly
  as it was, so Joshua judges colors and background together.
- The live site is unchanged: `index.html`, `theme.css`,
  `backdrop.js`, `styles.css`, `app.js` and `config.js` are all
  untouched, pending Joshua's verdict on the preview.

## Member profile pages (2026-12-16)

- Joshua's direction: every member gets a real profile page with
  a bio and more — and, at his direction, NO badges section and NO
  recent-activity feed on it. (The milestone badges that used to
  render under the profile header were removed from the profile
  page for exactly that reason; they still show on the front-page
  featured-member card.) Nothing here touches the market or
  auctions; the market stays closed.
- `supabase/add-profile-pages.sql` is the one-time update, written
  against the live schema and folded into `supabase/schema.sql`:
  collectors gains `collecting_since` (the year the member started
  collecting — separate from Member since; no other collector
  platform separates the two), `banner_url`, `interests` (text[])
  and `links` (jsonb, at most 3), plus a 1,000-character cap on
  the existing `bio` (the `city` column doubles as Location; both
  already existed). New `public.showcase_items` table — the TOP
  SHELF: up to 8 of a member's own items, in their order, with an
  optional 140-character note each; public read, owner-only write,
  and the write policies check the item belongs to the writer.
  New public `profile-media` storage bucket for banners, mirroring
  the covers/avatars folder-per-member pattern. The founder-feature
  guard freezes the new columns cross-member, and public_profiles
  is recreated from its live definition with the new fields
  appended. The migration also dresses the @alfred TEST account
  (bio, collecting since 2015, interests, one link, a banner
  borrowed from one of its own covers, a 4-item Top Shelf) purely
  so the build can be verified; The Founder's fields are untouched
  — no bio invented for him.
- The profile page (`?collector=<handle>`) now opens with the
  banner (member photo, or a tasteful gradient when none), then
  the existing header — avatar, name, @handle, Location, "Member
  since" — plus a distinct "Collecting since YYYY" line, the bio,
  "WHAT I COLLECT" chips (the six wings, plus free picks), up to
  3 links (noopener, http(s) only), the stat strip (items,
  followers, following — no values; the only money line anywhere
  is the pre-existing shelf total a member chose to share), and
  the TOP SHELF cover row with notes above the full shelf.
- Edit Profile gains: the bio at 1,000 characters with a live
  count, Location (the city field, relabelled), Collecting since
  (year), What I collect checkboxes (the plain word "checkbox"
  pattern — labelled picks for the six wings plus a free-picks
  line), a 3-row links editor, a banner upload/remove that works
  exactly like the profile photo, and a Top Shelf picker — tap
  items in order (numbered as you go, tap again to remove, 8 max)
  with a note field per pick, saved with the form.
- Until the SQL runs, everything degrades the way the other
  one-time updates do: `profilePagesReady` / `showcaseReady`
  probes keep the new sections hidden and the profile renders
  exactly as before. `web/config.js` is untouched.

## 2026-12-16 — Live backdrop swapped to the comic shop photo

- `web/backdrop.js` now carries the photorealistic comic-shop photo
  Joshua approved on Dec 15 (busy shop interior, long boxes, Funko
  wall, four cosplayers) — the exact encode that ran on preview.html
  as `window.MCC_PREVIEW_SHOP_BACKDROP`, under the live global
  `window.MCC_BACKDROP`. Swapped at Joshua's request after he noticed
  the old background still showing on the live site.
- The convention-floor photo is retired as the live backdrop (it
  served Dec 15–16). Nothing else changed: index.html, theme.css,
  styles.css, app.js and config.js are untouched — the live colors
  stay the blended theme, and the neon Sample C remains preview-only
  on preview.html.

## 2026-12-16 — Miami sunset neon colors live; preview retired

- Sample C ("Miami sunset neon") promoted from preview to the live
  site at Joshua's approval: `web/theme-neon.css` (the preview-neon
  sheet under a permanent name and header) is now linked in
  `web/index.html` right after `theme.css`. Deep purple-black ground
  (#12081c), dark plum cards (#1e0f30), neon amber masthead
  (#ff9e00), neon orange active wing tab (#ff6b00), hot pink primary
  buttons (#ff2975), neon teal borders. Colors only — theme.css,
  styles.css, app.js and config.js untouched; the market stays
  closed.
- With both Dec 16 changes live (the comic-shop backdrop and the
  neon colors), the preview is retired: `web/preview.html`,
  `web/preview-neon.css` and `web/preview-shop-backdrop.js` are
  deleted. Their contents live on as `web/backdrop.js` (the shop
  photo) and `web/theme-neon.css` (the neon sheet).

## 2026-12-16 — Neon look rolled out across the whole site

Joshua approved the live look ("Looks good lets update the whole
website"), so every view was audited at phone width (390×844) with a
computed-style scan for the two retired palettes (the noir charcoal /
pink and the navy / cream blend). Most views were already covered —
theme-neon.css had repainted theme.css role for role, and the base
sheet's own later sections run on the same CSS variables. The fixes
below are all in a new "whole-site rollout" section at the foot of
`web/theme-neon.css`; styles.css and theme.css are untouched, and
nothing about layout, content or behaviour changed — colors only.

Fixed (were still wearing old-palette colors):

- **Pre-Show** — the intro overlay's own ground was the noir black
  (#0B0B10); now the neon ground #12081c. (Card, frame and Founder
  portrait were already neon.)
- **Exhibit Hall / front page** — Heat Monitor price lines
  (.heat-price) were the old pale gold #ffd9a3; now neon amber.
  The COA badge wore the old gold #f5c542; it now matches the key
  badges in neon amber.
- **Key Vault** — the key-notes panel kept its old-gold wash and
  pale-gold heading; both now amber, as are the "you own this key"
  line and banner (their borders were already amber).
- **Book detail modal** — photo thumb wells sat on the old deep
  purple #0d0b24; now the neon well #150a26 (same for the trade
  pick rows and admin row thumbs).
- **Profile pages** — the bio paragraph's color was hardcoded in
  app.js markup in the old lavender #c9c5ef; now #e3d5ff (see the
  app.js note below). A member with no banner photo now gets a
  Miami-sunset gradient (orange → pink → teal) instead of the old
  violet sweep. Collector-card bios and admin report reasons also
  moved from the old lavender to #e3d5ff.
- **Signings** — deadline-alert text was pale gold; now amber
  (the alert box itself was already repainted).
- **Dealers Room / orders & status pills** — order statuses wore
  the old violet, blue and mint (#b537f2 / #0090FF / #00e5a0 /
  #55517e): shipped is now amber, received / completed / accepted
  are neon teal, cancelled / declined / withdrawn are muted plum.
  Same treatment for the SOLD badge (quiet plum), the TRADE badge
  (neon teal) and the friends "ok" state (neon teal).
- **My Badge** — the badge-card "signal bars" lit up in the old
  ivory #e8e2d4; now amber. Milestone chips (featured-member card)
  sat on the old deep purple with an old-gold graded variant; now
  the neon well with an amber graded variant.
- **Admin / section heads** — the #app sub-title hairline was the
  noir charcoal #232327; now plum #331b52. The Find-a-Book panel's
  dark-gold border (#57481a) is now the sheet's gold-line #8a5a00.

Already covered, verified with no changes needed: all six wing
tabs of the Exhibit Hall, Market and Trade (closed panels), My
Badge sign-in gate, Messages gate, Admin gate, Privacy / Terms /
Guidelines / Contact pages, the Join / Sign-in modal, the footer,
Cover Battle, Up & Coming, Free Reads, polls and the floor map.

app.js — three one-token color swaps, the only hardcoded inline
colors that CSS cannot reach (an inline style beats any stylesheet
rule): the profile bio and the trade-offer message (#c9c5ef →
#e3d5ff), and the Admin unknown-member avatar fallback (#55517e →
#2a1542). No behaviour changed.

Left alone by design, as in both sheets before this one: per-item
data colors (each book's cover-tile color, each member's avatar and
message-bubble colors) and the key-type / cover-type category
colors, which are a color code of their own.

Verified: rendered audit of every view at 390×844 against live
data — after the fixes, the only old-palette values left on screen
are those by-design data colors; no horizontal scroll anywhere;
zero JS exceptions. config.js untouched; the market stays closed.

## 2026-12-18 — Full content refresh: Heat, Up & Coming, Cover Battle, Signings

At the founder's direction ("refresh everything and update everything
with anything new"), all four rotating content files were refreshed in
one push. config.js untouched; the market stays closed.

- **Heat Monitor (web/heat.js)** — rebuilt from the newest CovrPrice
  Top 10 (week of Dec 14, 2026, published via Bleeding Cool Dec 16).
  Frank Miller books dominate after his passing: John Carter, Warlord
  of Mars #18 at #1 (his first published Marvel work), then the three
  hot Dec 9 DC card-stock variants (Green Lantern Corps #23 Anka,
  Teen Titans #4 Barrows, Legion of Super-Heroes #4 Marion — first
  Bat-Lad), Dark Knight Returns #4, Daredevil #181, Star Wars:
  Legacy #1 (Hughes, up from last week), Sin City: A Dame to Kill
  For #1, Dark Knight Returns #1 and Wolverine #1 (1982). Every
  coverUrl was downloaded and visually inspected against the exact
  issue/variant before use (Lunar Distribution for the three modern
  DC variants, League of Comic Geeks for the Miller classics,
  GoCollect for John Carter #18).
- **Hot Up & Coming (web/upcoming.js)** — removed Avengers #2 and
  Absolute Batman: Beyond Ark-M #1 (both released Dec 16, 2026).
  Added two verified newcomers: Dungeon Crawler Carl #1 (Vault,
  Jan 20, 2027 — 136+ announced variant covers; Cover A by Nathan
  Gooden, image verified) and Avengers: Incursions #1 (Marvel
  one-shot, Jan 27, 2027 — Al Ewing, founding Avengers vs. Thanos
  and the Cabal; Cover A by Francesco Mobili, image verified). The
  other eight entries (Chainkata #2 and Jessica Jones: Alias #1 on
  Dec 23; Hope Assembles and Maximum X-Men #2 on Jan 13; Absolute
  Black Canary Jan 20; Hulk War and Magneto: End of Days Feb 3;
  Angela #1 Feb 10) were kept and re-ranked by date.
- **Cover Battle (web/battles.js)** — rotated to week 2026-w52:
  Amazing Fantasy #15 vs. Incredible Hulk #181 (Spider-Man's first
  appearance vs. Wolverine's first full appearance), both Key Vault
  entries with verified covers. Champion reset to null per the
  refresh brief; the w51 Action Comics #1 / Detective Comics #27
  pairing is retired.
- **Signings (web/signings.js)** — verified: no event on the tab is
  past-dated before Dec 18, 2026 (the next one is the Greg Land
  Memphis shop signing, Dec 19). Added one genuinely new big-name
  announcement: CGC Private Signing: Michael Keaton (with Celebrity
  Authentics) — submissions must reach CGC by Dec 30, 2026,
  $510/$490 per item; confirmed on the Raremarq CGC events page and
  CGC's announcement. dataUpdated bumped to 2026-12-18.
- **Staleness sweep (no changes)** — Free Reads (web/library.js,
  37 public-domain items, hourly deterministic rotation), On This
  Day (web/onthisday.js, date-keyed with nearest-date fallback) and
  A Word From The Founder (web/founder-words.js, 7 lines on a pure
  ISO-week rotation) were all checked: nothing broken or past-dated,
  so those files were left untouched.

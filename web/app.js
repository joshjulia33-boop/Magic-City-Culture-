"use strict";
/* Magic City Culture presents The Collector's Hub — static front end.
   Talks straight to Supabase with the publishable key; every privacy rule
   lives in the database (see ../supabase/schema.sql). Values are only ever
   read from comic_values, which row-level security restricts to the owner,
   or from gallery_comics, which exposes a current value only where the
   owner opted in. */

const sb = window.supabase.createClient(
  window.MCC_CONFIG.SUPABASE_URL,
  window.MCC_CONFIG.SUPABASE_PUBLISHABLE_KEY,
);

// Master commerce switch (set in config.js by the owner). While it is
// off, every buy / sell / trade surface hides: no listings, no asking
// prices or FOR SALE badges, no trade builder or offer actions, and no
// Sell or Trade section in the book form. Nothing in the database
// changes — books keep their stored status and prices — and flipping
// the flag back on reopens the Market exactly as it was. See
// BUILD_NOTES.md ("Market closed switch").
const MARKET_OPEN = window.MCC_MARKET_OPEN !== false;
function marketClosedHtml(title) {
  return `<section class="block">
    <h2 class="view-title neon-text">${title}</h2>
    <div class="center-note market-closed">
      <p class="big">🛑 THE TRADING FLOOR IS CLOSED — FOR NOW</p>
      <p>Buying, selling and trading are paused while this part of the con gets ready — the trading floor opens later. The rest of the floor is open: browsing the Exhibit Hall still works. Check back soon.</p>
    </div>
  </section>`;
}

const COVER_COLORS = ["#FF2E88", "#00D4FF", "#B537F2", "#FF6EC7", "#0090FF", "#12102E", "#FF8A00", "#00E5A0", "#FF2E5F", "#00BFFF"];
const PUBLISHERS = ["Marvel", "DC Comics", "Image Comics", "Dark Horse", "IDW", "Dynamite", "AWA", "BOOM! Studios", "Other"];
// The standard CGC grade steps, 1.0 to 10.0. In the Add/Edit Book
// form they are the suggestions on the grade number box (a datalist):
// the member ticks "Graded" and types the number, or picks one of
// these. The grade is stored as the plain number ("9.8"); no tick
// saves no grade at all (a raw book). Older books carry values like
// "CGC 9.8" or "Raw — Fine" — gradeNumberOf pulls the number out of
// them, so editing a book shows just its number and never drops it.
const GRADE_STEPS = ["1.0", "1.5", "1.8", "2.0", "2.5", "3.0", "3.5", "4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0", "9.2", "9.4", "9.6", "9.8", "9.9", "10.0"];
// The cover types / finishes collectors actually mark, gathered from
// collector references (League of Comic Geeks' cover-enhancement list,
// NuGrade's and Comic Vine's variant-cover guides, grading glossaries).
// A book's picks live in comics.cover_type as one comma-joined string
// ("Virgin, Foil") — a cover can be several types at once.
const COVER_TYPES = ["Standard", "Metal", "Leather", "Foil", "Holographic", "Chromium", "Prismatic", "Acetate", "Lenticular", "Glow-in-the-Dark", "Embossed", "Die-Cut", "Cardstock", "Virgin", "Black & White", "Sketch", "Blank Sketch", "Photo", "Wraparound", "Connecting", "Gatefold", "Trading Card", "Incentive Variant"];
function coverTypesOf(c) {
  return String(c?.cover_type || "").split(",").map((t) => t.trim()).filter(Boolean);
}
// Collection wings (the fandom expansion Joshua approved Dec 15,
// 2026; full restructure the same day). Every item carries a
// category — its wing. "comic" is the flagship and the default for
// everything shelved before the wings; the other five wings ride
// the same comics columns (see supabase/add-wings.sql and
// add-wings-2.sql): format (a manga's format, a card's finish, a
// figure's condition, a game's completeness, a costume's build
// stage), edition (edition / language / region / version note) and
// line (a card's set, a figure's line, a game's platform, a
// costume's source series). A manga's volume and a card's number
// ride the issue column exactly the way a comic's issue number
// does, so tiles, search and key matching treat them alike. Rows
// read before the wings SQL ran simply have no category key and
// read as comics. Cosplay is showcase-only by the approved plan:
// no prices, no values, no graded, no signed — anywhere, ever.
const WINGS = {
  comic:   { name: "Comics", tab: "COMICS", hall: "THE COMICS HALL", hallName: "the Comics Hall", emoji: "\u{1F4DA}", badge: "", itemNoun: "book", itemsNoun: "Books", addTitle: "ADD A BOOK", editTitle: "EDIT BOOK", titleError: "The book needs a title.", lineLabel: null, formatLabel: "Format", editionLabel: "Edition", panelNoun: "BOOK", badgeNoun: "ISSUE", vaultTitle: "THE KEY VAULT" },
  manga:   { name: "Manga", tab: "MANGA", hall: "THE MANGA WING", hallName: "the Manga Wing", emoji: "\u{1F338}", badge: "MANGA", itemNoun: "volume", itemsNoun: "Volumes", addTitle: "ADD A MANGA", editTitle: "EDIT VOLUME", titleError: "The volume needs a series name.", lineLabel: "Demographic", formatLabel: "Format", editionLabel: "Edition", panelNoun: "VOLUME", badgeNoun: "VOLUME", vaultTitle: "THE MANGA KEY VAULT" },
  cards:   { name: "Cards", tab: "CARDS", hall: "THE CARD VAULT", hallName: "the Card Vault", emoji: "\u{1F0CF}", badge: "CARD", itemNoun: "card", itemsNoun: "Cards", addTitle: "ADD A CARD", editTitle: "EDIT CARD", titleError: "The card needs a name.", lineLabel: "Set", formatLabel: "Finish", editionLabel: "Edition", panelNoun: "CARD", badgeNoun: "CARD", vaultTitle: "KEY CARDS" },
  figures: { name: "Figures", tab: "FIGURES", hall: "THE FIGURE FLOOR", hallName: "the Figure Floor", emoji: "\u{1F9B8}", badge: "FIGURE", itemNoun: "figure", itemsNoun: "Figures", addTitle: "ADD A FIGURE", editTitle: "EDIT FIGURE", titleError: "The figure needs a name.", lineLabel: "Line", formatLabel: "Condition", editionLabel: "Exclusive / variant", panelNoun: "FIGURE", badgeNoun: "FIGURE", vaultTitle: "GRAIL FIGURES" },
  games:   { name: "Games", tab: "GAMES", hall: "THE GAME VAULT", hallName: "the Game Vault", emoji: "\u{1F3AE}", badge: "GAME", itemNoun: "game", itemsNoun: "Games", addTitle: "ADD A GAME", editTitle: "EDIT GAME", titleError: "The game needs a title.", lineLabel: "Platform", formatLabel: "Format", editionLabel: "Region", panelNoun: "GAME", badgeNoun: "GAME", vaultTitle: "KEY GAMES" },
  cosplay: { name: "Cosplay", tab: "COSPLAY", hall: "THE COSPLAY CORNER", hallName: "the Cosplay Corner", emoji: "\u{1F3AD}", badge: "COSPLAY", itemNoun: "costume", itemsNoun: "Costumes", addTitle: "ADD A COSTUME", editTitle: "EDIT COSTUME", titleError: "The costume needs a character.", lineLabel: "Source series", formatLabel: "Build stage", editionLabel: "Version", panelNoun: "COSTUME", badgeNoun: "COSTUME", vaultTitle: "THE COSPLAY CORNER" },
};
const WING_ORDER = ["comic", "manga", "cards", "figures", "games", "cosplay"];
function categoryOf(c) { const cat = c && c.category; return Object.prototype.hasOwnProperty.call(WINGS, cat) ? cat : "comic"; }
function wingOf(c) { return WINGS[categoryOf(c)]; }
const MANGA_FORMATS = ["Tank\u014dbon", "Omnibus", "Box Set", "Hardcover", "Single Issue", "Light Novel"];
const MANGA_PUBLISHERS = ["Viz Media", "Kodansha Comics", "Yen Press", "Seven Seas", "Dark Horse Manga", "Vertical", "Denpa", "Square Enix Manga", "Other"];
const MANGA_DEMOGRAPHICS = ["Sh\u014dnen", "Seinen", "Sh\u014djo", "Josei", "Kids"];
const CARDS_FORMATS = ["Holo", "Reverse Holo", "Non-Holo", "Foil", "Other"];
const CARDS_FRANCHISES = ["Pok\u00e9mon", "Magic: The Gathering", "Yu-Gi-Oh!", "Sports", "Movie/TV", "Other"];
const CARDS_SETS = ["Base Set", "Jungle", "Fossil", "Team Rocket", "Neo Genesis", "Limited Edition Alpha", "Limited Edition Beta", "Unlimited", "Revised Edition", "Legend of Blue Eyes White Dragon", "Topps", "Fleer", "O-Pee-Chee", "Other"];
const CARDS_RARITIES = ["Common", "Uncommon", "Rare", "Holo Rare", "Ultra Rare", "Secret Rare", "Promo", "Other"];
const CARDS_CONDITIONS = ["Near Mint", "Lightly Played", "Moderately Played", "Heavily Played", "Damaged"];
const CARDS_GRADERS = ["PSA", "CGC", "BGS", "SGC", "TAG", "Other"];
const FIGURES_FORMATS = ["Mint in Box", "Mint on Card", "Loose \u2014 Complete", "Loose", "Statue", "Bust"];
const FIGURES_MAKERS = ["Hasbro", "Mattel", "NECA", "Funko", "Hot Toys", "Bandai", "McFarlane Toys", "Diamond Select", "Other"];
const FIGURES_LINES = ["Marvel Legends", "Star Wars The Black Series", "Transformers", "G.I. Joe", "Masters of the Universe", "ThunderCats", "Teenage Mutant Ninja Turtles", "Funko Pop!", "Other"];
const FIGURES_UNIVERSES = ["Marvel", "DC Comics", "Star Wars", "Transformers", "G.I. Joe", "Masters of the Universe", "Teenage Mutant Ninja Turtles", "Anime & Manga", "Disney", "Video Games", "Horror", "Other"];
const FIGURES_SCALES = ["1:4 (18 in)", "1:6 (12 in)", "1:12 (6 in)", "1:18 (3.75 in)", "Funko Pop! vinyl", "Mini / Blind Box", "Other"];
const GAMES_FORMATS = ["Loose", "Game + Box", "Game + Manual", "Complete in Box", "Sealed", "Box Only", "Manual Only"];
const GAMES_PLATFORMS = ["NES", "Super NES", "Nintendo 64", "GameCube", "Wii", "Wii U", "Switch", "Game Boy", "Game Boy Advance", "Nintendo DS/3DS", "Genesis", "Saturn", "Dreamcast", "PlayStation", "PS2", "PS3", "PS4", "PS5", "Xbox", "Xbox 360", "Xbox One", "Xbox Series X", "PC", "Other"];
const GAMES_PUBLISHERS = ["Nintendo", "Sega", "Sony", "Microsoft", "Square Enix", "Capcom", "Konami", "Bandai Namco", "Atari", "Other"];
const GAMES_REGIONS = ["NTSC", "PAL", "Japan"];
const GAMES_VARIANTS = ["First Print", "Greatest Hits", "Player's Choice", "Limited Edition", "Collector's Edition", "Not for Resale", "Bundle Copy"];
const GAMES_GRADERS = ["Wata", "VGA", "CGC", "Other"];
const COSPLAY_FORMATS = ["Planning", "Building", "Finished", "Retired"];
const COSPLAY_SOURCES = ["Marvel", "DC Comics", "Star Wars", "Anime & Manga", "Video Games", "Disney", "Movies & TV", "Original Character", "Other"];
const COSPLAY_MADE = ["Handmade by me", "Made for me (commission)", "Bought & altered by me", "Bought ready-made", "Mix of made & bought"];
// The small line / format / edition line under a non-comic
// item's title on its cards. Comics never show it (their line,
// format and edition stay empty). With the per-wing fields
// (2026-12-15), a figure leads with its universe and year, a
// manga slips its year in after the format, and a card or game
// appends its year at the end — kept short, it's a phone.
function wingMetaLineHtml(c) {
  const cat = categoryOf(c);
  if (cat === "comic") return "";
  const year = c.release_year ? String(c.release_year) : "";
  const seq = cat === "figures"
    ? [c.franchise, year, c.line, c.format, c.edition]
    : cat === "manga"
      ? [c.line, c.format, year, c.edition]
      : cat === "cards" || cat === "games"
        ? [c.line, c.format, c.edition, year]
        : [c.line, c.format, c.edition];
  const bits = seq.map((s) => String(s || "").trim()).filter(Boolean);
  return bits.length ? `<p class="wing-meta">${esc(bits.join(" \u2022 "))}</p>` : "";
}
/* ---------------- the wing tab bar ----------------
   The restructure's spine (2026-12-15): one tab per wing, each in
   its own bordered box, wrapping on a phone so the page itself
   never scrolls sideways. The selected wing (wingScope) scopes
   the Exhibit Hall, the Key Vault, My Shelf, public shelves,
   search and the private stats — the global tabs (Market, Trade,
   My Badge, Signings, Dealers Room, Messages, Admin) are not
   per-wing and never change. */
function wingCountsOf(items) {
  const counts = {};
  for (const w of WING_ORDER) counts[w] = 0;
  for (const c of items) counts[categoryOf(c)]++;
  return counts;
}
function setWingScope(w) {
  wingScope = Object.prototype.hasOwnProperty.call(WINGS, w) ? w : "comic";
  vaultFilter = "all";
}
function wingTabBarHtml(counts) {
  return `<div class="wing-tabbar" role="group" aria-label="Choose a wing \u2014 every wing of the Hub">
    ${WING_ORDER.map((w) => { const W = WINGS[w]; const n = counts ? counts[w] : null;
      return `<button type="button" class="wing-tab" data-action="wing-scope" data-wing="${w}" aria-pressed="${wingScope === w}"><span class="wing-tab-emoji" aria-hidden="true">${W.emoji}</span><span class="wing-tab-name">${W.tab}</span>${n !== null && n !== undefined ? `<span class="wing-tab-count">${n}</span>` : ""}</button>`; }).join("")}
  </div>`;
}
// Payment methods a seller accepts on a listing, picked in the form and
// stored in comics.payment_methods as one comma-joined string ("Cash,
// Zelle") — the same shape as cover_type. Public by design, like the
// asking price: they are part of the offer to everyone. They are the
// OFF-SITE ways a buyer can pay the seller directly; card payment itself
// runs through Stripe Connect once the seller has set up payouts (see
// the Stripe section below). "Other" carries its detail in payment_other.
const PAYMENT_METHODS = ["Cash", "Cash App", "Venmo", "Zelle", "PayPal", "Other"];
function paymentMethodsOf(c) {
  return String(c?.payment_methods || "").split(",").map((t) => t.trim()).filter(Boolean);
}
function paymentLabel(c) {
  const other = String(c?.payment_other || "").trim();
  return paymentMethodsOf(c)
    .map((m) => (m === "Other" && other ? `Other (${other})` : m))
    .join(" · ");
}
// Extra photos live in comics.extra_photos as a JSON array of storage
// URLs — the back cover, corner/page close-ups and the COA photo. The
// main cover stays in cover_url, so a book holds 5 photos in total:
// cover + up to 4 extras. Rows read before the one-time SQL runs (or
// seeded rows) simply have no array yet.
const MAX_BOOK_PHOTOS = 5;
const MAX_EXTRA_PHOTOS = MAX_BOOK_PHOTOS - 1;
function extraPhotosOf(c) {
  let v = c?.extra_photos;
  if (typeof v === "string") {
    try { v = JSON.parse(v); } catch { v = []; }
  }
  if (!Array.isArray(v)) return [];
  const seen = new Set();
  const out = [];
  for (const u of v) {
    const url = String(u || "").trim();
    if (!url || url === c?.cover_url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
    if (out.length >= MAX_EXTRA_PHOTOS) break;
  }
  return out;
}
function bookPhotos(c) {
  const urls = [];
  if (c?.cover_url) urls.push(c.cover_url);
  for (const u of extraPhotosOf(c)) if (!urls.includes(u)) urls.push(u);
  return urls.slice(0, MAX_BOOK_PHOTOS);
}
// Autocomplete for the "Signed by" box: the researched artist roster in
// artists.js (window.SIGNER_ARTISTS — cover and variant-cover artists
// especially, classic through modern), merged at form-open time with
// every distinct signed_by name already saved on the site's books, so a
// name typed once is offered again. Suggestions only — any name can
// still be typed and saved as-is. The inline list is just a fallback
// in case artists.js fails to load.
const SIGNER_ARTISTS = Array.isArray(window.SIGNER_ARTISTS) && window.SIGNER_ARTISTS.length
  ? window.SIGNER_ARTISTS
  : ["Rob Liefeld", "John Giang", "Tyler Kirkham", "Peach Momoko", "Jae Lee", "Jim Lee", "Todd McFarlane", "Alex Ross", "Frank Miller", "Greg Capullo", "Tim Bradstreet", "Mico Suayan", "Katya Sinyukhina", "Daniel Warren Johnson", "Bjorn Barends"];
function signerSuggestions() {
  const names = new Map();
  for (const n of SIGNER_ARTISTS) names.set(n.toLowerCase(), n);
  for (const c of [...(typeof gallery !== "undefined" ? gallery : []), ...(typeof myComics !== "undefined" ? myComics : [])]) {
    const n = String(c?.signed_by || "").trim();
    if (n) names.set(n.toLowerCase(), n);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b));
}
function signerMatches(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return signerSuggestions()
    .filter((n) => n.toLowerCase().split(/[\s(]+/).some((w) => w.startsWith(q)) || n.toLowerCase().includes(q))
    .slice(0, 8);
}
// Tile colour for a book with no cover photo: the site just picks one
// from the palette — members don't choose it any more.
function pickTileColor() {
  return COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)];
}
const AVATAR_COLORS = COVER_COLORS;

/* ---------------- helpers ---------------- */
const $ = (sel, el = document) => el.querySelector(sel);
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
function money(cents) {
  if (cents === null || cents === undefined) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
function dollarsToCents(v) {
  const n = parseFloat(String(v).replace(/[^0-9.]/g, ""));
  return isNaN(n) ? null : Math.round(n * 100);
}
function centsToDollars(cents) { return cents ? String(cents / 100) : ""; }
function prettyDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function joinedLabel(iso) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
function orderDateLabel(iso) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
// A book counts as graded when its grade names a grader (older values
// like "CGC 9.8") or is a plain number from the 1.0–10.0 scale the
// Add/Edit form now saves ("9.8").
function isGraded(grade) { return /CGC|CBCS|PGX/.test(grade || "") || /^\d+\.\d$/.test(grade || ""); }
// The number inside a stored grade, normalised to one decimal place:
// "9.8" stays "9.8" and a legacy "CGC 9.6" / "CBCS 9.8" gives "9.6" /
// "9.8". A value with no number in range ("", "Raw — Fine") is a raw
// book and gives "" — the form's Graded box stays unticked for it.
function gradeNumberOf(grade) {
  const m = String(grade || "").match(/\d+(?:\.\d+)?/);
  if (!m) return "";
  const n = Number(m[0]);
  return n >= 1 && n <= 10 ? n.toFixed(1) : "";
}
function initialsOf(title) {
  return (title || "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

/* ---------------- state ---------------- */
let user = null;
let myProfile = null;            // my collectors row (or null)
let gallery = [];                // gallery_comics rows
let profiles = [];               // public_profiles rows
let listings = [];               // listings rows
let myComics = [];               // my comics rows
let myValues = new Map();        // comic_id -> comic_values row
let myOrders = [];               // enriched orders (buying + selling)
let myOffers = [];               // enriched trade offers (sent + received)
let offersReady = true;          // false until the offers tables exist (add-market-trades.sql)
let myFriendships = [];          // friendship rows I'm in (sent + received)
let friendsReady = true;         // false until the friendships table exists (add-friends.sql)
let myReports = [];              // open reports — loaded ONLY for the founder (add-admin.sql)
let adminReady = true;           // false until the reports table exists (add-admin.sql)
let adminBookQuery = "";         // admin: feature-a-book search text
let myMessages = [];             // direct-message rows I'm in (sent + received)
let messagesReady = true;        // false until the messages table exists (add-messages.sql)
let msgThreadWith = null;        // collector id of the open thread, or null = inbox
let msgPickerOpen = false;       // inbox: "new message" member picker showing
let msgDraft = "";               // send-box text, kept across the quiet refresh
let msgTimer = null;             // messages view: 15s quiet-refresh interval
let msgRefreshing = false;       // messages view: refresh re-entrancy guard
let bookLikes = [];              // book_likes rows — public with the book (add-comments.sql)
let likesReady = true;           // false until the book_likes table exists
let detailComicId = null;        // comic whose detail modal is open, or null
let detailComments = [];         // comments loaded for the open detail book
let detailCommentsFor = null;    // comic id detailComments belongs to
let commentsReady = true;        // false until the book_comments table exists (add-comments.sql)
let allFollows = [];             // follows rows — public, drives the counts (add-follows.sql)
let followsReady = true;         // false until the follows table exists (add-follows.sql)
let allPolls = [];               // polls rows — public (add-polls.sql)
let allPollOptions = [];         // poll_options rows — public
let allPollVotes = [];           // poll_votes rows — public, drives the counts
let pollsReady = true;           // false until the polls tables exist (add-polls.sql)
let battleVotes = [];            // cover_battle_votes rows — public, drives the tally (add-cover-battles.sql)
let battlesReady = true;         // false until the cover_battle_votes table exists
let grailsReady = true;          // false until comics.is_grail exists (add-grail.sql)
let avatarReady = true;          // false until collectors.avatar_url exists (add-avatar.sql)
let msgStyleReady = true;        // false until collectors.msg_color/msg_font exist (add-message-style.sql)
let profilePagesReady = true;    // false until the profile-page columns exist (add-profile-pages.sql)
let showcaseReady = true;        // false until the showcase_items table exists (add-profile-pages.sql)
let allShowcase = [];            // showcase_items rows — public, drives every Top Shelf
let notificationsReady = true;   // false until collectors.notifications_seen_at exists (add-notifications.sql)
let myBookComments = [];         // comments on MY books — feeds Notifications (feature 7)
let paymentsOn = false;          // true once stripe-config says the Stripe keys exist
let stripePublishableKey = "";   // publishable key from stripe-config (safe in the browser)
let payoutSyncTried = false;     // one automatic payout-status sync per sign-in
let tradeTargetId = "";          // builder: the listed book I want (its comic id)
let tradeGive = new Set();       // builder: my comic ids I put into the deal
let tradeWant = new Set();       // builder: their comic ids I ask for (target included)
let tradeCash = "";              // builder: cash I add, as typed
let tradeMessage = "";           // builder: note to the other member
let counterOfId = null;          // builder: offer id this build counters, or null
let radarArtist = "";            // signings: artist filter text (picked from suggestions or typed)
let heatIndex = 0;               // heat monitor: slide currently showing
let heatTimer = null;            // heat monitor: auto-cycle interval (cleared every render)
let heatPaused = false;          // heat monitor: pause auto-cycle on hover/touch
let upcIndex = 0;                // hot up & coming: slide currently showing
let upcTimer = null;             // hot up & coming: auto-cycle interval (cleared every render)
let upcPaused = false;           // hot up & coming: pause auto-cycle on hover/touch
let view = { kind: "gallery" };  // gallery | market | trade | profile | shelf | radar | shop | vault | admin (founder only) | messages (signed-in) | privacy | terms | guidelines | contact
let gallerySearch = "";
let galleryFilter = "all";       // all | covers | signed | graded | for_sale
let wingScope = "comic";         // the wing tab bar's selection — scopes gallery, vault, shelf, profiles, search, stats
let galleryGroup = false;
let shelfSearch = "";
let shelfFilter = "all";         // all | covers | signed | graded | for_sale
let vaultSearch = "";            // key vault: search text (title / character)
let vaultFilter = "all";         // key vault: all | first | origin | cover | solo | event | golden | silver | bronze | modern
let vaultKeyId = null;           // key vault: key whose detail modal is open
let importRows = null;           // collection import: parsed preview rows (null = no preview up)
let importPaste = "";            // collection import: paste-box draft, kept across re-renders
let importMsg = "";              // collection import: plain error line inside the panel
let importNote = "";             // collection import: neutral note (cap / unreadable lines)
let importResult = "";           // collection import: result line after a finished import
let importFileName = "";         // collection import: name of the file the rows came from
let busy = false;

const profileById = (id) => profiles.find((p) => p.id === id) || null;

/* ---------------- the founder's public name ----------------
   Joshua's call (2026-12-12): the founder is the mystery of the
   site — wherever his display name would show, to anyone, it reads
   "The Founder" instead. This is a DISPLAY-layer override only,
   keyed on the is_founder flag that already rides collector
   profiles and book rows (collector_is_founder): stored profile
   data is never rewritten, his @handle and his ?collector= links
   keep working exactly as before, and every surface that renders a
   name through these helpers — the Exhibit Hall, shelves, comments,
   messages, notifications, Admin and his own My Badge included —
   agrees. Other members' names are untouched. */
const FOUNDER_NAME = "The Founder";
function shownName(p) {
  if (!p) return null;
  return p.is_founder ? FOUNDER_NAME : p.display_name;
}
function shownOwnerName(c) {
  if (!c) return null;
  if (c.collector_is_founder) return FOUNDER_NAME;
  const p = c.collector_id ? profileById(c.collector_id) : null;
  return p && p.is_founder ? FOUNDER_NAME : c.collector_name;
}
function shownSellerName(l) {
  if (!l) return null;
  const p = l.seller_id ? profileById(l.seller_id) : null;
  return p ? shownName(p) : l.seller_name;
}

/* ---------------- milestone badges ----------------
   Earned-only badges computed from a member's PUBLIC counts — the
   same gallery-derived counts the collector cards and profiles
   already show (books, signed via is_signed, graded via isGraded()).
   Pure front-end: no database change, no values or prices. A member
   with no earned thresholds (e.g. zero books) renders nothing. */
const MILESTONE_THRESHOLDS = [
  { key: "books", thresholds: [[1, "First Book"], [10, "10 Books"], [25, "25 Books"], [50, "50 Books"], [100, "100 Books"]] },
  { key: "signed", thresholds: [[1, "First Signed"], [10, "10 Signed"], [25, "25 Signed"], [50, "50 Signed"]] },
  { key: "graded", thresholds: [[1, "First Graded"], [5, "5 Graded"], [10, "10 Graded"]] },
];
function publicCountsForBooks(books) {
  return {
    books: books.length,
    signed: books.filter((c) => c.is_signed).length,
    graded: books.filter((c) => isGraded(c.grade)).length,
  };
}
function publicCountsForCollector(collectorId) {
  return publicCountsForBooks(gallery.filter((c) => c.collector_id === collectorId));
}
function milestoneBadgeLabels(counts) {
  const labels = [];
  for (const { key, thresholds } of MILESTONE_THRESHOLDS) {
    const n = counts?.[key] || 0;
    for (const [min, label] of thresholds) if (n >= min) labels.push({ key, label });
  }
  return labels;
}
function milestoneBadgesHtml(counts) {
  const earned = milestoneBadgeLabels(counts);
  if (!earned.length) return "";
  return `<span class="milestone-badges" aria-label="Milestone badges">${earned.map((b) => `<span class="milestone-badge ${b.key}">${esc(b.label)}</span>`).join("")}</span>`;
}

/* ---------------- my barcode: personal collection links ----------------
   Every member's collection has a stable public link:
   <site>/?collector=<handle> (the collector id works too). It answers
   "show me THIS shelf": arriving with ?collector= opens
   that collector's public shelf page directly — the page a phone
   lands on when it scans the QR on the member's shirt. The link
   carries no private data: the shelf it opens is the ordinary public
   profile, where values stay private unless the owner opted in.
   The QR itself is drawn on the member's own device (bundled
   qrcode.js — no CDN, no key) in the MY COLLECTION BARCODE panel on
   My Shelf, from exactly this link. */
function collectionLinkFor(profile) {
  return `${window.location.origin}${window.location.pathname}?collector=${encodeURIComponent(profile.handle)}`;
}
function collectorFromUrl() {
  let raw = null;
  try { raw = new URLSearchParams(window.location.search).get("collector"); } catch { return null; }
  if (!raw) return null;
  const handle = raw.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (handle) {
    const byHandle = profiles.find((p) => p.handle === handle);
    if (byHandle) return byHandle;
    // The founder's retired handle (renamed to @thefounder,
    // 2026-12-12): shirts and links printed with ?collector=joshua
    // still land on his shelf. This only fires while NO member
    // actually holds the old handle — a real registration of it
    // wins the lookup above.
    if (handle === "joshua") {
      const founder = profiles.find((p) => p.handle === "thefounder");
      if (founder) return founder;
    }
  }
  return profiles.find((p) => p.id === raw.trim()) || null;
}

/* ---------------- shared fragments ---------------- */
function avatarHtml(p, size = "md") {
  const initial = (shownName(p) || "?").trim()[0]?.toUpperCase() || "?";
  // A member with a profile photo (see ../supabase/add-avatar.sql)
  // shows it in place of the initial — the photo covers the circle,
  // and if it ever fails to load it removes itself and the initial
  // underneath shows again. No photo → the coloured initial, exactly
  // as before. avatar_url is simply absent until that SQL runs.
  const photo = p.avatar_url
    ? `<img class="avatar-photo" src="${esc(p.avatar_url)}" alt="" loading="lazy" decoding="async" onerror="this.remove()" />`
    : "";
  return `<span class="avatar ${size}" style="background:${esc(p.avatar_color || "#FF2E88")}" aria-hidden="true">${esc(initial)}${photo}</span>`;
}
function badgesHtml(c) {
  let h = "";
  // The member's one grail (add-grail.sql). is_grail is simply absent
  // until that SQL runs, so the badge stays off every card before then.
  if (c.is_grail) h += `<span class="badge grail">🏆 GRAIL</span>`;
  // Every non-comic item wears its wing on every card — comics
  // are the floor's default and need no tag.
  const wingBadge = wingOf(c).badge;
  if (wingBadge) h += `<span class="badge ${categoryOf(c)}">${wingBadge}</span>`;
  // A book that matches a Key Vault entry (same normalised title +
  // issue) wears the KEY badge on every card — gallery, shelves,
  // market picks. Being a key issue is a public fact about the book;
  // the badge never carries any value or price.
  if (keyMatchFor(c)) h += `<span class="badge key">🗝️ KEY</span>`;
  if (c.is_signed) h += `<span class="badge signed">SIGNED</span>`;
  if (c.has_coa) h += `<span class="badge coa">COA</span>`;
  if (c.has_remark) h += `<span class="badge remark">REMARQUED</span>`;
  for (const t of coverTypesOf(c)) h += `<span class="badge covertype">${esc(t.toUpperCase())}</span>`;
  if (c.grade) h += `<span class="badge">${esc(c.grade)}</span>`;
  if (MARKET_OPEN && categoryOf(c) !== "cosplay" && c.status === "for_sale" && c.asking_price_cents != null) h += `<span class="badge sale">FOR SALE ${esc(money(c.asking_price_cents))}</span>`;
  if (MARKET_OPEN && categoryOf(c) !== "cosplay" && c.status === "for_sale" && c.open_to_trades) h += `<span class="badge trade">OPEN TO TRADES</span>`;
  if (c.status === "sold") h += `<span class="badge sold">SOLD</span>`;
  if (c.status === "wishlist") h += `<span class="badge">WISHLIST</span>`;
  return h;
}
function tileInnerHtml(c) {
  return `<div class="halftone"></div>
    <div class="tile-top">
      <div class="tag-row">
        ${c.publisher ? `<span class="tag-pub">${esc(c.publisher)}</span>` : "<span></span>"}
        ${c.issue ? `<span class="tag-issue">${esc(c.issue)}</span>` : ""}
      </div>
      <p class="tile-title">${esc(c.title)}</p>
      ${c.variant ? `<p class="tile-variant">${esc(c.variant)}</p>` : ""}
    </div>
    <div class="tile-bottom">
      <span class="initials" aria-hidden="true">${esc(initialsOf(c.title))}</span>
      <div class="badges">${badgesHtml(c)}</div>
    </div>`;
}
function coverHtml(c, large = false) {
  if (c.cover_url) {
    // The tile renders underneath the photo, so if the image ever fails
    // to load (bad URL, file removed) the error handler in the init
    // section drops the <img> and the book falls back to its colour tile
    // instead of showing a broken-image icon to every visitor.
    return `<div class="cover has-photo" data-large="${large ? "1" : ""}" style="background:${esc(c.cover_color || "#FF2E88")}">
      ${tileInnerHtml(c)}
      <img class="photo" src="${esc(c.cover_url)}" alt="Cover of ${esc(c.title)} ${esc(c.issue)}" loading="lazy" decoding="async" />
      <div class="photo-badges"><div class="badges">${badgesHtml(c)}</div></div>
    </div>`;
  }
  return `<div class="cover tile ${large ? "large" : ""}" style="background:${esc(c.cover_color || "#FF2E88")}">${tileInnerHtml(c)}</div>`;
}
/* ---------------- likes & comments ----------------
   Likes and comments are public with the book (see
   ../supabase/add-comments.sql): anyone can read the counts and the
   threads; members like/unlike and comment as themselves; a comment
   is deleted by its author or by the founder. Until that SQL runs,
   likesReady / commentsReady are false and all of this stays quietly
   out of the way — no buttons, no section, no errors. Nothing here
   ever touches a book's values. */
function likeCountFor(comicId) {
  return bookLikes.reduce((n, l) => n + (l.comic_id === comicId ? 1 : 0), 0);
}
function iLiked(comicId) {
  return !!myProfile && bookLikes.some((l) => l.comic_id === comicId && l.collector_id === myProfile.id);
}
function likeButtonHtml(c) {
  if (!likesReady) return "";
  const n = likeCountFor(c.id);
  const liked = iLiked(c.id);
  return `<button type="button" class="like-btn${liked ? " liked" : ""}" data-action="toggle-like" data-id="${c.id}" aria-pressed="${liked}" aria-label="${liked ? "Unlike" : "Like"} ${esc(c.title)} ${esc(c.issue)} — ${n} like${n === 1 ? "" : "s"}"><span class="like-heart" aria-hidden="true">${liked ? "♥" : "♡"}</span><span class="like-count">${n}</span></button>`;
}
async function toggleLike(comicId) {
  if (!likesReady) return;
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  if (busy) return;
  busy = true;
  try {
    if (iLiked(comicId)) {
      const { error } = await sb.from("book_likes").delete()
        .eq("comic_id", comicId).eq("collector_id", myProfile.id);
      if (error) throw error;
      bookLikes = bookLikes.filter((l) => !(l.comic_id === comicId && l.collector_id === myProfile.id));
    } else {
      const { error } = await sb.from("book_likes").insert({ comic_id: comicId, collector_id: myProfile.id });
      if (error) throw error;
      bookLikes.push({ comic_id: comicId, collector_id: myProfile.id, created_at: new Date().toISOString() });
    }
    render();
    // If this book's page is open over the view, refresh it in place
    // so the heart and count there agree with the card behind it.
    if (detailComicId === comicId) {
      const c = detailComic(comicId);
      if (c) renderDetailModal(c);
    }
  } catch (ex) {
    setNotice(ex.message || "That like didn't stick — try again.");
  } finally {
    busy = false;
  }
}
function galleryCardHtml(c) {
  return `<article class="card">
    <button type="button" class="cover-btn" data-action="open-detail" data-id="${c.id}" aria-label="View ${esc(c.title)} ${esc(c.issue)} from ${esc(shownOwnerName(c))}'s shelf">${coverHtml(c)}</button>
    <div class="card-body">
      <p class="title">${esc(c.title)} ${esc(c.issue)}</p>
      ${wingMetaLineHtml(c)}
      <button type="button" class="owner-link" data-action="goto-profile" data-id="${c.collector_id}">${esc(shownOwnerName(c))}</button>
      ${c.current_value_cents != null && categoryOf(c) !== "cosplay" ? `<p class="worth">Worth ${esc(money(c.current_value_cents))}</p>` : ""}
      ${MARKET_OPEN && categoryOf(c) !== "cosplay" && c.status === "for_sale" && c.asking_price_cents != null ? `<p class="forsale">FOR SALE — ${esc(money(c.asking_price_cents))}</p>` : ""}
      ${c.status === "sold" ? `<p class="sold-tag">SOLD</p>` : ""}
      ${likeButtonHtml(c)}
    </div>
  </article>`;
}

/* ---------------- notice & modal ---------------- */
function setNotice(msg) {
  const slot = $("#notice-slot");
  slot.innerHTML = msg
    ? `<div class="notice" role="alert"><p>${esc(msg)}</p><button type="button" data-action="dismiss-notice" aria-label="Dismiss message">✕</button></div>`
    : "";
}
function openModal(html, wide = false) {
  $("#modal-slot").innerHTML = `<div class="modal-backdrop" data-action-backdrop>
    <div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true">${html}</div>
  </div>`;
}
function closeModal() { $("#modal-slot").innerHTML = ""; detailComicId = null; }
function modalHead(title) {
  return `<button type="button" class="modal-x" data-action="close-modal" aria-label="Close">✕</button><h3>${esc(title)}</h3>`;
}

/* ---------------- data ---------------- */
async function loadPublic() {
  const [g, p, l] = await Promise.all([
    sb.from("gallery_comics").select("*").order("created_at", { ascending: false }).limit(1000),
    sb.from("public_profiles").select("*").order("created_at", { ascending: true }).limit(500),
    sb.from("listings").select("*").order("listed_at", { ascending: false }).limit(1000),
  ]);
  if (g.error) throw g.error;
  if (p.error) throw p.error;
  if (l.error) throw l.error;
  gallery = g.data || [];
  profiles = p.data || [];
  listings = l.data || [];
  // Until add-grail.sql runs, gallery/listings rows have no is_grail
  // key at all — the Grail button, badge and Wall then stay hidden,
  // exactly like the other one-time updates' missing fields.
  const grailSample = gallery[0] || listings[0];
  if (grailSample) grailsReady = "is_grail" in grailSample;
  // Until add-profile-pages.sql runs, public_profiles rows have no
  // banner_url key at all — the profile-page extras (banner,
  // collecting since, interests, links) then stay off the page,
  // exactly like the other one-time updates' missing fields.
  profilePagesReady = !profiles.length || "banner_url" in profiles[0];
  await loadBookSocial();
  await loadBattles();
  await loadShowcase();
}
// Top Shelf picks load with the public data too (they are public
// show-off data — see ../supabase/add-profile-pages.sql) and never
// break it: until that SQL runs, the table doesn't exist and no
// Top Shelf renders anywhere.
async function loadShowcase() {
  const { data, error } = await sb.from("showcase_items").select("*").order("position", { ascending: true }).limit(5000);
  if (error) { showcaseReady = false; allShowcase = []; }
  else { showcaseReady = true; allShowcase = data || []; }
}
// Cover Battle votes load with the public data too (the tally is
// public community data — see ../supabase/add-cover-battles.sql) and
// never break it: until that SQL runs, the table doesn't exist and
// the COVER BATTLE panel simply stays hidden. The pairing itself is
// the static file web/battles.js — no table involved.
async function loadBattles() {
  const { data, error } = await sb.from("cover_battle_votes").select("*").limit(5000);
  if (error) { battlesReady = false; battleVotes = []; }
  else { battlesReady = true; battleVotes = data || []; }
}
// Likes load with the public data and never break it: until
// supabase/add-comments.sql runs, the book_likes table doesn't exist
// and the like buttons simply stay off the cards. The comments table
// is only probed here (one row) — a book's thread loads when its
// page opens.
async function loadBookSocial() {
  const { data, error } = await sb.from("book_likes").select("*").limit(5000);
  if (error) { likesReady = false; bookLikes = []; }
  else { likesReady = true; bookLikes = data || []; }
  const probe = await sb.from("book_comments").select("id").limit(1);
  commentsReady = !probe.error;
  await loadFollows();
}
// Follows load with the public data too (counts are public — see
// ../supabase/add-follows.sql) and never break it: until that SQL
// runs, the follows table doesn't exist and the follow buttons,
// counts and the Following group simply stay out of the way.
async function loadFollows() {
  const { data, error } = await sb.from("follows").select("*").limit(5000);
  if (error) { followsReady = false; allFollows = []; }
  else { followsReady = true; allFollows = data || []; }
  await loadPolls();
}
// Polls load with the public data too (questions, options and vote
// counts are public community data — see ../supabase/add-polls.sql)
// and never break it: until that SQL runs, the tables don't exist
// and the POLLS panel and the Admin poll tools stay out of the way.
async function loadPolls() {
  const [p, o, v] = await Promise.all([
    sb.from("polls").select("*").order("created_at", { ascending: false }).limit(50),
    sb.from("poll_options").select("*").order("sort", { ascending: true }).limit(500),
    sb.from("poll_votes").select("*").limit(5000),
  ]);
  if (p.error || o.error || v.error) {
    pollsReady = false; allPolls = []; allPollOptions = []; allPollVotes = [];
    return;
  }
  pollsReady = true;
  allPolls = p.data || [];
  allPollOptions = o.data || [];
  allPollVotes = v.data || [];
}
async function resolveMyProfile() {
  myProfile = null;
  if (!user) return;
  const { data, error } = await sb.from("collectors").select("*").eq("auth_user_id", user.id).maybeSingle();
  if (error) throw error;
  myProfile = data || null;
  // Until add-avatar.sql runs, the collectors row has no avatar_url
  // key at all — the Edit Profile photo section then stays hidden and
  // every avatar stays the coloured initial.
  avatarReady = !myProfile || "avatar_url" in myProfile;
  // Same for the message-style columns (add-message-style.sql): until
  // they exist, the Edit Profile Message style section stays hidden
  // and every bubble wears the site defaults.
  msgStyleReady = !myProfile || ("msg_color" in myProfile && "msg_font" in myProfile);
  // Same for the profile-page columns (add-profile-pages.sql):
  // until they exist, the new Edit Profile sections stay hidden.
  if (myProfile) profilePagesReady = "banner_url" in myProfile;
  // Same for the notifications watermark (add-notifications.sql):
  // until it exists, the NOTIFICATIONS panel stays hidden. It is a
  // private field — it never rides public_profiles.
  notificationsReady = !myProfile || "notifications_seen_at" in myProfile;
}
async function loadMine() {
  myComics = []; myValues = new Map(); myOrders = []; myOffers = []; offersReady = true;
  myFriendships = []; friendsReady = true;
  myBookComments = [];
  myReports = []; adminReady = true;
  myMessages = []; messagesReady = true;
  myShirtRequests = []; allShirtRequests = []; shirtRequestsReady = true;
  contactMessages = []; contactReady = true;
  if (!myProfile) return;
  const [c, o] = await Promise.all([
    sb.from("comics").select("*").eq("collector_id", myProfile.id).order("created_at", { ascending: false }).limit(1000),
    sb.from("orders").select("*").or(`buyer_id.eq.${myProfile.id},seller_id.eq.${myProfile.id}`).order("created_at", { ascending: false }).limit(500),
  ]);
  if (c.error) throw c.error;
  if (o.error) throw o.error;
  myComics = c.data || [];
  if (myComics.length) grailsReady = "is_grail" in myComics[0];
  if (myComics.length) {
    const ids = myComics.map((x) => x.id);
    const { data: vals, error: vErr } = await sb.from("comic_values").select("*").in("comic_id", ids);
    if (vErr) throw vErr;
    myValues = new Map((vals || []).map((v) => [v.comic_id, v]));
  }
  // Enrich orders with comic titles (comics are publicly readable) and
  // the other party's public profile.
  const raw = o.data || [];
  if (raw.length) {
    const comicIds = [...new Set(raw.map((x) => x.comic_id))];
    const { data: comics } = await sb.from("comics").select("id,title,issue,cover_color,cover_url").in("id", comicIds);
    const cmap = new Map((comics || []).map((x) => [x.id, x]));
    myOrders = raw.map((x) => ({ ...x, comic: cmap.get(x.comic_id) || null }));
  } else {
    myOrders = [];
  }
  await loadMyOffers();
  await loadMyFriendships();
  await loadAdmin();
  await loadMyMessages();
  await loadMyBookComments();
  await loadMyShirtRequests();
  await loadContactMessages();
}
// Comments on MY books, newest first — loaded only for the
// Notifications panel (feature 7); the per-book threads still load
// on demand in the detail view. Never breaks the shelf: until
// add-comments.sql runs (commentsReady false) it simply stays empty.
async function loadMyBookComments() {
  myBookComments = [];
  if (!myProfile || !commentsReady || !myComics.length) return;
  const { data, error } = await sb.from("book_comments").select("*")
    .in("comic_id", myComics.map((c) => c.id))
    .order("created_at", { ascending: false }).limit(50);
  if (!error) myBookComments = data || [];
}
// Trade offers load separately and never break the rest of the shelf:
// until supabase/add-market-trades.sql runs, the offers tables don't
// exist and the Trade tab says trading is being switched on instead.
async function loadMyOffers() {
  myOffers = [];
  if (!myProfile) return;
  const { data: offs, error } = await sb.from("offers")
    .select("*")
    .or(`from_collector_id.eq.${myProfile.id},to_collector_id.eq.${myProfile.id}`)
    .order("created_at", { ascending: false }).limit(500);
  if (error) { offersReady = false; return; }
  const raw = offs || [];
  if (!raw.length) return;
  const { data: items, error: iErr } = await sb.from("offer_items")
    .select("*").in("offer_id", raw.map((o) => o.id)).limit(2000);
  if (iErr) { offersReady = false; return; }
  const comicIds = new Set(raw.map((o) => o.target_comic_id));
  for (const it of items || []) comicIds.add(it.comic_id);
  let cmap = new Map();
  if (comicIds.size) {
    // Comics are publicly readable; select * so rows simply lack the
    // market columns until the one-time SQL adds them.
    const { data: comics } = await sb.from("comics").select("*").in("id", [...comicIds]);
    cmap = new Map((comics || []).map((x) => [x.id, x]));
  }
  myOffers = raw.map((o) => ({
    ...o,
    // cash_status arrives with add-stripe-payments.sql; until then (and
    // for rows written before it) derive the same meaning here: an
    // accepted deal with cash on it has that cash outstanding.
    cash_status: o.cash_status || (o.cash_cents > 0 && o.status === "accepted" ? "pending" : "not_required"),
    target: cmap.get(o.target_comic_id) || null,
    offered: (items || []).filter((i) => i.offer_id === o.id && i.side === "offered")
      .map((i) => ({ ...i, comic: cmap.get(i.comic_id) || null })),
    requested: (items || []).filter((i) => i.offer_id === o.id && i.side === "requested")
      .map((i) => ({ ...i, comic: cmap.get(i.comic_id) || null })),
  }));
}
// Friendships load separately and never break the rest of the shelf:
// until supabase/add-friends.sql runs, the friendships table doesn't
// exist and the friends buttons/sections simply stay out of the way.
async function loadMyFriendships() {
  myFriendships = [];
  if (!myProfile) return;
  const { data, error } = await sb.from("friendships")
    .select("*")
    .or(`requester_id.eq.${myProfile.id},addressee_id.eq.${myProfile.id}`)
    .order("created_at", { ascending: false }).limit(500);
  if (error) { friendsReady = false; return; }
  myFriendships = data || [];
}
// Admin data loads separately and never breaks anything else: until
// supabase/add-admin.sql runs, the reports table doesn't exist and the
// Report buttons / ADMIN sections simply stay out of the way. The
// founder gets his open reports; any other member's call is only a
// one-row existence probe (RLS shows them nothing of the contents).
async function loadAdmin() {
  myReports = [];
  if (!myProfile) return;
  if (!myProfile.is_founder) {
    const { error } = await sb.from("reports").select("id").limit(1);
    if (error) adminReady = false;
    return;
  }
  const { data, error } = await sb.from("reports")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: false }).limit(200);
  if (error) { adminReady = false; return; }
  myReports = data || [];
}
// Direct messages load separately and never break anything else:
// until supabase/add-messages.sql runs, the messages table doesn't
// exist and the MESSAGES tab just shows a "being switched on" note
// while the MESSAGE buttons stay out of the way. RLS shows me only
// rows I'm a party to — nobody, founder included, can read a
// conversation they aren't in.
async function loadMyMessages() {
  myMessages = [];
  if (!myProfile) return;
  const { data, error } = await sb.from("messages")
    .select("*")
    .or(`sender_id.eq.${myProfile.id},recipient_id.eq.${myProfile.id}`)
    .order("created_at", { ascending: false }).limit(1000);
  if (error) { messagesReady = false; return; }
  myMessages = data || [];
}
function myUnreadCount() {
  if (!myProfile) return 0;
  return myMessages.filter((m) => m.recipient_id === myProfile.id && !m.read_at).length;
}
// Barcode-shirt requests load separately and never break anything
// else: until supabase/add-shirt-requests.sql runs, the table doesn't
// exist and the Shop panel says requests are being switched on (the
// My Shelf barcode panel needs no table and always works). RLS shows
// me only my own requests; the founder's read-all is what fills his
// ADMIN work list.
async function loadMyShirtRequests() {
  myShirtRequests = [];
  allShirtRequests = [];
  if (!myProfile) return;
  const { data, error } = await sb.from("shirt_requests")
    .select("*")
    .eq("collector_id", myProfile.id)
    .order("created_at", { ascending: false }).limit(50);
  if (error) { shirtRequestsReady = false; return; }
  myShirtRequests = data || [];
  if (myProfile.is_founder) {
    const { data: all, error: allErr } = await sb.from("shirt_requests")
      .select("*")
      .order("created_at", { ascending: false }).limit(100);
    if (!allErr) allShirtRequests = all || [];
  }
}
// Contact messages load separately and never break anything else:
// until supabase/add-contact-messages.sql runs, the table doesn't
// exist and the Contact page says messages are being switched on.
// SELECT is founder-only in the database, so a member's call here is
// just an existence probe (it can only ever return an error or an
// empty set — never anyone's message); the founder's call fills his
// ADMIN inbox. Visitors can't probe at all: their send attempt is
// what learns, and the submit handler degrades the same way.
async function loadContactMessages() {
  contactMessages = [];
  if (!myProfile) return;
  if (!myProfile.is_founder) {
    const { error } = await sb.from("contact_messages").select("id").limit(1);
    if (error) contactReady = false;
    return;
  }
  const { data, error } = await sb.from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false }).limit(100);
  if (error) { contactReady = false; return; }
  contactMessages = data || [];
}
async function refreshAll() {
  await loadPublic();
  await resolveMyProfile();
  await loadMine();
}

/* ---------------- header ---------------- */
function renderHeader() {
  // The ADMIN tab exists only for the founder: it is added to the nav
  // when his profile says is_founder and removed for everyone else —
  // no tab, no trace. (The data layer enforces the real boundary; this
  // is just the door being invisible.)
  const nav = $("#main-nav");
  if (nav) {
    const adminBtn = nav.querySelector('[data-view="admin"]');
    if (myProfile?.is_founder) {
      nav.classList.add("has-admin");
      if (!adminBtn) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "nav-btn";
        b.dataset.view = "admin";
        b.textContent = "ADMIN";
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => setView({ kind: "admin" }));
        nav.appendChild(b);
      }
    } else {
      nav.classList.remove("has-admin");
      if (adminBtn) adminBtn.remove();
      if (view.kind === "admin") view = { kind: "gallery" };
    }
    // The MESSAGES tab exists only for signed-in members: hidden for
    // visitors (no tab, no trace), with an unread-count badge when
    // there is something waiting. The wide-screen nav widens its row
    // via the has-messages class so every tab still fits its box.
    const msgBtn = nav.querySelector('[data-view="messages"]');
    if (msgBtn) {
      const signedIn = !!user;
      msgBtn.hidden = !signedIn;
      nav.classList.toggle("has-messages", signedIn);
      if (!signedIn && view.kind === "messages") view = { kind: "gallery" };
      const badge = msgBtn.querySelector(".nav-badge");
      if (badge) {
        const unread = signedIn ? myUnreadCount() : 0;
        badge.hidden = unread === 0;
        badge.textContent = unread > 99 ? "99+" : String(unread);
      }
    }
  }
  document.querySelectorAll("#main-nav .nav-btn").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.view === view.kind));
  });
  // The account controls live in the FOOTER now (Joshua's call,
  // 2026-12-11): the banner row under the masthead — logo thumbnail,
  // PRESENTS / THE COLLECTOR'S HUB, the member's avatar chip and the
  // SIGN OUT button — duplicated the hero and is gone. The footer
  // slot carries SIGN OUT for members; the controls that shared the
  // old row ride along so no path is lost: CREATE PROFILE for a
  // signed-in user with no profile yet, and JOIN for signed-out
  // visitors (the views carry their own sign-in/join buttons too).
  const slot = $("#footer-actions");
  if (slot) {
    if (user && myProfile) {
      slot.innerHTML = `<button type="button" class="btn btn-ghost btn-sm" data-action="sign-out">SIGN OUT</button>`;
    } else if (user) {
      slot.innerHTML = `
        <button type="button" class="btn btn-blue btn-sm" data-action="create-profile">CREATE PROFILE</button>
        <button type="button" class="btn btn-ghost btn-sm" data-action="sign-out">SIGN OUT</button>`;
    } else {
      slot.innerHTML = `<button type="button" class="btn btn-blue btn-sm" data-action="open-auth" data-mode="join">JOIN</button>`;
    }
  }
  // Re-measure the masthead and the tab labels: the ADMIN / MESSAGES
  // tabs appearing or disappearing changes the space they share.
  if (window.__mccFitBranding) window.__mccFitBranding();
}

/* ---------------- gallery ---------------- */
function filteredGallery() {
  const q = gallerySearch.trim().toLowerCase();
  return gallery.filter((c) => {
    if (categoryOf(c) !== wingScope) return false;
    if (galleryFilter === "covers" && !c.cover_url) return false;
    if (galleryFilter === "signed" && !c.is_signed) return false;
    if (galleryFilter === "remarqued" && !c.has_remark) return false;
    if (galleryFilter === "graded" && !isGraded(c.grade)) return false;
    if (MARKET_OPEN && galleryFilter === "for_sale" && c.status !== "for_sale") return false;
    if (!q) return true;
    return (
      (c.title || "").toLowerCase().includes(q) ||
      (c.variant || "").toLowerCase().includes(q) ||
      (c.publisher || "").toLowerCase().includes(q) ||
      (c.line || "").toLowerCase().includes(q) ||
      (c.format || "").toLowerCase().includes(q) ||
      (c.edition || "").toLowerCase().includes(q) ||
      (c.collector_name || "").toLowerCase().includes(q) ||
      (shownOwnerName(c) || "").toLowerCase().includes(q) ||
      (c.collector_handle || "").toLowerCase().includes(q)
    );
  });
}
/* ---------------- featured by the founder ----------------
   The front-page payoff of the Admin dashboard: whatever the founder
   features (a book, a member) shows here for EVERYONE, rendered with
   the same cards the gallery uses. The flags ride
   the public views (is_featured); until add-admin.sql runs they are
   simply absent and the strip renders nothing. */
function featuredMemberCardHtml(p) {
  const books = gallery.filter((c) => c.collector_id === p.id);
  const signed = books.filter((c) => c.is_signed).length;
  return `<article class="collector-card">
    <button type="button" class="collector-main" data-action="goto-profile" data-id="${p.id}" aria-label="View ${esc(shownName(p))}'s shelf">
      ${avatarHtml(p, "lg")}
      <span>
        <span class="cname">${esc(shownName(p))}</span>
        <span class="chandle" style="display:block">@${esc(p.handle)}${p.city ? ` • ${esc(p.city)}` : ""}</span>
        ${p.bio ? `<span class="cbio" style="display:block">${esc(p.bio)}</span>` : ""}
        <span class="cmeta" style="display:block">${books.length} books • ${signed} signed${followsReady ? ` • ${followCountLabel(followerCountFor(p.id), "follower")}` : ""} • Joined ${esc(joinedLabel(p.created_at))}</span>
        ${milestoneBadgesHtml(publicCountsForBooks(books))}
      </span>
    </button>
    ${friendButtonHtml(p)}
    ${followButtonHtml(p)}
  </article>`;
}
function featuredStripHtml() {
  const books = gallery.filter((c) => c.is_featured && categoryOf(c) === "comic");
  const members = profiles.filter((p) => p.is_featured);
  if (!books.length && !members.length) return "";
  return `<section class="featured-strip" id="sec-featured">
    <h2 class="heat-title">⭐ THE FOUNDER'S PICKS</h2>
    ${books.length ? `<div class="grid">${books.map(galleryCardHtml).join("")}</div>` : ""}
    ${members.length ? `<div class="collector-list">${members.map(featuredMemberCardHtml).join("")}</div>` : ""}
  </section>`;
}
/* ---------------- wall of grails ----------------
   Every member's ONE grail book (comics.is_grail — see
   ../supabase/add-grail.sql; the database allows at most one per
   member), shown on the Gallery as the standard gallery cards, which
   already carry the owner's name and never a price or value. The
   founder's grail leads, then the newest books first. Until the SQL
   runs is_grail is absent from every row and the panel renders
   nothing; it also renders nothing when nobody has picked a grail. */
function wallOfGrailsHtml() {
  const grails = gallery.filter((c) => c.is_grail && categoryOf(c) === "comic");
  if (!grails.length) return "";
  const sorted = [...grails].sort((a, b) =>
    Number(!!b.collector_is_founder) - Number(!!a.collector_is_founder)
    || String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return `<section class="grail-wall">
    <h2 class="heat-title">🏆 WALL OF GRAILS</h2>
    <p class="view-sub">The one book each member calls their grail — the crown of their shelf.</p>
    <div class="grid">${sorted.map(galleryCardHtml).join("")}</div>
  </section>`;
}
/* ---------------- grail of the week ----------------
   One member's grail in the spotlight, rotating weekly. The pick is
   a pure function of the calendar week and the current grail set:
   grails are sorted into a fixed order (by collector, then oldest
   first) and the ISO week stamp picks the slot, so the same book
   holds the spotlight all week and another takes over when the week
   turns — no database field, no founder action, nothing to schedule.
   Distinct from FEATURED BY THE FOUNDER (the founder's own picks)
   and from the WALL OF GRAILS (every grail at once). Renders nothing
   until at least one member has set a grail; before add-grail.sql,
   is_grail is absent from every row and it renders nothing too. */
function isoWeekStamp(d) {
  // ISO-8601 week stamp (year * 100 + week): consecutive weeks always
  // differ, including across New Year.
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = (date.getUTCDay() + 6) % 7;            // Monday = 0
  date.setUTCDate(date.getUTCDate() - day + 3);      // this week's Thursday
  const year = date.getUTCFullYear();
  const first = new Date(Date.UTC(year, 0, 4));
  const fday = (first.getUTCDay() + 6) % 7;
  first.setUTCDate(first.getUTCDate() - fday + 3);   // the year's first Thursday
  const week = 1 + Math.round((date - first) / (7 * 24 * 3600 * 1000));
  return year * 100 + week;
}
function grailOfWeekPick() {
  const grails = gallery.filter((c) => c.is_grail && categoryOf(c) === "comic");
  if (!grails.length) return null;
  const sorted = [...grails].sort((a, b) =>
    String(a.collector_id).localeCompare(String(b.collector_id))
    || String(a.created_at || "").localeCompare(String(b.created_at || "")));
  return sorted[isoWeekStamp(new Date()) % sorted.length];
}
/* ---------------- the wall — story of the week ----------------
   The Grail of the Week, reframed by the Founder's Universe
   restructure (2026-12-13): ON THE WALL — STORY OF THE WEEK. Same
   weekly pick (grailOfWeekPick — a pure function of the calendar
   week over the members' grails), presented big and proud instead
   of as one card in a grid: the book large, its owner named, and
   its story told ONLY from the book's own public facts — variant,
   signature, remark, grade, cover types, the fields every visitor
   can already see on its card. A member's own words about their
   book are never invented or paraphrased: where the facts run
   out, a Founder-voice caption carries the panel and points at
   the owner ("ask them why") instead. Renders nothing until at
   least one member has set a grail. */
function wallFactsLine(c) {
  const facts = [];
  if (c.variant) facts.push(c.variant);
  if (c.is_signed) facts.push(c.signed_by ? `signed by ${c.signed_by}` : "a signed copy");
  if (c.has_coa) facts.push("with its certificate of authenticity");
  if (c.has_remark) facts.push("remarqued — original art drawn on the cover");
  for (const t of coverTypesOf(c)) facts.push(`a ${t.toLowerCase()} cover`);
  if (c.grade) facts.push(/^\d+\.\d$/.test(c.grade) ? `graded ${c.grade}` : c.grade);
  return facts.length ? `The copy itself: ${facts.join(" • ")}.` : "";
}
function theWallHtml() {
  const pick = grailOfWeekPick();
  if (!pick) return "";
  const owner = profileById(pick.collector_id);
  const facts = wallFactsLine(pick);
  return `<section class="wall">
    <h2 class="heat-title">🏆 ON THE WALL — STORY OF THE WEEK</h2>
    <p class="view-sub">One member, one book, one story, every week — hung where everyone walks past. This week the wall belongs to ${owner ? `<strong>${esc(shownName(owner))}</strong>` : "one of our own"}.</p>
    <div class="wall-flex">
      <button type="button" class="wall-cover" data-action="open-detail" data-id="${pick.id}" aria-label="See ${esc(pick.title)} ${esc(pick.issue)} up close">${coverHtml(pick, true)}</button>
      <div class="wall-text">
        <p class="wall-book">${esc(pick.title)} ${esc(pick.issue)}</p>
        ${owner ? `<p class="wall-owner">From <button type="button" class="owner-link" data-action="goto-profile" data-id="${owner.id}">${esc(shownName(owner))}</button>'s shelf</p>` : ""}
        ${facts ? `<p class="wall-facts">${esc(facts)}</p>` : ""}
        <p class="wall-caption">“Every grail has a story. This one's still being told — ask its owner why this book, of all books.”</p>
        <p class="wall-sign">— The Founder</p>
        <div class="badges wall-badges">${badgesHtml(pick)}</div>
      </div>
    </div>
  </section>`;
}
/* ---------- on this day in comics (queue #2, feature 5) ----------
   Static dataset in web/onthisday.js (window.MCC_ON_THIS_DAY, entries
   keyed "MM-DD"). The strip shows today's entry when one exists,
   otherwise the nearest date's entry (wrapping the year end),
   labelled with its date. Hidden when the dataset is missing/empty. */
const ON_THIS_DAY_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function onThisDayPick(now = new Date()) {
  const data = window.MCC_ON_THIS_DAY;
  if (!data || !data.entries) return null;
  const keys = Object.keys(data.entries);
  if (!keys.length) return null;
  const pad = (n) => String(n).padStart(2, "0");
  const todayKey = `${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (data.entries[todayKey]) return { key: todayKey, entry: data.entries[todayKey], isToday: true };
  const dayOfYear = (m, d) => Math.floor((Date.UTC(2024, m - 1, d) - Date.UTC(2024, 0, 0)) / 86400000);
  const todayDoy = dayOfYear(now.getMonth() + 1, now.getDate());
  let best = null;
  for (const key of keys) {
    const [m, d] = key.split("-").map(Number);
    const diff = Math.abs(dayOfYear(m, d) - todayDoy);
    const wrapped = Math.min(diff, 366 - diff);
    if (!best || wrapped < best.dist) best = { key, entry: data.entries[key], dist: wrapped };
  }
  return best ? { key: best.key, entry: best.entry, isToday: false } : null;
}
function onThisDayWhenLabel(pick) {
  const [m, d] = pick.key.split("-").map(Number);
  return pick.isToday ? "Today" : `${ON_THIS_DAY_MONTHS[m - 1]} ${d}`;
}
function onThisDayHtml() {
  const pick = onThisDayPick();
  if (!pick) return "";
  const when = onThisDayWhenLabel(pick);
  return `<section class="onthisday-strip">
    <h2 class="heat-title">🗓️ ON THIS DAY IN COMICS</h2>
    <div class="onthisday-card">
      <p class="onthisday-when">${esc(when)} • ${pick.entry.year}</p>
      <p class="onthisday-headline">${esc(pick.entry.headline)}</p>
      <p class="onthisday-detail">${esc(pick.entry.detail)}</p>
    </div>
  </section>`;
}
/* ---------- polls (queue #2, feature 6) ----------
   Data: polls / poll_options / poll_votes (add-polls.sql), loaded
   with the public data. The Gallery panel shows the newest ACTIVE
   poll; members vote (and can change their vote — one row per member
   per poll), signed-out visitors see the results with a join note.
   Only the founder creates polls, from the Admin dashboard. Until
   the migration runs, pollsReady is false and all of this hides. */
function activePoll() {
  return allPolls.find((p) => p.is_active) || null;
}
function pollOptionsFor(pollId) {
  return allPollOptions
    .filter((o) => o.poll_id === pollId)
    .sort((a, b) => (a.sort || 0) - (b.sort || 0));
}
function pollVoteCount(pollId, optionId) {
  return allPollVotes.filter((v) => v.poll_id === pollId && (!optionId || v.option_id === optionId)).length;
}
function myPollVote(pollId) {
  return myProfile
    ? allPollVotes.find((v) => v.poll_id === pollId && v.collector_id === myProfile.id) || null
    : null;
}
function pollOptionComic(o) {
  return o.comic_id ? gallery.find((c) => c.id === o.comic_id) || null : null;
}
function pollOptionLabel(o) {
  if (o.label && o.label.trim()) return o.label;
  const c = pollOptionComic(o);
  return c ? `${c.title} ${c.issue}`.trim() : "Choice";
}
function pollPanelHtml() {
  if (!pollsReady) return "";
  const poll = activePoll();
  if (!poll) return "";
  const opts = pollOptionsFor(poll.id);
  if (!opts.length) return "";
  const total = pollVoteCount(poll.id);
  const mine = myPollVote(poll.id);
  const rows = opts.map((o) => {
    const n = pollVoteCount(poll.id, o.id);
    const pct = total ? Math.round((n / total) * 100) : 0;
    const isMine = !!mine && mine.option_id === o.id;
    const comic = pollOptionComic(o);
    const inner = `${comic ? `<span class="poll-thumb">${pickThumbHtml(comic)}</span>` : ""}
      <span class="poll-opt-main">
        <span class="poll-opt-label">${esc(pollOptionLabel(o))}${isMine ? ' <span class="poll-mine">YOUR VOTE ✓</span>' : ""}</span>
        <span class="poll-bar"><span class="poll-bar-fill${isMine ? " mine" : ""}" style="width:${pct}%"></span></span>
        <span class="poll-opt-meta">${n} vote${n === 1 ? "" : "s"} • ${pct}%</span>
      </span>`;
    return myProfile
      ? `<button type="button" class="poll-opt${isMine ? " mine" : ""}" data-action="poll-vote" data-id="${o.id}" aria-pressed="${isMine}">${inner}</button>`
      : `<div class="poll-opt">${inner}</div>`;
  }).join("");
  return `<section class="poll-panel" id="sec-panel">
    <h2 class="heat-title">🎤 PANEL ROOM — COMMUNITY POLL</h2>
    <p class="poll-question">${esc(poll.question)}</p>
    <div class="poll-opts">${rows}</div>
    <p class="view-sub">${total} vote${total === 1 ? "" : "s"} so far${myProfile
      ? (mine ? " — tap another choice to change your vote." : " — tap a choice to vote.")
      : " — join or sign in to vote."}</p>
  </section>`;
}
async function castPollVote(optionId) {
  if (!pollsReady) return;
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  const poll = activePoll();
  if (!poll || busy) return;
  const opt = allPollOptions.find((o) => o.id === optionId && o.poll_id === poll.id);
  if (!opt) return;
  const mine = myPollVote(poll.id);
  if (mine && mine.option_id === optionId) return;
  busy = true;
  try {
    if (mine) {
      const { error } = await sb.from("poll_votes").update({ option_id: optionId })
        .eq("poll_id", poll.id).eq("collector_id", myProfile.id);
      if (error) throw error;
      mine.option_id = optionId;
    } else {
      const { error } = await sb.from("poll_votes").insert({
        poll_id: poll.id, option_id: optionId, collector_id: myProfile.id,
      });
      if (error) throw error;
      allPollVotes.push({
        poll_id: poll.id, option_id: optionId, collector_id: myProfile.id,
        created_at: new Date().toISOString(),
      });
    }
    setNotice("Vote counted — thanks!");
    render();
  } catch (ex) {
    setNotice(ex.message || "That vote didn't stick — try again.");
  } finally {
    busy = false;
  }
}
/* ---------- free reads library ----------
   "📚 FREE SWAG TABLE — FREE READS" (the free reads panel): six
   public-domain Golden Age
   comics that everyone — signed in or not — can read free, right
   now, at the source. Data is the static pool in web/library.js
   (window.MCC_LIBRARY): every item is a verified public-domain
   comic (Digital Comic Museum / Comic Book Plus catalogue
   material) with a cover image and a read page that were both
   checked live before inclusion — see BUILD_NOTES.md, "Free
   Reads library". The site only ever LINKS OUT to the source's
   read page; comic files are never copied, rehosted or embedded.
   The six picks rotate HOURLY and deterministically: the hour
   index (whole hours since the Unix epoch) steps the pool offset
   by six, so every visitor in the same hour sees the same six
   and a fresh six steps in on the hour. No database step, no
   per-visitor randomness. Hidden when the dataset is missing
   or empty. */
function freeReadsItems() {
  const d = window.MCC_LIBRARY;
  if (!d || !Array.isArray(d.items)) return [];
  return d.items.filter((it) => it && it.title && it.readUrl && it.coverUrl);
}
function freeReadsPick(hourIndex = Math.floor(Date.now() / 3600000)) {
  const items = freeReadsItems();
  if (!items.length) return null;
  const offset = (((hourIndex * 6) % items.length) + items.length) % items.length;
  const picks = [];
  for (let i = 0; i < Math.min(6, items.length); i++) picks.push(items[(offset + i) % items.length]);
  return picks;
}
function freeReadsHtml() {
  const picks = freeReadsPick();
  if (!picks) return "";
  const cards = picks.map((it) => {
    const name = `${it.title || ""} ${it.issue || ""}`.trim();
    const meta = [it.year, it.publisher].filter(Boolean).join(" • ");
    return `<article class="reads-card">
      <div class="reads-cover">
        <span class="reads-ph"><span class="reads-ph-title">${esc(it.title || "")}</span><span class="reads-ph-issue">${esc(it.issue || "")}</span></span>
        <img class="reads-img" src="${esc(it.coverUrl)}" alt="${esc(name)} cover" loading="lazy" onerror="this.remove()" />
      </div>
      <h3 class="reads-name">${esc(name)}</h3>
      ${meta ? `<p class="reads-meta">${esc(meta)}</p>` : ""}
      ${it.note ? `<p class="reads-note">${esc(it.note)}</p>` : ""}
      <a class="btn btn-pink btn-sm reads-btn" href="${esc(it.readUrl)}" target="_blank" rel="noopener">READ FREE</a>
      ${it.source ? `<p class="reads-src">Read at ${esc(it.source)}</p>` : ""}
    </article>`;
  }).join("");
  return `<section class="reads-panel" id="sec-swag">
    <h2 class="heat-title">📚 FREE SWAG TABLE — FREE READS</h2>
    <p class="reads-sub">Six public-domain classics to read free right now — a fresh six rotates in every hour, the same six for everyone.</p>
    <div class="reads-grid">${cards}</div>
    <p class="reads-foot">Free and legal — public domain classics, read at the source.</p>
  </section>`;
}

/* ---------------- the landing (Founder's Universe restructure) ----------------
   The landing is a comic shop after dark, run by a man nobody's
   ever seen. Its order, top to bottom: the hero marquee (index.html
   — logo, name, tagline, and The Founder's welcome panel as the
   splash's face), then here in the Gallery view: the SPLASH DOORS
   (one caption, three doors), THE COUNTER (the week's ritual
   content in compact panels), THE WALL (the week's story), A WORD
   FROM THE FOUNDER, and only then the floor itself — floor map,
   badge strip, and every standing section in its old order. The
   Main Stage band that used to announce the grail, the #1 book
   and On This Day above the tabs was absorbed by this structure
   (2026-12-13): nothing was deleted, the entrances moved deeper. */
function stageThumbHtml(imgUrl, title, issue) {
  const name = `${title || ""} ${issue || ""}`.trim();
  return `<span class="stage-thumb"><span class="stage-ph"><span>${esc(title || "")}</span><span class="stage-ph-issue">${esc(issue || "")}</span></span>${imgUrl ? `<img src="${esc(imgUrl)}" alt="${esc(name)} cover" loading="lazy" decoding="async" onerror="this.remove()" />` : ""}</span>`;
}
/* ---------------- the splash doors (Founder's Universe, 2026-12-13) ----------------
   The landing's first move, under the hero (which keeps The
   Founder's portrait panel — his welcome video — as the splash's
   face): ONE narration caption and THREE DOORS, nothing else, so
   a first-timer understands the place in five seconds. The doors
   ride the floor-map navigation (floorNav): WALK THE FLOOR scrolls
   to the Exhibit Hall's fresh books, SHOW YOUR SHELF follows the
   visitor's state exactly like the floor map's MY BADGE card (a
   member lands on their shelf, a profile-less user gets the form,
   a visitor gets the join box), and THIS WEEK scrolls to The
   Counter directly below. */
function splashDoorsHtml() {
  return `<section class="splash" aria-label="Start here">
    <p class="splash-caption">You're not just a reader here — you're part of the culture. Come on in.</p>
    <div class="doors">
      <button type="button" class="door-btn" data-action="floor-nav" data-target="exhibit"><span class="door-ico" aria-hidden="true">🚪</span><span class="door-name">WALK THE FLOOR</span><span class="door-sub">Browse every shelf</span></button>
      <button type="button" class="door-btn" data-action="floor-nav" data-target="badge"><span class="door-ico" aria-hidden="true">🎟️</span><span class="door-name">SHOW YOUR SHELF</span><span class="door-sub">Your badge, your books</span></button>
      <button type="button" class="door-btn" data-action="floor-nav" data-target="counter"><span class="door-ico" aria-hidden="true">🗞️</span><span class="door-name">THIS WEEK</span><span class="door-sub">What's happening at the Hub</span></button>
    </div>
  </section>`;
}

/* ---------------- the counter — this week at the Hub ----------------
   THE COUNTER (Founder's Universe restructure, 2026-12-13): one
   chapter-banded section directly under the splash doors that
   gathers the week's ritual content in compact panels — this
   week's pulls, the cover battle, the hottest books, On This
   Day, what's coming, and the next signings. Every panel is a
   reorganization of EXISTING data and pick logic (heatItems,
   upcItems, onThisDayPick, radarEventRows, the gallery itself) —
   no new data, no second copy of anything; each panel's SEE ALL
   leads to the feature's full home deeper on the floor or in its
   own view. The Main Stage band that used to announce the grail,
   the #1 book and On This Day from above the tabs was absorbed
   here (the grail became THE WALL, below). Sub-panel heads use
   .counter-head on purpose: the noir chapter numbers count
   .heat-title & friends, and The Counter is ONE chapter — its
   panels must not consume numbers of their own. */
function counterHeadHtml(icon, name) {
  return `<h3 class="counter-head"><span aria-hidden="true">${icon}</span> ${esc(name)}</h3>`;
}
function counterHeatHtml() {
  const items = heatItems().slice(0, 3);
  if (!items.length) return "";
  const trendLabel = { up: "▲ TRENDING UP", heating: "🔥 HEATING UP", cooling: "▼ COOLING OFF" };
  const rows = items.map((it) => `<a class="counter-row" href="${esc(it.link || "#")}" target="_blank" rel="noopener" aria-label="Number ${esc(String(it.rank || ""))} on the Exclusives Board: ${esc(it.title)} ${esc(it.issue)}">
      ${stageThumbHtml(it.coverUrl, it.title, it.issue)}
      <span class="counter-row-text"><span class="counter-row-name">#${esc(String(it.rank || ""))} ${esc(it.title)} ${esc(it.issue)}</span><span class="counter-row-sub">${esc(it.priceSignal || it.note || "")} ${trendLabel[it.trend] || trendLabel.heating}</span></span>
    </a>`).join("");
  return `<div class="counter-panel">
    ${counterHeadHtml("🔥", "HOTTEST RIGHT NOW")}
    <div class="counter-rows">${rows}</div>
    <button type="button" class="counter-more" data-action="floor-nav" data-target="heat">THE WHOLE EXCLUSIVES BOARD →</button>
  </div>`;
}
function counterOtdHtml() {
  const pick = onThisDayPick();
  if (!pick) return "";
  return `<div class="counter-panel">
    ${counterHeadHtml("🗓️", "ON THIS DAY IN COMICS")}
    <p class="onthisday-when">${esc(onThisDayWhenLabel(pick))} • ${esc(String(pick.entry.year))}</p>
    <p class="onthisday-headline">${esc(pick.entry.headline)}</p>
    <p class="onthisday-detail">${esc(pick.entry.detail)}</p>
  </div>`;
}
function counterUpcomingHtml() {
  const items = upcItems().slice(0, 3);
  if (!items.length) return "";
  const rows = items.map((it) => `<a class="counter-row" href="${esc(it.link || "#")}" target="_blank" rel="noopener" aria-label="Coming soon: ${esc(it.title)} ${esc(it.issue)}">
      ${stageThumbHtml(it.coverUrl, it.title, it.issue)}
      <span class="counter-row-text"><span class="counter-row-name">${esc(it.title)} ${esc(it.issue)}</span>${it.dateLabel ? `<span class="counter-row-sub">📅 ${esc(it.dateLabel)}</span>` : ""}</span>
    </a>`).join("");
  return `<div class="counter-panel">
    ${counterHeadHtml("🚀", "COMING SOON")}
    <div class="counter-rows">${rows}</div>
    <button type="button" class="counter-more" data-action="floor-nav" data-target="upcoming">ALL COMICS TO WATCH →</button>
  </div>`;
}
function counterSigningsHtml() {
  const now = Date.now();
  const upcoming = signingEvents()
    .filter((ev) => {
      const end = new Date(ev.endDate || ev.startDate).getTime();
      return isNaN(end) || end >= now - 24 * 3600 * 1000;
    })
    .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)))
    .slice(0, 3);
  if (!upcoming.length) return "";
  const rows = upcoming.map((ev) => `<div class="counter-row plain">
      <span class="counter-row-text"><span class="counter-row-name">${esc(ev.name)}</span><span class="counter-row-sub">${esc(radarDateLabel(ev))} • ${esc(ev.city)}, ${esc(ev.state)}</span></span>
    </div>`).join("");
  return `<div class="counter-panel">
    ${counterHeadHtml("✍️", "SIGNINGS — COMING UP")}
    <div class="counter-rows">${rows}</div>
    <button type="button" class="counter-more" data-action="floor-nav" data-target="radar">ALL SIGNING ANNOUNCEMENTS →</button>
  </div>`;
}
/* This week's pulls: the books members have added since the most
   recent Wednesday (New Comic Book Day — the culture's weekly
   heartbeat), read straight off the gallery's created_at stamps.
   A pull is a book a member GOT: wishlist and sold rows don't
   count. Empty weeks get The Founder's invitation instead of a
   bare rail — Wednesday is always coming. */
function lastWednesdayStart(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = (d.getDay() - 3 + 7) % 7; // Wednesday = day 3
  d.setDate(d.getDate() - diff);
  return d;
}
function thisWeeksPulls() {
  const start = lastWednesdayStart().getTime();
  return gallery
    .filter((c) => c.status !== "wishlist" && c.status !== "sold"
      && c.created_at && new Date(c.created_at).getTime() >= start)
    .slice(0, 12);
}
function counterPullsHtml() {
  const pulls = thisWeeksPulls();
  let body;
  if (!pulls.length) {
    body = `<div class="pulls-empty">
      <p class="pulls-empty-line">“Wednesday is coming. What will you bring me?”</p>
      <p class="pulls-empty-sub">No pulls on the counter yet this week — the first member to add a book since Wednesday takes the rail.</p>
    </div>`;
  } else {
    body = `<div class="pulls-rail">${pulls.map((c) => `
      <button type="button" class="pull-card" data-action="open-detail" data-id="${c.id}" aria-label="${esc(c.title)} ${esc(c.issue)}, added by ${esc(shownOwnerName(c))}">
        <span class="pull-cover">${coverHtml(c)}</span>
        <span class="pull-title">${esc(c.title)} ${esc(c.issue)}</span>
        <span class="pull-owner">${esc(shownOwnerName(c))}</span>
      </button>`).join("")}
    </div>`;
  }
  return `<div class="counter-panel pulls-panel">
    ${counterHeadHtml("📥", "THIS WEEK'S PULLS")}
    ${body}
  </div>`;
}
function theCounterHtml() {
  const panels = [
    counterPullsHtml(),
    counterBattleHtml(),
    counterHeatHtml(),
    counterOtdHtml(),
    counterUpcomingHtml(),
    counterSigningsHtml(),
  ].filter(Boolean);
  if (!panels.length) return "";
  return `<section class="counter" id="the-counter" aria-label="The Counter — this week at the Hub">
    <h2 class="heat-title">🗞️ THE COUNTER — THIS WEEK</h2>
    <p class="view-sub">Everything the week is doing, on one counter: the pulls coming in, the battle on the wall, what's hot, what's coming, and who's signing. Start here on a Wednesday.</p>
    <div class="counter-grid">${panels.join("")}</div>
  </section>`;
}

/* ---------------- cover battle ----------------
   COVER BATTLE (Founder's Universe restructure, 2026-12-13): two
   landmark keys from THE KEY VAULT face off in The Counter and
   members pick a side. The pairing is the static file
   web/battles.js (window.MCC_BATTLE) — rotating it is the
   founder's one-minute weekly edit, documented in that file —
   and the votes live in cover_battle_votes (see
   ../supabase/add-cover-battles.sql), one row per member per
   battle, counted live like the polls. The tiles are the vault's
   own styled tiles (keyCoverComic), so a battle can never show a
   wrong cover. Until the SQL runs, battlesReady is false and the
   panel stays hidden — no empty box, no errors. */
function battleData() {
  const d = window.MCC_BATTLE;
  if (!d || !d.current || !d.current.id) return null;
  const a = keyById(d.current.a);
  const b = keyById(d.current.b);
  if (!a || !b) return null;
  return { id: d.current.id, question: d.current.question || "", a, b, champion: d.champion || null };
}
function battleCountFor(battleId, choice) {
  return battleVotes.reduce((n, v) => n + (v.battle_id === battleId && v.choice === choice ? 1 : 0), 0);
}
function myBattleVote(battleId) {
  return myProfile
    ? battleVotes.find((v) => v.battle_id === battleId && v.collector_id === myProfile.id) || null
    : null;
}
function battleSideHtml(battle, key, total) {
  const n = battleCountFor(battle.id, key.id);
  const pct = total ? Math.round((n / total) * 100) : 0;
  const mine = myBattleVote(battle.id);
  const isMine = !!mine && mine.choice === key.id;
  const name = `${key.title} ${key.issue}`;
  let foot;
  if (myProfile) {
    foot = isMine
      ? `<span class="battle-pct">${pct}%</span><span class="battle-bar"><span class="battle-bar-fill mine" style="width:${pct}%"></span></span><span class="battle-voted">YOUR PICK ✓ — ${n} vote${n === 1 ? "" : "s"}</span>`
      : `<span class="battle-pct">${pct}%</span><span class="battle-bar"><span class="battle-bar-fill" style="width:${pct}%"></span></span><button type="button" class="btn btn-pink btn-sm battle-vote-btn" data-action="battle-vote" data-choice="${esc(key.id)}">VOTE — ${esc(name.toUpperCase())}</button>`;
  } else {
    foot = `<span class="battle-pct">${pct}%</span><span class="battle-bar"><span class="battle-bar-fill" style="width:${pct}%"></span></span><span class="battle-voted">${n} vote${n === 1 ? "" : "s"}</span>`;
  }
  return `<div class="battle-side${isMine ? " mine" : ""}">
    <div class="battle-cover">${coverHtml(keyCoverComic(key))}</div>
    <p class="battle-name">${esc(name)}</p>
    <p class="battle-meta">${esc(String(key.year))} • ${esc(KEY_TYPE_LABELS[key.type] || key.type)}</p>
    ${foot}
  </div>`;
}
function counterBattleHtml() {
  if (!battlesReady) return "";
  const battle = battleData();
  if (!battle) return "";
  const total = battleCountFor(battle.id, battle.a.id) + battleCountFor(battle.id, battle.b.id);
  const champ = battle.champion && battle.champion.keyId ? keyById(battle.champion.keyId) : null;
  return `<div class="counter-panel battle-panel">
    ${counterHeadHtml("⚔️", "COVER BATTLE")}
    ${battle.question ? `<p class="battle-question">${esc(battle.question)}</p>` : ""}
    <div class="battle">
      ${battleSideHtml(battle, battle.a, total)}
      <div class="battle-vs" aria-hidden="true">VS</div>
      ${battleSideHtml(battle, battle.b, total)}
    </div>
    <p class="view-sub battle-note">${total} vote${total === 1 ? "" : "s"} so far${myProfile
      ? (myBattleVote(battle.id) ? " — your pick is on the wall. Battles turn over weekly." : " — tap VOTE under your book. One pick per member.")
      : " — join or sign in to pick a side."}</p>
    ${champ ? `<p class="battle-champ">👑 REIGNING CHAMPION: ${esc(champ.title)} ${esc(champ.issue)} — last battle's winner still holds the wall.</p>` : ""}
  </div>`;
}
async function castBattleVote(choice) {
  if (!battlesReady) return;
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  const battle = battleData();
  if (!battle || busy) return;
  if (choice !== battle.a.id && choice !== battle.b.id) return;
  const mine = myBattleVote(battle.id);
  if (mine && mine.choice === choice) return;
  busy = true;
  try {
    if (mine) {
      const { error } = await sb.from("cover_battle_votes").update({ choice })
        .eq("battle_id", battle.id).eq("collector_id", myProfile.id);
      if (error) throw error;
      mine.choice = choice;
    } else {
      const { error } = await sb.from("cover_battle_votes").insert({
        battle_id: battle.id, choice, collector_id: myProfile.id,
      });
      if (error) throw error;
      battleVotes.push({
        battle_id: battle.id, choice, collector_id: myProfile.id,
        created_at: new Date().toISOString(),
      });
    }
    setNotice("Vote counted — the battle turns over weekly.");
    render();
  } catch (ex) {
    setNotice(ex.message || "That vote didn't stick — try again.");
  } finally {
    busy = false;
  }
}

/* ---------------- a word from the founder ----------------
   The host's written line (Founder's Universe restructure,
   2026-12-13): a small panel on the landing under The Counter,
   one line from the static set in web/founder-words.js, rotating
   weekly by the same ISO week stamp that turns the Grail of the
   Week — every visitor in the same week reads the same word. */
function founderWordPick(now = new Date()) {
  const lines = Array.isArray(window.MCC_FOUNDER_WORDS)
    ? window.MCC_FOUNDER_WORDS.filter((l) => typeof l === "string" && l.trim())
    : [];
  if (!lines.length) return "";
  return lines[isoWeekStamp(now) % lines.length];
}
function founderWordHtml() {
  const line = founderWordPick();
  if (!line) return "";
  return `<section class="founder-word" aria-label="A word from The Founder">
    <img class="fw-img" src="${window.MCC_FOUNDER_PORTRAIT || ""}" alt="The Founder" loading="lazy" />
    <div class="fw-text">
      <p class="fw-tag">💬 A WORD FROM THE FOUNDER</p>
      <p class="fw-line">“${esc(line)}”</p>
    </div>
  </section>`;
}

/* ---------------- the floor map + your badge (prototype port) ----------------
   The Lovable landing prototype's two middle sections, rebuilt in
   the site's own code (2026-12-12). THE FLOOR MAP sat at the top
   of the Exhibit Hall floor until the Founder's Universe
   restructure (2026-12-13) moved it below The Counter — the host
   and the week come first now, the map is for exploring after.
   Its cards work as they always did: cards for the floor's own
   sections scroll to them (their sections carry the sec-* ids),
   cards for other views switch views, and MY BADGE follows the
   visitor's state (a member lands on their shelf, a signed-in
   user without a profile gets the profile form, a visitor gets
   the join box — the site's normal paths). YOUR BADGE sits under
   the map: the prototype's all-access badge card (a drawn sample
   barcode — the member's real QR lives on their shelf, in the My
   Collection Barcode panel) beside the pitch. Members see their
   own handle on the badge and the way to their barcode; visitors
   see the grab-your-badge version. */
function floorMapHtml() {
  const cards = [
    ["exhibit", "EXHIBIT HALL", "Browse everyone's newest books."],
    ["alley", "ARTIST ALLEY", "Every collector has a table — visit their shelves."],
    ["radar", "AUTOGRAPH ALLEY", "Which creators are signing near you."],
    ["panel", "PANEL ROOM", "Polls and fandom talk."],
    ["heat", "EXCLUSIVES BOARD", "The hottest comics right now."],
    ["swag", "FREE SWAG TABLE", "Free comics to read."],
    ["shop", "DEALERS ROOM", "Shop shirts and hats."],
    ["badge", "MY BADGE", "Your profile and collection shelf."],
    ["vault", "THE KEY VAULT", "Landmark keys from every wing of the Hub."],
    ["wing-comic", "THE COMICS HALL", "The flagship — issues, variants, slabs."],
    ["wing-manga", "THE MANGA WING", "Manga shelves and landmark volumes."],
    ["wing-cards", "THE CARD VAULT", "Pokémon, sports and movie cards."],
    ["wing-figures", "THE FIGURE FLOOR", "Action figures, statues and shelf heroes."],
    ["wing-games", "THE GAME VAULT", "Cartridges, discs and sealed grails."],
    ["wing-cosplay", "THE COSPLAY CORNER", "Costume builds, from first stitch to finished."],
  ];
  return `<section class="floor-map" id="floor-map" aria-label="Convention floor map">
    <div class="fm-host">
      <img class="fm-host-img" src="${window.MCC_FOUNDER_POINTING || ""}" alt="The Founder" loading="lazy" />
      <div class="fm-host-text">
        <p class="fm-kicker">YOU ARE HERE ★</p>
        <h2 class="fm-title">THE FLOOR MAP</h2>
        <p class="fm-host-line">The Founder presents the floor — pick a hall, take your time.</p>
      </div>
    </div>
    <div class="fm-grid">${cards.map(([target, name, desc], i) => `
      <button type="button" class="fm-card${i % 2 ? " alt" : ""}" data-action="floor-nav" data-target="${target}" aria-label="${esc(name)} — ${esc(desc)}">
        <span class="fm-cable l" aria-hidden="true"></span><span class="fm-cable r" aria-hidden="true"></span>
        <span class="fm-plaque"><span class="fm-name">${esc(name)}</span><span class="fm-desc">${esc(desc)}</span></span>
      </button>`).join("")}
    </div>
  </section>`;
}
function badgeCardHtml(nameLine, subLine) {
  const widths = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 4, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 4, 1, 1];
  const bars = widths.map((w, i) => `<span class="${i % 2 ? "" : "on"}" style="flex-grow:${w}"></span>`).join("");
  return `<div class="badge-card" aria-hidden="true">
    <div class="bc-band">ALL ACCESS</div>
    <p class="bc-name">${esc(nameLine)}</p>
    <p class="bc-sub">${esc(subLine)}</p>
    <div class="badge-bars">${bars}</div>
    <p class="bc-scan">SCAN MY SHELF</p>
  </div>`;
}
function badgeStripHtml() {
  if (myProfile) {
    return `<section class="badge-strip" aria-label="Your badge">
      ${badgeCardHtml(`@${myProfile.handle}`, "Collector · The Collector's Hub")}
      <div class="badge-text">
        <p class="fm-kicker">YOUR BADGE</p>
        <h2 class="badge-title">WEAR YOUR COLLECTION</h2>
        <p>Every member gets their own collection page with a personal barcode — yours is live on your badge. Put it on a shirt, and anyone who scans it lands straight on your collection.</p>
        <div class="row-actions">
          <button type="button" class="btn btn-pink" data-action="goto-shelf">SEE MY BADGE →</button>
          <button type="button" class="btn btn-ghost" data-action="goto-shop">GET IT ON A SHIRT</button>
        </div>
      </div>
    </section>`;
  }
  if (user) {
    return `<section class="badge-strip" aria-label="Your badge">
      ${badgeCardHtml("@YOUR_NAME", "Collector · The Collector's Hub")}
      <div class="badge-text">
        <p class="fm-kicker">YOUR BADGE</p>
        <h2 class="badge-title">YOUR BADGE IS ALMOST READY</h2>
        <p>One more step: create your collector profile and your badge switches on — your own collection page with a personal barcode, ready to put on a shirt.</p>
        <div class="row-actions">
          <button type="button" class="btn btn-pink" data-action="create-profile">CREATE PROFILE</button>
        </div>
      </div>
    </section>`;
  }
  return `<section class="badge-strip" aria-label="Your badge">
    ${badgeCardHtml("@YOUR_NAME", "Collector · Miami, FL")}
    <div class="badge-text">
      <p class="fm-kicker">YOUR BADGE</p>
      <h2 class="badge-title">WEAR YOUR COLLECTION</h2>
      <p>Every member gets their own collection page with a personal barcode. Put it on a shirt and let people scan straight to your collection.</p>
      <div class="row-actions">
        <button type="button" class="btn btn-pink" data-action="open-auth" data-mode="join">GRAB YOUR BADGE — JOIN FREE</button>
        <button type="button" class="btn btn-ghost" data-action="open-auth" data-mode="signin">SIGN IN</button>
      </div>
    </div>
  </section>`;
}
/* Floor-map navigation: view cards switch views, section cards
   scroll (the sticky masthead is cleared by the sections'
   scroll-margin). A section that isn't on the floor right now —
   no active poll, nothing featured — falls back to the nearest
   sensible stop instead of doing nothing. */
function scrollToSel(sel) {
  const t = document.querySelector(sel);
  if (!t) return false;
  t.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}
function floorNav(target) {
  if (target === "manga" || (typeof target === "string" && target.startsWith("wing-"))) {
    // A wing door opens the Exhibit Hall standing in that wing —
    // the wing tab bar scopes the hall, the vault and the shelves.
    // ("manga" is the first wing door's original target, kept as an
    // alias so nothing that ever linked to it breaks.)
    setWingScope(target === "manga" ? "manga" : target.slice(5));
    if (view.kind !== "gallery") setView({ kind: "gallery" });
    else render();
    scrollToSel("#sec-fresh");
    return;
  }
  if (target === "vault") { setView({ kind: "vault" }); return; }
  if (target === "radar") { setView({ kind: "radar" }); return; }
  if (target === "shop") { setView({ kind: "shop" }); return; }
  if (target === "badge") {
    if (myProfile) setView({ kind: "shelf" });
    else if (user) openProfileForm();
    else openAuth("join");
    return;
  }
  const sections = { exhibit: "#sec-fresh", alley: "#sec-featured", panel: "#sec-panel", heat: "#sec-exclusives", swag: "#sec-swag", counter: "#the-counter", upcoming: "#sec-upcoming" };
  if (sections[target] && scrollToSel(sections[target])) return;
  if (target === "alley") {
    const table = profiles.find((p) => p.is_featured) || profiles.find((p) => p.is_founder);
    if (table) { setView({ kind: "profile", collectorId: table.id }); return; }
  }
  scrollToSel("#sec-fresh") || scrollToSel("#floor-map");
}

function viewGalleryHtml() {
  // Standing in any other wing, the Exhibit Hall is that wing's
  // room (wingRoomHtml below); the comics landing below is the
  // flagship hall, everything the site has always had, scoped to
  // comics and unchanged.
  if (wingScope !== "comic") return wingRoomHtml(wingScope);
  const comicItems = gallery.filter((c) => categoryOf(c) === "comic");
  const withCovers = comicItems.filter((c) => c.cover_url).length;
  const filtered = filteredGallery();
  const chips = [
    ["all", `All books (${comicItems.length})`],
    ["covers", `With cover art (${withCovers})`],
    ["signed", "Signed"],
    ["remarqued", "Remarqued"],
    ["graded", "Graded"],
    ...(MARKET_OPEN ? [["for_sale", "For sale"]] : []),
  ];
  const gridHtml = galleryGridHtml(filtered, `<p class="empty">${gallery.length === 0
      ? "No books on the shelves yet — join and be the first to add one."
      : "No books match that search. Try a different title or clear the filters."}</p>`, "book");
  // The hero (logo + name + tagline + The Founder's welcome panel)
  // is no longer rendered here: it lives in index.html above the
  // section tabs, and render() shows it only while the gallery is
  // the current view. The landing's own order (Founder's Universe
  // restructure, 2026-12-13): the splash doors first, then THE
  // COUNTER with the week's ritual content, THE WALL with the
  // week's story, and a word from the host — and only then the
  // floor itself: the floor map and the Your Badge strip (the
  // prototype port) moved BELOW The Counter, and every standing
  // floor section keeps its old order after them. Nothing was
  // removed; the entrances were rearranged so a first-timer meets
  // the host and the week before the whole floor.
  return `
  ${wingTabBarHtml(wingCountsOf(gallery))}
  ${splashDoorsHtml()}
  ${theCounterHtml()}
  ${theWallHtml()}
  ${founderWordHtml()}
  ${floorMapHtml()}
  ${badgeStripHtml()}
  ${featuredStripHtml()}
  ${wallOfGrailsHtml()}
  ${vaultEntryHtml()}
  ${pollPanelHtml()}
  ${heatCarouselHtml()}
  ${upcomingCarouselHtml()}
  ${freeReadsHtml()}
  <section class="floor-books" id="sec-fresh">
    <h2 class="heat-title">🆕 FRESH ON THE FLOOR</h2>
    <p class="view-sub">The Exhibit Hall's newest books — every member's latest additions, newest first. Tap a cover to see it up close; tap a name to visit their table in Artist Alley.</p>
    <div class="toolbar">
      <label class="sr-only" for="gallery-search" style="position:absolute;left:-9999px">Search the gallery</label>
      <input id="gallery-search" class="input grow" type="search" placeholder="Search titles, variants, collectors…" value="${esc(gallerySearch)}" />
      <label class="check"><input type="checkbox" id="gallery-group" ${galleryGroup ? "checked" : ""} /> Group by collector</label>
    </div>
    <div class="filter-row" role="group" aria-label="Filter the gallery">
      ${chips.map(([k, label]) => `<button type="button" class="chip" data-action="gallery-filter" data-filter="${k}" aria-pressed="${galleryFilter === k}">${esc(label)}</button>`).join("")}
    </div>
    ${gridHtml}
  </section>`;
}

/* The Exhibit Hall grid, shared by the comics landing and every
   wing room: the newest items as cards, optionally grouped by
   collector (each collector's table in Artist Alley). */
function galleryGridHtml(filtered, emptyHtml, noun) {
  if (!filtered.length) return emptyHtml;
  if (galleryGroup) {
    const byCollector = new Map();
    for (const c of filtered) {
      if (!byCollector.has(c.collector_id)) byCollector.set(c.collector_id, []);
      byCollector.get(c.collector_id).push(c);
    }
    return [...byCollector.entries()].map(([cid, books]) => {
      const p = profileById(cid);
      const head = p ? `<div class="group-head">${avatarHtml(p)}
          <div><span class="gname">${esc(shownName(p))}</span>
          <div class="gmeta">@${esc(p.handle)} • ${books.length} ${noun}${books.length === 1 ? "" : "s"}</div></div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="goto-profile" data-id="${cid}">VIEW SHELF</button>
        </div>` : "";
      return `${head}<div class="grid">${books.map(galleryCardHtml).join("")}</div>`;
    }).join("");
  }
  return `<div class="grid">${filtered.map(galleryCardHtml).join("")}</div>`;
}
/* A wing room: the Exhibit Hall standing in one of the newer
   wings. Same furniture as the comics landing where it applies —
   the wing tab bar, the floor map, the badge strip, the wing's
   Key Vault entry and the Fresh section — scoped to the wing.
   The comics-only ritual (The Counter, The Wall, Cover Battle,
   Heat, Free Reads) stays in the Comics Hall, where it was built. */
function wingRoomHtml(w) {
  const W = WINGS[w];
  const items = gallery.filter((c) => categoryOf(c) === w);
  const withCovers = items.filter((c) => c.cover_url).length;
  const filtered = filteredGallery();
  const noun = W.itemsNoun.toLowerCase();
  const chips = [
    ["all", `All ${noun} (${items.length})`],
    ["covers", `With cover art (${withCovers})`],
    ...(w !== "cosplay" ? [["signed", "Signed"], ["remarqued", "Remarqued"]] : []),
    ...(w !== "cosplay" && w !== "figures" ? [["graded", "Graded"]] : []),
    ...(MARKET_OPEN ? [["for_sale", "For sale"]] : []),
  ];
  const heads = {
    manga: ["\u{1F338} FRESH IN THE MANGA WING", "The Manga Wing's newest volumes — every member's latest additions, newest first. Tap a cover to see it up close; tap a name to visit their table in Artist Alley."],
    cards: ["\u{1F0CF} FRESH IN THE CARD VAULT", "The Card Vault's newest cards — every member's latest additions, newest first. Tap a card to see it up close; tap a name to visit their table in Artist Alley."],
    figures: ["\u{1F9B8} FRESH ON THE FIGURE FLOOR", "The Figure Floor's newest figures — every member's latest additions, newest first. Tap a figure to see it up close; tap a name to visit their table in Artist Alley."],
    games: ["\u{1F3AE} FRESH IN THE GAME VAULT", "The Game Vault's newest games — every member's latest additions, newest first. Tap a game to see it up close; tap a name to visit their table in Artist Alley."],
    cosplay: ["\u{1F3AD} FRESH IN THE COSPLAY CORNER", "The Cosplay Corner's newest builds — progress shots and finished costumes, shared for the love of the build. Cosplay is a showcase: no prices, no values, ever."],
  };
  const empties = {
    manga: "No manga on the shelves yet — shelve the first volume from your badge.",
    cards: "No cards in the vault yet — shelve the first card from your badge.",
    figures: "No figures on the floor yet — shelve the first figure from your badge.",
    games: "No games in the vault yet — shelve the first game from your badge.",
    cosplay: "No costumes in the corner yet — start the first build from your badge.",
  };
  const gridHtml = galleryGridHtml(filtered, `<p class="empty">${items.length === 0
    ? empties[w]
    : `No ${noun} match that search. Try a different name or clear the filters.`}</p>`, W.itemNoun);
  return `
  ${wingTabBarHtml(wingCountsOf(gallery))}
  <section class="wing-room-head">
    <p class="fm-kicker">YOU ARE HERE \u2605</p>
    <h2 class="fm-title">${W.emoji} ${W.hall}</h2>
    <p class="fm-host-line">${items.length} ${noun} shelved by the community so far — every member's table, one wing at a time.</p>
  </section>
  ${floorMapHtml()}
  ${badgeStripHtml()}
  ${w === "cosplay" ? cosplayCornerNoteHtml() : wingVaultEntryHtml(w)}
  <section class="floor-books" id="sec-fresh">
    <h2 class="heat-title">${heads[w][0]}</h2>
    <p class="view-sub">${heads[w][1]}</p>
    <div class="toolbar">
      <label class="sr-only" for="gallery-search" style="position:absolute;left:-9999px">Search the gallery</label>
      <input id="gallery-search" class="input grow" type="search" placeholder="Search titles, variants, collectors…" value="${esc(gallerySearch)}" />
      <label class="check"><input type="checkbox" id="gallery-group" ${galleryGroup ? "checked" : ""} /> Group by collector</label>
    </div>
    <div class="filter-row" role="group" aria-label="Filter the gallery">
      ${chips.map(([k, label]) => `<button type="button" class="chip" data-action="gallery-filter" data-filter="${k}" aria-pressed="${galleryFilter === k}">${esc(label)}</button>`).join("")}
    </div>
    ${gridHtml}
  </section>`;
}
/* The Cosplay Corner's standing note, where the other wings put
   their Key Vault entry: the corner is a showcase, not a shop,
   and it keeps no key list — a costume is a build to show. */
function cosplayCornerNoteHtml() {
  return `<section class="heat vault-entry">
    <div class="vault-entry-flex">
      <div class="grow">
        <h2 class="heat-title">\u{1F3AD} A SHOWCASE, NOT A SHOP</h2>
        <p class="view-sub">The Cosplay Corner is for the love of the build — planning shots, work in progress, and the finished costume in all its glory. Costumes here never carry a price or a value; they're priceless by design.</p>
        <div class="row-actions"><button type="button" class="btn btn-pink" data-action="add-book">START A BUILD →</button></div>
      </div>
    </div>
  </section>`;
}
/* A wing's Key Vault entry sign, the same shape as the comics
   landing's, scoped to the wing's own keys. */
function wingVaultEntryHtml(w) {
  const W = WINGS[w];
  const keys = keyItems().filter((k) => keyCategoryOf(k) === w);
  if (!keys.length) return "";
  const mine = myProfile ? keys.filter((k) => myOwnedCopyOf(k)).length : 0;
  return `<section class="heat vault-entry">
    <div class="vault-entry-flex">
      <div class="grow">
        <h2 class="heat-title">\u{1F5DD}\uFE0F ${esc(W.vaultTitle)}</h2>
        <p class="view-sub">${keys.length} landmark ${W.itemsNoun.toLowerCase()} — the crown jewels of ${W.hallName} — catalogued in the vault.${myProfile
          ? ` Items that match a key wear a \u{1F5DD}\uFE0F KEY badge, and ${mine} of this wing's keys ${mine === 1 ? "is" : "are"} already on your shelf.`
          : " Join the Hub to see which keys are already on your shelf — and hunt the rest."}</p>
        <div class="row-actions"><button type="button" class="btn btn-pink" data-action="goto-vault">ENTER THE VAULT →</button></div>
      </div>
      <img class="vault-host-img" src="${window.MCC_FOUNDER_PORTRAIT || ""}" alt="The Founder" loading="lazy" />
    </div>
  </section>`;
}

/* ---------------- market ---------------- */
function orderCardHtml(o, mine) {
  const buying = o.buyer_id === myProfile?.id;
  const other = profileById(buying ? o.seller_id : o.buyer_id);
  const title = o.comic ? `${o.comic.title} ${o.comic.issue}` : "A book from the shelf";
  const paidByCard = !!o.stripe_checkout_session_id;
  let action = "";
  if (!buying && o.status === "placed") {
    action = `<button type="button" class="btn btn-pink btn-sm" data-action="complete-order" data-id="${o.id}">MARK COMPLETE — PAID &amp; HANDED OFF</button>`;
  } else if (!buying && o.status === "paid") {
    action = `<button type="button" class="btn btn-pink btn-sm" data-action="ship-order" data-id="${o.id}">MARK SHIPPED / HANDED OFF</button>`;
  } else if (buying && o.status === "shipped") {
    action = `<button type="button" class="btn btn-pink btn-sm" data-action="receive-order" data-id="${o.id}">MARK RECEIVED</button>`;
  } else if (!buying && o.status === "received") {
    action = `<button type="button" class="btn btn-pink btn-sm" data-action="complete-order" data-id="${o.id}">MARK COMPLETE</button>`;
  } else if (buying && o.status === "paid") {
    action = `<span class="o-meta">Paid — waiting for ${esc(other ? shownName(other) : "the seller")} to ship or hand off.</span>`;
  } else if (buying && o.status === "placed") {
    action = `<span class="o-meta">Order placed — arrange payment with ${esc(other ? shownName(other) : "the seller")}.</span>`;
  }
  return `<div class="order-card">
    <div class="o-main">
      <p class="o-title">${esc(title)}</p>
      <p class="o-meta">${buying ? "Seller" : "Buyer"}: ${esc(other ? shownName(other) : "—")} • ${esc(money(o.price_cents))} • Ordered ${esc(orderDateLabel(o.created_at))}
      ${paidByCard ? ` • Paid by card` : ""}
      ${!buying && o.platform_fee_cents > 0 ? ` • Site fee (5%): ${esc(money(o.platform_fee_cents))}` : ""}
      ${o.status === "completed" && o.completed_at ? ` • Completed ${esc(orderDateLabel(o.completed_at))}` : ""}</p>
    </div>
    <span class="order-status ${o.status}">${o.status.toUpperCase()}</span>
    ${action}
  </div>`;
}
function listingPhotoStripHtml(l) {
  const extras = extraPhotosOf(l);
  if (!extras.length) return "";
  return `<div class="listing-photos" aria-label="${extras.length} extra photo${extras.length === 1 ? "" : "s"} of this book">
    <span class="lp-label">${bookPhotos(l).length} PHOTOS — TAP TO VIEW</span>
    <div class="lp-row">${extras.map((u) => `<button type="button" class="lp-thumb" data-action="open-detail" data-id="${l.comic_id}" aria-label="View all photos of ${esc(l.title)} ${esc(l.issue)}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" /></button>`).join("")}</div>
  </div>`;
}
function viewMarketHtml() {
  if (!MARKET_OPEN) return marketClosedHtml("THE MARKET");
  const cards = listings.map((l) => {
    const mine = myProfile && l.seller_id === myProfile.id;
    const pays = paymentLabel(l);
    return `<article class="card">
      ${coverHtml({ ...l, id: l.comic_id, status: "for_sale" })}
      ${listingPhotoStripHtml(l)}
      <div class="card-body">
        <p class="title">${esc(l.title)} ${esc(l.issue)}</p>
        <button type="button" class="owner-link" data-action="goto-profile" data-id="${l.seller_id}">${esc(shownSellerName(l))}</button>
        <p class="forsale">${esc(money(l.asking_price_cents))}</p>
        ${pays ? `<p class="pay-line">Accepts: ${esc(pays)}</p>` : ""}
        ${likeButtonHtml({ ...l, id: l.comic_id })}
        ${mine
          ? `<p class="sold-tag">YOUR LISTING</p>`
          : `<div class="trade-row">
              <button type="button" class="btn btn-pink btn-sm" data-action="buy" data-id="${l.comic_id}">BUY IT</button>
              ${l.open_to_trades ? `<button type="button" class="btn btn-blue btn-sm" data-action="propose-trade" data-id="${l.comic_id}">PROPOSE A TRADE</button>` : ""}
            </div>`}
      </div>
    </article>`;
  }).join("");
  let ordersHtml = "";
  if (myProfile) {
    const buying = myOrders.filter((o) => o.buyer_id === myProfile.id);
    const selling = myOrders.filter((o) => o.seller_id === myProfile.id);
    ordersHtml = `
      <h3 class="sub-title">YOUR ORDERS — BUYING</h3>
      ${buying.length ? `<div class="order-list">${buying.map((o) => orderCardHtml(o, true)).join("")}</div>` : `<p class="empty" style="padding:1.5rem 0">You haven't bought anything yet.</p>`}
      <h3 class="sub-title">YOUR ORDERS — SELLING</h3>
      ${selling.length ? `<div class="order-list">${selling.map((o) => orderCardHtml(o, false)).join("")}</div>` : `<p class="empty" style="padding:1.5rem 0">No one has ordered your books yet.</p>`}`;
  } else {
    ordersHtml = `<p class="empty">Join and sign in to buy, sell, and track your orders here.</p>`;
  }
  return `<section class="block">
    <h2 class="view-title neon-text">THE MARKET</h2>
    <p class="view-sub"><strong>BUY · SELL · TRADE.</strong> Books members have listed for sale, at the seller's asking price — list your own from Add a Book or Edit a Book, with the payment methods you accept. Books marked OPEN TO TRADES can also be had for a bundle of your books plus cash: propose the deal in the Trade tab. When a seller has set up payouts, BUY IT takes you to Stripe's secure card checkout and the book is marked sold the moment the payment lands; otherwise you and the seller arrange payment and handoff between yourselves.</p>
    ${listings.length ? `<div class="grid">${cards}</div>` : `<p class="empty">Nothing listed right now. Put one of your own books up from your shelf — tick "List this book in the Market" in Add a Book or Edit a Book and name your price.</p>`}
    ${ordersHtml}
  </section>`;
}

/* ---------------- trade ----------------
   Buy · Sell · Trade, the trade third: a member picks another member's
   listed, trade-open book, bundles any number of their own books plus
   optional cash ("upping the deal"), and sends the offer. The other
   member accepts, declines, or counters — a counter is a fresh offer
   back with the sides swapped, pre-filled from the original, so both
   sides can bundle books. Deals are arranged here only: no payment is
   taken or recorded, members settle between themselves. */
function tradeTargets() {
  return listings.filter((l) => l.open_to_trades && (!myProfile || l.seller_id !== myProfile.id));
}
function comicRowById(id) {
  return gallery.find((c) => c.id === id)
    || myComics.find((c) => c.id === id)
    || (() => {
      for (const o of myOffers) {
        if (o.target?.id === id) return o.target;
        for (const i of [...o.offered, ...o.requested]) if (i.comic?.id === id) return i.comic;
      }
      return null;
    })();
}
function tradeOwnerId() {
  const t = comicRowById(tradeTargetId);
  return t ? t.collector_id : null;
}
function pickThumbHtml(c) {
  if (c?.cover_url) return `<img src="${esc(c.cover_url)}" alt="" loading="lazy" decoding="async" />`;
  return `<span class="pick-tile" style="background:${esc(c?.cover_color || "#FF2E88")}">${esc(initialsOf(c?.title || "?"))}</span>`;
}
function pickRowHtml(c, kind, tag = "") {
  const picked = kind === "give" ? tradeGive.has(c.id) : tradeWant.has(c.id);
  return `<label class="pick-row">
    <input type="checkbox" data-pick-${kind}="${c.id}" ${picked ? "checked" : ""} />
    ${pickThumbHtml(c)}
    <span class="pick-name">${esc(c.title)} ${esc(c.issue)}${c.grade ? ` — ${esc(c.grade)}` : ""}${c.status === "for_sale" && c.asking_price_cents != null ? ` — listed ${esc(money(c.asking_price_cents))}` : ""}</span>
    ${tag ? `<span class="pick-tag">${esc(tag)}</span>` : ""}
  </label>`;
}
function tradeBuilderHtml() {
  const targets = tradeTargets();
  let h = "";
  if (counterOfId) {
    const orig = myOffers.find((o) => o.id === counterOfId);
    const from = orig ? profileById(orig.from_collector_id) : null;
    h += `<div class="values-panel" style="margin-top:1rem">
      <p class="vp-tag">YOUR COUNTER-OFFER</p>
      <p class="vp-note" style="margin-top:.4rem">You're answering ${esc(from ? shownName(from) : "their")} offer. Your side starts with the books they asked for, their side with the books they offered — add or remove books, add cash, then send it back.</p>
      <button type="button" class="btn btn-ghost btn-sm" data-action="cancel-counter">CANCEL COUNTER</button>
    </div>`;
  } else {
    h += `<h3 class="sub-title">BUILD A DEAL</h3>
    <p class="view-sub" style="margin-top:.35rem">Pick the book you want — these are the listings whose owners are open to trades:</p>`;
    if (!targets.length) {
      h += `<p class="empty" style="padding:1.5rem 0">No books are open to trades right now. When a member ticks "Open to trades" on one of their listings, it shows up here.</p>`;
    } else {
      h += `<div class="target-grid">${targets.map((l) => `
        <button type="button" class="target-card" data-action="trade-target" data-id="${l.comic_id}" aria-pressed="${tradeTargetId === l.comic_id}" aria-label="Build a deal for ${esc(l.title)} ${esc(l.issue)} from ${esc(shownSellerName(l))}">
          ${coverHtml({ ...l, id: l.comic_id, status: "for_sale" })}
          <span class="tc-body">
            <span class="tc-title">${esc(l.title)} ${esc(l.issue)}</span>
            <span class="tc-meta" style="display:block">${esc(shownSellerName(l))}</span>
            <span class="tc-price" style="display:block">${esc(money(l.asking_price_cents))}</span>
          </span>
        </button>`).join("")}</div>`;
    }
  }
  const ownerId = tradeOwnerId();
  if (!tradeTargetId || !ownerId) return h;
  const owner = profileById(ownerId);
  const target = comicRowById(tradeTargetId);
  const theirBooks = gallery.filter((c) => c.collector_id === ownerId && c.status !== "sold");
  const myBooks = myComics.filter((c) => c.status !== "sold");
  h += `<div class="sell-trade" style="margin-top:1.25rem">
    <span class="label">Your deal for ${esc(target ? `${target.title} ${target.issue}` : "that book")} — with ${esc(owner ? shownName(owner) : "the owner")}</span>
    <p class="label" style="margin-top:.9rem">Their books — tick everything you want</p>
    <div class="pick-list">
      ${theirBooks.map((c) => pickRowHtml(c, "want", c.id === tradeTargetId ? "THE ONE YOU PICKED" : "")).join("") || `<p class="os-none">None of their books are available.</p>`}
    </div>
    <p class="label" style="margin-top:1rem">Your books — tick what you'll give</p>
    <div class="pick-list">
      ${myBooks.map((c) => pickRowHtml(c, "give")).join("") || `<p class="os-none">Your shelf is empty — add a book first, or offer cash below.</p>`}
    </div>
    <div class="field" style="margin-top:1rem"><label class="label" for="trade-cash">Cash you add to up the deal ($)</label>
      <input class="input" id="trade-cash" inputmode="decimal" value="${esc(tradeCash)}" placeholder="0" /></div>
    <div class="field"><label class="label" for="trade-message">Message</label>
      <textarea class="input" id="trade-message" rows="2" maxlength="500" placeholder="Say what you're thinking — condition, meetup, sweeteners…">${esc(tradeMessage)}</textarea></div>
    <p class="form-error" id="trade-error"></p>
    <div class="row-actions">
      <button type="button" class="btn btn-pink" data-action="send-offer">${counterOfId ? "SEND COUNTER-OFFER" : "SEND OFFER"}</button>
    </div>
    <p class="form-note" style="margin-top:.6rem">Sending proposes the deal — nothing is sold yet. If they accept, any cash you added can be paid by card from this tab.</p>
  </div>`;
  return h;
}
function offerSideHtml(tag, items, cashCents) {
  const books = (items || []).filter((i) => i.comic);
  return `<div class="offer-side">
    <p class="os-tag">${esc(tag)}</p>
    ${books.length
      ? books.map((i) => `<p class="os-book">${esc(i.comic.title)} ${esc(i.comic.issue)}${i.comic.grade ? ` — ${esc(i.comic.grade)}` : ""}</p>`).join("")
      : `<p class="os-none">No books</p>`}
    ${cashCents > 0 ? `<p class="os-cash">+ ${esc(money(cashCents))} cash</p>` : ""}
  </div>`;
}
function offerCardHtml(o) {
  const sentByMe = o.from_collector_id === myProfile?.id;
  const other = profileById(sentByMe ? o.to_collector_id : o.from_collector_id);
  const targetTitle = o.target ? `${o.target.title} ${o.target.issue}` : "a book";
  const counteredBy = myOffers.find((x) => x.parent_offer_id === o.id);
  let settle = "";
  if (o.status === "accepted") {
    const owner = o.target ? profileById(o.target.collector_id) : null;
    const label = o.target ? paymentLabel(o.target) : "";
    settle = `<p class="of-meta" style="margin-top:.6rem">Deal on! Settle the books between yourselves${owner ? ` — ${esc(shownName(owner))} accepts: ${label ? esc(label) : "arrange it with them"}` : ""}.</p>`;
    if (o.cash_cents > 0) {
      const cashState = o.cash_status || "pending";
      const otherPayouts = other?.payouts_enabled === true;
      if (cashState === "paid") {
        settle += `<p class="of-meta" style="margin-top:.35rem">Cash top-up of ${esc(money(o.cash_cents))}: <strong>paid by card ✓</strong></p>`;
      } else if (sentByMe) {
        settle += `<p class="of-meta" style="margin-top:.35rem">Cash top-up you owe: <strong>${esc(money(o.cash_cents))}</strong>${paymentsOn && !otherPayouts ? ` — ${esc(other ? shownName(other) : "the other member")} hasn't set up card payouts yet, so settle this cash with them directly.` : ""}</p>`;
        if (paymentsOn && otherPayouts) {
          settle += `<div class="row-actions"><button type="button" class="btn btn-pink btn-sm" data-action="pay-trade-cash" data-id="${o.id}">PAY ${esc(money(o.cash_cents))} BY CARD</button></div>`;
        }
      } else {
        settle += `<p class="of-meta" style="margin-top:.35rem">Cash top-up owed to you: <strong>${esc(money(o.cash_cents))}</strong> — ${paymentsOn && myProfile?.stripe_payouts_enabled ? `${esc(other ? shownName(other) : "They")} can pay it by card right here.` : `settle it between yourselves.`}</p>`;
      }
    }
  }
  return `<div class="offer-card">
    <div class="of-head">
      <div style="flex:1;min-width:12rem">
        <p class="of-title" style="font-weight:800;margin:0">${sentByMe ? `Your offer for ${esc(targetTitle)}` : `${esc(other ? shownName(other) : "A member")} wants ${esc(targetTitle)}`}</p>
        <p class="of-meta">${sentByMe ? `To ${esc(other ? shownName(other) : "—")}` : `From ${esc(other ? shownName(other) : "—")}`} • ${esc(orderDateLabel(o.created_at))}${o.parent_offer_id ? " • Counter-offer" : ""}</p>
        ${o.message ? `<p class="of-meta" style="color:#e3d5ff">“${esc(o.message)}”</p>` : ""}
      </div>
      <span class="order-status ${o.status}">${o.status.toUpperCase()}</span>
    </div>
    <div class="offer-sides">
      ${offerSideHtml(sentByMe ? "YOU GIVE" : "THEY GIVE", o.offered, o.cash_cents)}
      ${offerSideHtml(sentByMe ? "YOU GET" : "YOU GIVE", o.requested, 0)}
    </div>
    ${settle}
    ${counteredBy && o.status === "countered" ? `<p class="of-meta" style="margin-top:.6rem">They answered with a counter-offer — it's in your offers below.</p>` : ""}
    ${o.status === "pending" ? `<div class="row-actions">
      ${sentByMe
        ? `<button type="button" class="btn btn-ghost btn-sm" data-action="offer-withdraw" data-id="${o.id}">WITHDRAW</button>`
        : `<button type="button" class="btn btn-pink btn-sm" data-action="offer-accept" data-id="${o.id}">ACCEPT</button>
           <button type="button" class="btn btn-blue btn-sm" data-action="offer-counter" data-id="${o.id}">COUNTER</button>
           <button type="button" class="btn btn-ghost btn-sm" data-action="offer-decline" data-id="${o.id}">DECLINE</button>`}
    </div>` : ""}
  </div>`;
}
/* ---------------- shop (the founder's own merch store) ----------------
   Joshua's Shopify store, surfaced on the site as its own tab. This is
   NOT the member Market: no member listings, no on-site checkout, and
   MCC_MARKET_OPEN does not gate it — the closed switch covers
   member-to-member buying and selling, not the owner's own merch.
   Products are read live from the store's public products.json feed
   every time the tab is first opened (the feed sends CORS *, needs no
   key, and lists only products published to the online store), so
   prices are never stored or hard-coded here — a price change in
   Shopify simply shows up on the next visit. Every card links out to
   the product's own Shopify page, where the buying happens. */
const SHOP_BASE = "https://qzeara-cv.myshopify.com";
let shopState = { status: "idle", products: [] }; // idle | loading | ready | error
let myShirtRequests = [];        // my barcode-shirt requests (add-shirt-requests.sql)
let allShirtRequests = [];       // founder only: every member's requests, for the ADMIN page
let shirtRequestsReady = true;   // false until the shirt_requests table exists
let shirtRequestMsg = "";        // confirmation line shown in the shop panel after a submit
let contactMessages = [];        // founder only: Contact page messages (add-contact-messages.sql)
let contactReady = true;         // false until the contact_messages table exists
let contactMsg = "";             // confirmation line shown on the Contact view after a send
let recoveryPending = false;     // a password-reset landing is waiting to show the set-password form
function shopPriceLabel(p) {
  const prices = (p.variants || []).filter((v) => v.available)
    .map((v) => Number(v.price)).filter((n) => Number.isFinite(n));
  if (!prices.length) return "";
  const fmt = (n) => `$${n.toFixed(2)}`;
  const min = Math.min(...prices), max = Math.max(...prices);
  return min === max ? fmt(min) : `From ${fmt(min)}`;
}
function shopCardHtml(p) {
  const img = (p.images || [])[0];
  return `<a class="card shop-card" href="${SHOP_BASE}/products/${esc(p.handle)}" target="_blank" rel="noopener" aria-label="Buy ${esc(p.title)} in the Magic City Fandom shop">
    <span class="shop-img">${img ? `<img src="${esc(img.src)}" alt="" loading="lazy" decoding="async" />` : ""}</span>
    <span class="card-body">
      <span class="title">${esc(p.title)}</span>
      <span class="shop-price">${esc(shopPriceLabel(p))}</span>
      <span class="shop-cta">VIEW IN THE SHOP →</span>
    </span>
  </a>`;
}
function viewShopHtml() {
  let body;
  if (shopState.status === "ready") {
    body = shopState.products.length
      ? `<div class="grid">${shopState.products.map(shopCardHtml).join("")}</div>`
      : `<p class="empty">The dealers' tables are empty right now — check back soon.</p>`;
  } else if (shopState.status === "error") {
    body = `<div class="center-note">
      <p class="big">THE DEALERS ROOM DIDN'T LOAD</p>
      <p>The store feed didn't answer — your connection or the shop itself may be having a moment.</p>
      <button type="button" class="btn btn-pink" data-action="shop-retry">TRY AGAIN</button>
    </div>`;
  } else {
    body = `<p class="empty">Loading the Dealers Room…</p>`;
  }
  return `<section class="block">
    <h2 class="view-title neon-text">THE DEALERS ROOM</h2>
    <p class="view-sub">Official Magic City Fandom merch — tees and caps at The Founder's own tables. Prices are pulled live from the shop; tap a product to open its page there and check out.</p>
    ${body}
    ${shirtRequestPanelHtml()}
  </section>`;
}
async function loadShopProducts() {
  if (shopState.status === "loading") return;
  shopState = { status: "loading", products: [] };
  try {
    const res = await fetch(`${SHOP_BASE}/products.json?limit=250`);
    if (!res.ok) throw new Error(`Shop feed ${res.status}`);
    const data = await res.json();
    const products = (data.products || []).filter((p) => (p.variants || []).some((v) => v.available));
    shopState = { status: "ready", products };
  } catch {
    shopState = { status: "error", products: [] };
  }
  if (view.kind === "shop") render();
}
function wireShop() {
  if (view.kind === "shop" && shopState.status === "idle") loadShopProducts();
}

/* ---------- barcode shirt requests (Shop panel) ----------
   A signed-in member picks a design from the live tee lineup and
   files a shirt_requests row; the founder builds that one shirt by
   hand with the member's personal collection barcode on the back
   and sends them a private shop link (that's the "sent to you" the
   confirmation promises — there is no on-site checkout for these,
   and MCC_MARKET_OPEN does not gate it: like the Shop itself, this
   is the founder's own merch, not member-to-member selling).
   Signed-out visitors just get the join/sign-in line. Until
   add-shirt-requests.sql runs, members see the switching-on note. */
function shopTeeDesigns() {
  if (shopState.status !== "ready") return [];
  return shopState.products.filter((p) => !/cap|hat/i.test(p.title || ""));
}
function shirtRequestPanelHtml() {
  let inner;
  if (!user) {
    inner = `<p class="vp-note" style="margin-top:.4rem">Join The Collector's Hub or sign in, shelve your comics, and you can order a shirt with your own collection barcode on the back — anyone who scans it lands on your collection.</p>
      <div class="row-actions">
        <button type="button" class="btn btn-pink" data-action="open-auth" data-mode="join">JOIN THE COMMUNITY</button>
        <button type="button" class="btn btn-blue" data-action="open-auth" data-mode="signin">SIGN IN</button>
      </div>`;
  } else if (!myProfile) {
    inner = `<p class="vp-note" style="margin-top:.4rem">One more step: create your collector profile first — your barcode is made from your collection's own link.</p>
      <div class="row-actions"><button type="button" class="btn btn-pink" data-action="create-profile">CREATE MY PROFILE</button></div>`;
  } else if (!shirtRequestsReady) {
    inner = `<p class="vp-note" style="margin-top:.4rem">Barcode shirt requests are being switched on — check back soon. Your barcode is already on your shelf, ready to scan.</p>`;
  } else {
    const tees = shopTeeDesigns();
    const picker = shopState.status === "ready"
      ? (tees.length
          ? `<div class="field"><label class="label" for="shirt-design">Pick your shirt design</label>
               <select id="shirt-design" class="input">${tees.map((p) => `<option value="${esc(p.title)}">${esc(p.title)}</option>`).join("")}</select></div>
             <div class="row-actions"><button type="button" class="btn btn-pink" data-action="shirt-request-submit">REQUEST MY BARCODE SHIRT</button></div>`
          : `<p class="vp-note" style="margin-top:.4rem">No tees on the tables right now — check back soon.</p>`)
      : shopState.status === "error"
        ? `<p class="vp-note" style="margin-top:.4rem">The shop feed didn't load, so the design list can't show — tap TRY AGAIN above.</p>`
        : `<p class="vp-note" style="margin-top:.4rem">Loading the shirt lineup…</p>`;
    const mine = myShirtRequests.length
      ? `<p class="label" style="margin-top:1rem">Your requests</p>
         ${myShirtRequests.map((r) => `<p class="vp-note" style="margin-top:.3rem">🧾 <strong>${esc(r.design)}</strong> — requested ${esc(orderDateLabel(r.created_at))}. Your private shop link will be sent to you.</p>`).join("")}`
      : "";
    inner = `<p class="vp-note" style="margin-top:.4rem">Pick a design and we'll print <strong>your</strong> collection barcode on the back of that shirt — the same barcode that's on your shelf. Each one is made to order, just for you; you pick your size on your private shop page.</p>
      ${shirtRequestMsg ? `<p class="vp-note" style="margin-top:.5rem"><strong>${esc(shirtRequestMsg)}</strong></p>` : ""}
      <div style="margin-top:.7rem">${picker}</div>
      ${mine}`;
  }
  return `<div class="values-panel" style="margin-top:1.25rem">
    <p class="vp-tag">GET A SHIRT WITH YOUR BARCODE</p>
    ${inner}
  </div>`;
}
async function submitShirtRequest() {
  if (!myProfile || busy) return;
  const sel = $("#shirt-design");
  const design = sel ? sel.value : "";
  if (!design) { setNotice("Pick a shirt design first."); return; }
  busy = true;
  try {
    const { error } = await sb.from("shirt_requests").insert({
      collector_id: myProfile.id,
      handle: myProfile.handle,
      design,
    });
    if (error) throw error;
    myShirtRequests.unshift({
      id: `local-${Date.now()}`,
      collector_id: myProfile.id,
      handle: myProfile.handle,
      design,
      created_at: new Date().toISOString(),
    });
    shirtRequestMsg = "Request in — your private shop link will be sent to you.";
    setNotice(shirtRequestMsg);
  } catch (e) {
    if (/shirt_requests|PGRST205|404|does not exist/i.test(e?.message || "")) shirtRequestsReady = false;
    setNotice("That request didn't go through — try again in a moment.");
  }
  busy = false;
  render();
}

function viewTradeHtml() {
  if (!MARKET_OPEN) return marketClosedHtml("TRADE");
  if (!user) {
    return `<section class="block"><div class="center-note">
      <p class="big">SIGN IN TO TRADE</p>
      <p>Trading is members-only — your books for theirs, with cash to up a deal.</p>
      <button type="button" class="btn btn-pink" data-action="open-auth" data-mode="signin">SIGN IN</button>
      <button type="button" class="btn btn-blue" data-action="open-auth" data-mode="join">JOIN THE COMMUNITY</button>
    </div></section>`;
  }
  if (!myProfile) {
    return `<section class="block"><div class="center-note">
      <p class="big">ONE MORE STEP — YOUR COLLECTOR PROFILE</p>
      <p>You're signed in. Create your collector profile and your shelf becomes your trade stock.</p>
      <button type="button" class="btn btn-pink" data-action="create-profile">CREATE MY PROFILE</button>
    </div></section>`;
  }
  const received = myOffers.filter((o) => o.to_collector_id === myProfile.id);
  const sent = myOffers.filter((o) => o.from_collector_id === myProfile.id);
  return `<section class="block">
    <h2 class="view-title neon-text">TRADE</h2>
    <p class="view-sub"><strong>BUY · SELL · TRADE.</strong> Bundle your books, add cash to up a deal, and trade with other collectors. Both sides can stack books — and a counter-offer lets the other member stack theirs. The books change hands between yourselves; when a deal with cash on it is accepted, that cash can be paid by card right here once the member receiving it has payouts set up.</p>
    ${offersReady ? tradeBuilderHtml() : `<p class="empty">Trading is being switched on — check back shortly.</p>`}
    <h3 class="sub-title">OFFERS FOR YOU</h3>
    ${received.length ? received.map(offerCardHtml).join("") : `<p class="empty" style="padding:1.5rem 0">No offers yet. List a book in the Market with "Open to trades" ticked and members can propose deals for it.</p>`}
    <h3 class="sub-title">OFFERS YOU SENT</h3>
    ${sent.length ? sent.map(offerCardHtml).join("") : `<p class="empty" style="padding:1.5rem 0">You haven't proposed a trade yet — build a deal above.</p>`}
  </section>`;
}
function resetTradeBuilder() {
  tradeTargetId = ""; tradeGive = new Set(); tradeWant = new Set();
  tradeCash = ""; tradeMessage = ""; counterOfId = null;
}
function selectTradeTarget(comicId) {
  counterOfId = null;
  tradeTargetId = comicId;
  tradeGive = new Set();
  tradeWant = new Set([comicId]);
  tradeCash = ""; tradeMessage = "";
  render();
}
function proposeTrade(comicId) {
  if (!MARKET_OPEN) { setNotice("The Market is closed — buying and selling are paused for now."); return; }
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  const l = listings.find((x) => x.comic_id === comicId);
  if (!l || l.seller_id === myProfile.id) { setNotice("That listing isn't open for a trade offer."); return; }
  closeModal();
  selectTradeTarget(comicId);
  setView({ kind: "trade" });
}
function startCounter(offerId) {
  const o = myOffers.find((x) => x.id === offerId);
  if (!o || o.status !== "pending" || o.to_collector_id !== myProfile?.id) return;
  counterOfId = o.id;
  // My side starts as the books they asked for; their side as the books
  // they offered. The anchor is the first of their books I'm asking for.
  tradeGive = new Set(o.requested.map((i) => i.comic_id));
  tradeWant = new Set(o.offered.map((i) => i.comic_id));
  tradeTargetId = o.offered.length ? o.offered[0].comic_id : o.target_comic_id;
  tradeCash = ""; tradeMessage = "";
  setView({ kind: "trade" });
}
async function sendOffer() {
  if (busy || !myProfile) return;
  const errEl = $("#trade-error");
  const fail = (msg) => { if (errEl) errEl.textContent = msg; else setNotice(msg); };
  const ownerId = tradeOwnerId();
  const target = comicRowById(tradeTargetId);
  if (!ownerId || !target || ownerId === myProfile.id) { fail("Pick the book you want first."); return; }
  if (target.status === "sold") { fail("That book has been sold — pick another target."); return; }
  const want = gallery.filter((c) => c.collector_id === ownerId && c.status !== "sold" && tradeWant.has(c.id)).map((c) => c.id);
  if (!want.includes(tradeTargetId)) want.unshift(tradeTargetId);
  const give = myComics.filter((c) => c.status !== "sold" && tradeGive.has(c.id)).map((c) => c.id);
  const cash = dollarsToCents(tradeCash) || 0;
  if (!give.length && cash <= 0) { fail("Add at least one of your books — or some cash — to the deal."); return; }
  busy = true;
  try {
    const { data: offer, error } = await sb.from("offers").insert({
      from_collector_id: myProfile.id,
      to_collector_id: ownerId,
      target_comic_id: tradeTargetId,
      cash_cents: cash,
      message: tradeMessage.trim(),
      parent_offer_id: counterOfId,
    }).select("id").single();
    if (error) throw error;
    const items = [
      ...give.map((id) => ({ offer_id: offer.id, comic_id: id, side: "offered" })),
      ...want.map((id) => ({ offer_id: offer.id, comic_id: id, side: "requested" })),
    ];
    const { error: iErr } = await sb.from("offer_items").insert(items);
    if (iErr) throw iErr;
    if (counterOfId) {
      const { error: cErr } = await sb.from("offers").update({ status: "countered" }).eq("id", counterOfId);
      if (cErr) throw cErr;
    }
    const other = profileById(ownerId);
    resetTradeBuilder();
    setNotice(`Offer sent to ${other ? shownName(other) : "the book's owner"} — they'll find it in their Trade tab.`);
    await refreshAll();
    setView({ kind: "trade" });
  } catch (ex) {
    fail(ex.message || "The offer didn't go through — try again.");
  } finally {
    busy = false;
  }
}
async function respondOffer(offerId, status) {
  if (busy || !myProfile) return;
  busy = true;
  try {
    const { error } = await sb.from("offers").update({ status }).eq("id", offerId);
    if (error) throw error;
    setNotice(status === "accepted"
      ? "Deal accepted! The books settle between yourselves — and if the deal has cash on it, it can be paid by card from the Trade tab."
      : status === "declined" ? "Offer declined."
      : "Offer withdrawn.");
    await refreshAll();
    render();
  } catch (ex) {
    setNotice(ex.message || "Couldn't update that offer.");
  } finally {
    busy = false;
  }
}

/* ---------------- friends ----------------
   One friendships row per pair: requester sends, addressee answers.
   Pending → accepted; decline / cancel / remove are all the row being
   deleted by either member in it. Friendships are private between the
   two members (database RLS), so the site only ever knows MY rows —
   which is exactly what these buttons and the My Shelf panel need.
   Until add-friends.sql runs, friendsReady is false and all of this
   stays quietly out of the way. */
function friendshipWith(otherId) {
  if (!myProfile || !otherId || otherId === myProfile.id) return null;
  return myFriendships.find((f) =>
    (f.requester_id === myProfile.id && f.addressee_id === otherId)
    || (f.addressee_id === myProfile.id && f.requester_id === otherId)) || null;
}
function myFriendCount() {
  return myFriendships.filter((f) => f.status === "accepted").length;
}
// The friend control for one member, in whatever state we're in with
// them. Rendered on their featured card and on their profile page.
function friendButtonHtml(p) {
  if (!friendsReady || (myProfile && p.id === myProfile.id)) return "";
  const f = friendshipWith(p.id);
  if (!f) {
    return `<div class="friend-row"><button type="button" class="btn btn-blue btn-sm" data-action="friend-add" data-id="${p.id}">ADD FRIEND</button></div>`;
  }
  if (f.status === "accepted") {
    return `<div class="friend-row"><span class="friend-state ok">FRIENDS ✓</span><button type="button" class="btn btn-ghost btn-sm" data-action="friend-remove" data-id="${f.id}">REMOVE</button></div>`;
  }
  if (f.requester_id === myProfile.id) {
    return `<div class="friend-row"><span class="friend-state">REQUEST SENT</span><button type="button" class="btn btn-ghost btn-sm" data-action="friend-remove" data-id="${f.id}">CANCEL</button></div>`;
  }
  return `<div class="friend-row"><span class="friend-state hot">RESPOND</span><button type="button" class="btn btn-pink btn-sm" data-action="friend-accept" data-id="${f.id}">ACCEPT</button><button type="button" class="btn btn-ghost btn-sm" data-action="friend-remove" data-id="${f.id}">DECLINE</button></div>`;
}
function friendRowHtml(f, otherId, actionsHtml) {
  const o = profileById(otherId);
  if (!o) return "";
  return `<div class="friend-item">
    ${avatarHtml(o)}
    <span class="fr-main">
      <button type="button" class="owner-link" data-action="goto-profile" data-id="${o.id}">${esc(shownName(o))}</button>
      <span class="fr-handle">@${esc(o.handle)}</span>
    </span>
    <span class="row-actions" style="margin-top:0">${actionsHtml}</span>
  </div>`;
}
// Friends and Following live in ONE combined My Shelf panel (see
// friendsFollowingPanelHtml below): two labelled groups in a single
// values-panel — the Friends group here, the Following group further
// down (followingGroupHtml). The two systems still share no state:
// friendships are private request/accept rows, follows are public
// one-tap rows. Each group keeps its own "being switched on" note
// for while its table doesn't exist yet.
function friendsGroupHtml(p) {
  if (!friendsReady) {
    return `<p class="ff-group-title" style="margin-top:.7rem">Friends</p>
    <p class="vp-note" style="margin-top:.4rem">Friends are being switched on — check back shortly.</p>`;
  }
  const incoming = myFriendships.filter((f) => f.status === "pending" && f.addressee_id === p.id);
  const outgoing = myFriendships.filter((f) => f.status === "pending" && f.requester_id === p.id);
  const friends = myFriendships.filter((f) => f.status === "accepted");
  const otherIdOf = (f) => (f.requester_id === p.id ? f.addressee_id : f.requester_id);
  return `<p class="ff-group-title" style="margin-top:.7rem">Friends — ${friends.length} friend${friends.length === 1 ? "" : "s"}</p>
    <p class="vp-note" style="margin-top:.4rem">Add fellow collectors as friends from their profile page. Only you and each friend can see that you're friends — there's no public friend list.</p>
    ${incoming.length ? `<p class="label" style="margin-top:.9rem">Requests for you</p>
      <div class="friend-list">${incoming.map((f) => friendRowHtml(f, otherIdOf(f),
        `<button type="button" class="btn btn-pink btn-sm" data-action="friend-accept" data-id="${f.id}">ACCEPT</button><button type="button" class="btn btn-ghost btn-sm" data-action="friend-remove" data-id="${f.id}">DECLINE</button>`)).join("")}</div>` : ""}
    ${outgoing.length ? `<p class="label" style="margin-top:.9rem">Requests you sent</p>
      <div class="friend-list">${outgoing.map((f) => friendRowHtml(f, otherIdOf(f),
        `<span class="friend-state">REQUEST SENT</span><button type="button" class="btn btn-ghost btn-sm" data-action="friend-remove" data-id="${f.id}">CANCEL</button>`)).join("")}</div>` : ""}
    ${friends.length ? `<p class="label" style="margin-top:.9rem">Your friends</p>
      <div class="friend-list">${friends.map((f) => friendRowHtml(f, otherIdOf(f),
        `<span class="friend-state ok">FRIENDS ✓</span><button type="button" class="btn btn-ghost btn-sm" data-action="friend-remove" data-id="${f.id}">REMOVE</button>`)).join("")}</div>`
      : `<p class="vp-note" style="margin-top:.6rem">No friends yet — tap ADD FRIEND on any collector to send your first request.</p>`}`;
}
// The one combined My Shelf panel: the Friends group and the
// Following group under a single heading, with the follow feed
// (newest books from people you follow) riding underneath it.
function friendsFollowingPanelHtml(p) {
  return `<div class="values-panel">
    <p class="vp-tag">FRIENDS &amp; FOLLOWING</p>
    ${friendsGroupHtml(p)}
    ${followingGroupHtml(p)}
  </div>
  ${followFeedHtml(p)}`;
}
async function sendFriendRequest(collectorId) {
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  if (busy || collectorId === myProfile.id || friendshipWith(collectorId)) return;
  busy = true;
  try {
    const { error } = await sb.from("friendships").insert({
      requester_id: myProfile.id,
      addressee_id: collectorId,
    });
    if (error) throw error;
    const other = profileById(collectorId);
    setNotice(`Friend request sent to ${other ? shownName(other) : "that collector"} — they'll see it on their shelf.`);
    await refreshAll();
    render();
  } catch (ex) {
    setNotice(ex.message || "The request didn't go through — try again.");
  } finally {
    busy = false;
  }
}
async function acceptFriendship(friendshipId) {
  if (busy || !myProfile) return;
  busy = true;
  try {
    const { error } = await sb.from("friendships").update({ status: "accepted" }).eq("id", friendshipId);
    if (error) throw error;
    setNotice("You're friends now!");
    await refreshAll();
    render();
  } catch (ex) {
    setNotice(ex.message || "Couldn't accept that request.");
  } finally {
    busy = false;
  }
}
async function removeFriendship(friendshipId) {
  if (busy || !myProfile) return;
  const f = myFriendships.find((x) => x.id === friendshipId);
  if (!f) return;
  const other = profileById(f.requester_id === myProfile.id ? f.addressee_id : f.requester_id);
  const name = other ? shownName(other) : "that collector";
  busy = true;
  try {
    const { error } = await sb.from("friendships").delete().eq("id", friendshipId);
    if (error) throw error;
    setNotice(f.status === "accepted"
      ? `${name} removed from your friends.`
      : f.requester_id === myProfile.id ? `Friend request to ${name} cancelled.` : `Friend request from ${name} declined.`);
    await refreshAll();
    render();
  } catch (ex) {
    setNotice(ex.message || "Couldn't update that friendship.");
  } finally {
    busy = false;
  }
}

/* ---------------- follow a collector ----------------
   Following is deliberately LIGHTER than friendship: one tap, no
   request, no accept step — and a separate system that shares no
   state with Friends. Follows are public (see
   ../supabase/add-follows.sql): follower and following counts show
   on every collector card and profile, signed out included. A
   member follows/unfollows only as themselves (RLS); until that SQL
   runs, followsReady is false and all of this stays quietly out of
   the way. Nothing here ever touches a book's values. */
function followerCountFor(collectorId) {
  return allFollows.reduce((n, f) => n + (f.followee_id === collectorId ? 1 : 0), 0);
}
function followingCountFor(collectorId) {
  return allFollows.reduce((n, f) => n + (f.follower_id === collectorId ? 1 : 0), 0);
}
function followCountLabel(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
function iFollow(collectorId) {
  return !!myProfile && allFollows.some((f) => f.follower_id === myProfile.id && f.followee_id === collectorId);
}
// The follow control for one member, in whatever state we're in with
// them. Rendered on their featured card, their profile page and in
// the featured strip. Never on your own card/profile. Signed-out
// visitors see the button too — tapping it opens the join flow (the
// counts above it are public either way).
function followButtonHtml(p) {
  if (!followsReady) return "";
  if (myProfile && p.id === myProfile.id) return "";
  if (iFollow(p.id)) {
    return `<div class="friend-row"><span class="friend-state ok">FOLLOWING ✓</span><button type="button" class="btn btn-ghost btn-sm" data-action="follow-toggle" data-id="${p.id}">UNFOLLOW</button></div>`;
  }
  return `<div class="friend-row"><button type="button" class="btn btn-blue btn-sm" data-action="follow-toggle" data-id="${p.id}">＋ FOLLOW</button></div>`;
}
async function toggleFollow(collectorId) {
  if (!followsReady) return;
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  if (busy || collectorId === myProfile.id) return;
  busy = true;
  try {
    if (iFollow(collectorId)) {
      const { error } = await sb.from("follows").delete()
        .eq("follower_id", myProfile.id).eq("followee_id", collectorId);
      if (error) throw error;
      allFollows = allFollows.filter((f) => !(f.follower_id === myProfile.id && f.followee_id === collectorId));
      const other = profileById(collectorId);
      setNotice(`You unfollowed ${other ? shownName(other) : "that collector"}.`);
    } else {
      const { error } = await sb.from("follows").insert({ follower_id: myProfile.id, followee_id: collectorId });
      if (error) throw error;
      allFollows.push({ follower_id: myProfile.id, followee_id: collectorId, created_at: new Date().toISOString() });
      const other = profileById(collectorId);
      setNotice(`You're now following ${other ? shownName(other) : "that collector"} — their newest books will show on your shelf.`);
    }
    render();
  } catch (ex) {
    setNotice(ex.message || "That follow didn't stick — try again.");
  } finally {
    busy = false;
  }
}
function followRowHtml(otherId) {
  const o = profileById(otherId);
  if (!o) return "";
  return `<div class="friend-item">
    ${avatarHtml(o)}
    <span class="fr-main">
      <button type="button" class="owner-link" data-action="goto-profile" data-id="${o.id}">${esc(shownName(o))}</button>
      <span class="fr-handle">@${esc(o.handle)}</span>
    </span>
    <span class="row-actions" style="margin-top:0"><span class="friend-state ok">FOLLOWING ✓</span><button type="button" class="btn btn-ghost btn-sm" data-action="follow-toggle" data-id="${o.id}">UNFOLLOW</button></span>
  </div>`;
}
// The Following group of the combined Friends & Following panel:
// who you follow (with unfollow) and your follower count. The feed
// of newest books from the people you follow rides underneath the
// panel (followFeedHtml) — rendered as the site's standard book
// cards; the gallery rows are already newest-first, so the feed is
// a filtered slice.
function followingGroupHtml(p) {
  if (!followsReady) {
    return `<p class="ff-group-title" style="margin-top:1.1rem">Following</p>
    <p class="vp-note" style="margin-top:.4rem">Following is being switched on — check back shortly.</p>`;
  }
  const following = myFollowing(p);
  const followers = followerCountFor(p.id);
  return `<p class="ff-group-title" style="margin-top:1.1rem">Following — ${followCountLabel(following.length, "collector")} followed</p>
    <p class="vp-note" style="margin-top:.4rem">${followCountLabel(followers, "collector")} follow${followers === 1 ? "s" : ""} you. Following is one tap — no request, no waiting — tap FOLLOW on any collector and their newest books show up right below.</p>
    ${following.length ? `<div class="friend-list">${following.map((f) => followRowHtml(f.followee_id)).join("")}</div>`
      : `<p class="vp-note" style="margin-top:.6rem">You don't follow anyone yet — tap FOLLOW on any collector to see their newest books here.</p>`}`;
}
function myFollowing(p) {
  return allFollows
    .filter((f) => f.follower_id === p.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}
function followFeedHtml(p) {
  if (!followsReady) return "";
  const following = myFollowing(p);
  if (!following.length) return "";
  const followeeIds = new Set(following.map((f) => f.followee_id));
  const fresh = gallery.filter((c) => followeeIds.has(c.collector_id)).slice(0, 12);
  return `<section class="follow-feed">
    <h3 class="follow-feed-title">NEW FROM PEOPLE YOU FOLLOW</h3>
    ${fresh.length ? `<div class="grid">${fresh.map(galleryCardHtml).join("")}</div>` : `<p class="empty">No new books from the people you follow yet — their latest adds will land here.</p>`}
  </section>`;
}

/* ---------------- message bubble styles ----------------
   Every member picks the colour and lettering of their OWN chat
   bubbles (Edit Profile → Message style), stored on their profile as
   msg_color (a hex string) + msg_font (one of the keys below), both
   public through public_profiles — a bubble wears its SENDER's style
   in every thread. NULL / unset = the site defaults: your own
   bubbles Neon Pink, the other member's Electric Blue. Until
   add-message-style.sql runs the fields simply don't exist and the
   defaults apply everywhere. */
const MSG_COLORS = [
  { hex: "#FF2E88", name: "Neon Pink" },
  { hex: "#2EA6FF", name: "Electric Blue" },
  { hex: "#FF3B30", name: "Red" },
  { hex: "#9B5CFF", name: "Purple" },
  { hex: "#22D3EE", name: "Cyan" },
  { hex: "#34D399", name: "Green" },
  { hex: "#FF8A3D", name: "Orange" },
  { hex: "#FFD23D", name: "Yellow" },
];
const MSG_FONTS = [
  { key: "site", label: "Site" },
  { key: "comic", label: "Comic" },
  { key: "marker", label: "Marker" },
  { key: "hand", label: "Handwritten" },
  { key: "type", label: "Typewriter" },
  { key: "serif", label: "Serif" },
  { key: "heavy", label: "Heavy" },
];
const MSG_DEFAULT_MINE = "#FF2E88";
const MSG_DEFAULT_THEIRS = "#2EA6FF";
function msgHexOk(v) {
  return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v.trim());
}
function msgStyleOf(profile, mine) {
  const color = msgHexOk(profile?.msg_color)
    ? profile.msg_color.trim().toUpperCase()
    : (mine ? MSG_DEFAULT_MINE : MSG_DEFAULT_THEIRS);
  const font = MSG_FONTS.some((f) => f.key === profile?.msg_font) ? profile.msg_font : "site";
  return { color, font };
}
// The bubble's inline custom properties: the solid colour for the
// border, a dark tint of it for the fill (over the site's bubble
// background colour), and a soft glow. Text always stays the site's
// normal light text on that dark fill, so any colour stays readable.
function msgBubbleVars(color) {
  const n = parseInt(color.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `--msgc:${color};--msgbg:rgba(${r},${g},${b},0.16);--msgs:rgba(${r},${g},${b},0.35)`;
}
function msgBubbleHtml(m, mine, other) {
  const st = msgStyleOf(mine ? myProfile : other, mine);
  return `<div class="msg-bubble ${mine ? "mine" : "theirs"} msg-font-${st.font}" style="${msgBubbleVars(st.color)}"><span class="msg-body">${esc(m.body)}</span><span class="msg-when">${esc(msgWhen(m.created_at))}${mine && m.read_at ? " • Read" : ""}</span></div>`;
}

/* ---------------- direct messages ----------------
   Member-to-member private chat. A conversation is every message
   row between the same pair of members; read_at (NULL = unread) is
   set when the member a message was sent TO opens the thread. The
   database shows each member ONLY their own rows (RLS) — the
   founder gets no special read access, and message content never
   appears anywhere else on the site. Until add-messages.sql runs,
   messagesReady is false and all of this stays quietly out of the
   way. While the Messages view is open, a 15-second timer quietly
   reloads my rows; it never re-renders over a draft being typed. */
function msgWhen(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return sameDay ? time : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} • ${time}`;
}
function conversationsOf() {
  // myMessages is newest-first, so the first row met per member is
  // that conversation's latest message.
  const byOther = new Map();
  for (const m of myMessages) {
    const otherId = m.sender_id === myProfile.id ? m.recipient_id : m.sender_id;
    let c = byOther.get(otherId);
    if (!c) { c = { otherId, last: m, unread: 0 }; byOther.set(otherId, c); }
    if (m.recipient_id === myProfile.id && !m.read_at) c.unread += 1;
  }
  return [...byOther.values()].sort((a, b) => new Date(b.last.created_at) - new Date(a.last.created_at));
}
function threadMessages(otherId) {
  return myMessages
    .filter((m) => (m.sender_id === myProfile.id && m.recipient_id === otherId)
      || (m.sender_id === otherId && m.recipient_id === myProfile.id))
    .slice()
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}
// The MESSAGE button for one member: on their featured card and on
// their profile page. Never on your own card/profile, never for
// signed-out visitors.
function messageButtonHtml(p) {
  if (!user || !messagesReady) return "";
  if (myProfile && p.id === myProfile.id) return "";
  return `<div class="friend-row"><button type="button" class="btn btn-pink btn-sm" data-action="msg-open" data-id="${p.id}">✉ MESSAGE</button></div>`;
}
function viewMessagesHtml() {
  if (!user) {
    return `<section class="block"><div class="center-note">
      <p class="big">SIGN IN TO MESSAGE</p>
      <p>Direct messages are members-only — private chats between two collectors.</p>
      <button type="button" class="btn btn-pink" data-action="open-auth" data-mode="signin">SIGN IN</button>
      <button type="button" class="btn btn-blue" data-action="open-auth" data-mode="join">JOIN THE COMMUNITY</button>
    </div></section>`;
  }
  if (!myProfile) {
    return `<section class="block"><div class="center-note">
      <p class="big">ONE MORE STEP — YOUR COLLECTOR PROFILE</p>
      <p>You're signed in. Create your collector profile and you can message any member of the community.</p>
      <button type="button" class="btn btn-pink" data-action="create-profile">CREATE MY PROFILE</button>
    </div></section>`;
  }
  if (!messagesReady) {
    return `<section class="block">
      <h2 class="view-title neon-text">MESSAGES</h2>
      <p class="empty" style="padding:1.5rem 0">Messages are being switched on — check back shortly.</p>
    </section>`;
  }
  if (msgThreadWith) {
    const other = profileById(msgThreadWith);
    if (!other) { msgThreadWith = null; return viewMessagesHtml(); }
    const msgs = threadMessages(other.id);
    return `<section class="block">
      <div class="row-actions" style="margin:0 0 .75rem">
        <button type="button" class="btn btn-ghost btn-sm" data-action="msg-back">← ALL MESSAGES</button>
      </div>
      <div class="shelf-head" style="margin-bottom:.5rem">
        ${avatarHtml(other, "lg")}
        <div class="grow">
          <h2>${esc(shownName(other).toUpperCase())}</h2>
          <p class="handle-line">@${esc(other.handle)}${other.city ? ` • ${esc(other.city)}` : ""}</p>
        </div>
        <div class="row-actions" style="margin-top:0">
          <button type="button" class="btn btn-blue btn-sm" data-action="goto-profile" data-id="${other.id}">VIEW SHELF</button>
        </div>
      </div>
      <div class="msg-thread">
        ${msgs.length ? msgs.map((m) => msgBubbleHtml(m, m.sender_id === myProfile.id, other)).join("") : `<p class="empty">No messages yet — say hi to ${esc(shownName(other))}.</p>`}
      </div>
      <form id="msg-send-form" class="msg-send">
        <label class="sr-only" for="msg-input" style="position:absolute;left:-9999px">Message ${esc(shownName(other))}</label>
        <input id="msg-input" class="input" type="text" autocomplete="off" maxlength="2000" placeholder="Message ${esc(shownName(other))}…" value="${esc(msgDraft)}" />
        <button type="submit" class="btn btn-pink">SEND</button>
      </form>
      <p class="form-note">Private — only you and ${esc(shownName(other))} can read this chat.</p>
    </section>`;
  }
  const convs = conversationsOf();
  const picker = profiles.filter((p) => p.id !== myProfile.id);
  return `<section class="block">
    <h2 class="view-title neon-text">MESSAGES</h2>
    <p class="view-sub">Private chats with other collectors — only the two of you can ever read them.</p>
    <div class="row-actions">
      <button type="button" class="btn btn-pink" data-action="msg-new" aria-pressed="${msgPickerOpen}">✉ NEW MESSAGE</button>
    </div>
    ${msgPickerOpen ? `<div class="msg-list">
      ${picker.length ? picker.map((p) => `<div class="friend-item">
        ${avatarHtml(p)}
        <span class="fr-main">
          <button type="button" class="owner-link" data-action="goto-profile" data-id="${p.id}">${esc(shownName(p))}</button>
          <span class="fr-handle">@${esc(p.handle)}</span>
        </span>
        <span class="row-actions" style="margin-top:0"><button type="button" class="btn btn-pink btn-sm" data-action="msg-open" data-id="${p.id}">MESSAGE</button></span>
      </div>`).join("") : `<p class="empty">No other members yet.</p>`}
    </div>` : ""}
    ${convs.length ? `<div class="msg-list">
      ${convs.map((c) => {
        const o = profileById(c.otherId);
        if (!o) return "";
        const mine = c.last.sender_id === myProfile.id;
        return `<button type="button" class="msg-row" data-action="msg-open" data-id="${o.id}" aria-label="Chat with ${esc(shownName(o))}">
          ${avatarHtml(o)}
          <span class="msg-main">
            <span class="msg-name">${esc(shownName(o))} <span class="msg-handle">@${esc(o.handle)}</span></span>
            <span class="msg-preview">${mine ? "You: " : ""}${esc(c.last.body)}</span>
          </span>
          <span class="msg-side">
            <span class="msg-time">${esc(msgWhen(c.last.created_at))}</span>
            ${c.unread ? `<span class="msg-unread">${c.unread > 99 ? "99+" : c.unread}</span>` : ""}
          </span>
        </button>`;
      }).join("")}
    </div>` : (msgPickerOpen ? "" : `<p class="empty" style="padding:1.5rem 0">No conversations yet — tap NEW MESSAGE and pick a collector to start your first chat.</p>`)}
  </section>`;
}
async function markThreadRead(otherId) {
  if (!myProfile || !otherId) return;
  const unread = myMessages.filter((m) => m.sender_id === otherId && m.recipient_id === myProfile.id && !m.read_at);
  if (!unread.length) return;
  const nowIso = new Date().toISOString();
  for (const m of unread) m.read_at = nowIso; // optimistic: badge clears at once
  const { error } = await sb.from("messages")
    .update({ read_at: nowIso })
    .eq("recipient_id", myProfile.id)
    .eq("sender_id", otherId)
    .is("read_at", null);
  if (error) { try { await loadMyMessages(); } catch { /* keep current data */ } }
}
async function openMessageThread(otherId) {
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  if (otherId === myProfile.id) return;
  msgThreadWith = otherId;
  msgPickerOpen = false;
  msgDraft = "";
  setView({ kind: "messages" });
  window.scrollTo({ top: document.body.scrollHeight });
  await markThreadRead(otherId);
  renderHeader(); // the unread badge clears without a full re-render
}
async function sendMessage() {
  if (busy || !myProfile || !msgThreadWith) return;
  const input = $("#msg-input");
  const body = (input ? input.value : msgDraft).trim();
  if (!body) return;
  busy = true;
  try {
    const { error } = await sb.from("messages").insert({
      sender_id: myProfile.id,
      recipient_id: msgThreadWith,
      body,
    });
    if (error) throw error;
    msgDraft = "";
    await loadMyMessages();
    render();
    window.scrollTo({ top: document.body.scrollHeight });
    const inp = $("#msg-input");
    if (inp) inp.focus();
  } catch (ex) {
    setNotice(ex.message || "That message didn't go through — try again.");
  } finally {
    busy = false;
  }
}
// The quiet 15-second refresh while the Messages view is open: reload
// my rows; re-render only when something actually changed, and never
// over a draft being typed (the badge still updates via the header).
async function refreshMessagesTick() {
  if (msgRefreshing || view.kind !== "messages" || !myProfile || document.hidden) return;
  msgRefreshing = true;
  try {
    const before = `${myMessages.length}:${myUnreadCount()}:${myMessages[0]?.id || ""}`;
    await loadMyMessages();
    if (msgThreadWith) await markThreadRead(msgThreadWith);
    const after = `${myMessages.length}:${myUnreadCount()}:${myMessages[0]?.id || ""}`;
    if (before === after) return;
    const typing = document.activeElement?.id === "msg-input" && msgDraft.trim().length > 0;
    if (typing) { renderHeader(); return; }
    const nearBottom = window.innerHeight + window.scrollY > document.body.scrollHeight - 320;
    const y = window.scrollY;
    render();
    window.scrollTo({ top: nearBottom ? document.body.scrollHeight : y });
  } catch { /* keep current data */ } finally {
    msgRefreshing = false;
  }
}
function wireMessages() {
  if (msgTimer) { clearInterval(msgTimer); msgTimer = null; }
  if (view.kind !== "messages" || !myProfile) return;
  msgTimer = setInterval(refreshMessagesTick, 15000);
}

/* ---------------- public profile ----------------
   The member profile page (2026-12-16, add-profile-pages.sql):
   banner, bio, location, "Collecting since" (the member's own
   year — separate from Member since), "What I collect" chips, up
   to 3 links, the stat strip, and the member's TOP SHELF above
   their full shelf. At Joshua's direction there is deliberately
   NO badges section and NO activity feed on this page. Nothing
   here ever shows a price or a value: the only money line is the
   pre-existing shelf total a member chose to share themselves. */
function profileBannerHtml(p) {
  if (!profilePagesReady) return "";
  return `<div class="profile-banner">${p.banner_url
    ? `<img src="${esc(p.banner_url)}" alt="" loading="lazy" />`
    : `<div class="profile-banner-default" aria-hidden="true"></div>`}</div>`;
}
function interestChipsHtml(p) {
  if (!profilePagesReady || !Array.isArray(p.interests) || !p.interests.length) return "";
  const chips = p.interests.map((i) => Object.prototype.hasOwnProperty.call(WINGS, i)
    ? `<span>${WINGS[i].emoji} ${esc(WINGS[i].name)}</span>`
    : `<span>${esc(i)}</span>`).join("");
  return `<div class="interest-block"><span class="interest-label">WHAT I COLLECT</span><div class="interest-chips">${chips}</div></div>`;
}
function profileLinksHtml(p) {
  if (!profilePagesReady || !Array.isArray(p.links)) return "";
  const links = p.links.filter((l) => l && typeof l.url === "string" && /^https?:\/\//i.test(l.url)).slice(0, 3);
  if (!links.length) return "";
  return `<div class="profile-links">${links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">🔗 ${esc(l.label || l.url)}</a>`).join("")}</div>`;
}
function showcaseFor(collectorId) {
  return allShowcase.filter((s) => s.collector_id === collectorId)
    .sort((a, b) => a.position - b.position);
}
function topShelfHtml(p) {
  if (!showcaseReady || !profilePagesReady) return "";
  const picks = showcaseFor(p.id);
  if (!picks.length) return "";
  const cards = picks.map((s) => {
    const c = gallery.find((x) => x.id === s.comic_id);
    if (!c) return "";
    return `<article class="showcase-card">
      <button type="button" class="cover-btn" data-action="open-detail" data-id="${c.id}" aria-label="View ${esc(c.title)} ${esc(c.issue)}">${coverHtml(c)}</button>
      <p class="showcase-title">${esc(c.title)} ${esc(c.issue)}</p>
      ${s.note ? `<p class="showcase-note">${esc(s.note)}</p>` : ""}
    </article>`;
  }).join("");
  if (!cards) return "";
  return `<div class="top-shelf"><h3 class="top-shelf-title">⭐ TOP SHELF</h3><div class="showcase-row">${cards}</div></div>`;
}
function viewProfileHtml(collectorId) {
  const p = profileById(collectorId);
  if (!p) return `<section class="block"><p class="empty">That collector isn't here anymore.</p></section>`;
  const books = gallery.filter((c) => c.collector_id === collectorId);
  const signed = books.filter((c) => c.is_signed).length;
  const remarqued = books.filter((c) => c.has_remark).length;
  // The wing tab bar scopes this shelf exactly like the Exhibit
  // Hall: the visitor stands in one wing at a time, and the counts
  // on the tabs are this collector's own. A collector whose shelf
  // lives in other wings says so, and names them.
  const counts = wingCountsOf(books);
  const wingBooks = books.filter((c) => categoryOf(c) === wingScope);
  const otherWings = WING_ORDER.filter((w) => w !== wingScope && counts[w] > 0);
  const booksHtml = !books.length
    ? `<p class="empty">No books on this shelf yet.</p>`
    : !wingBooks.length
      ? `<p class="empty">No ${WINGS[wingScope].itemsNoun.toLowerCase()} on this shelf yet — this collector's collection lives under ${otherWings.map((w) => `${WINGS[w].emoji} ${WINGS[w].hall} (${counts[w]})`).join(", ")}.</p>`
      : `<div class="grid">${wingBooks.map(galleryCardHtml).join("")}</div>`;
  // A total the owner chose to share. Cosplay never carries a
  // value, so costumes add nothing here even defensively.
  const exposedTotal = p.show_values_publicly
    ? books.reduce((sum, c) => sum + (categoryOf(c) === "cosplay" ? 0 : (c.current_value_cents || 0)), 0)
    : null;
  return `<section class="block">
    ${profileBannerHtml(p)}
    <div class="shelf-head">
      ${avatarHtml(p, "lg")}
      <div class="grow">
        <h2>${esc(shownName(p).toUpperCase())}</h2>
        <p class="handle-line">@${esc(p.handle)}${p.city ? ` • ${esc(p.city)}` : ""} • Member since ${esc(joinedLabel(p.created_at))}</p>
        ${profilePagesReady && p.collecting_since ? `<p class="collecting-line">🧭 Collecting since ${esc(String(p.collecting_since))}</p>` : ""}
        <p class="table-line">🎨 ARTIST ALLEY — ${p.is_founder ? "THE FOUNDER'S TABLE" : "THIS COLLECTOR'S TABLE"}</p>
        ${p.is_founder ? `<p class="founder-mystery">The Founder sees all.</p>` : ""}
        ${p.bio ? `<p style="margin:.4rem 0 0;font-size:14px;color:#e3d5ff">${esc(p.bio)}</p>` : ""}
      </div>
      ${p.is_founder ? `<img class="founder-shelf-img" src="${window.MCC_FOUNDER_PORTRAIT || ""}" alt="The Founder" loading="lazy" />` : ""}
    </div>
    ${interestChipsHtml(p)}
    ${profileLinksHtml(p)}
    <div class="stat-chips" style="justify-content:flex-start">
      <span>${books.length} items</span>${WING_ORDER.filter((w) => counts[w] > 0).map((w) => `<span>${counts[w]} ${WINGS[w].itemsNoun.toLowerCase()}</span>`).join("")}<span>${signed} signed</span><span>${remarqued} remarqued</span>
      ${followsReady ? `<span>${followCountLabel(followerCountFor(collectorId), "follower")}</span><span>${followingCountFor(collectorId)} following</span>` : ""}
      ${myProfile && p.id === myProfile.id && friendsReady ? `<span>${myFriendCount()} friends</span>` : ""}
      ${exposedTotal !== null ? `<span>Shelf value ${esc(money(exposedTotal))} — shared by choice</span>` : `<span>Values private</span>`}
    </div>
    ${wingTabBarHtml(counts)}
    ${friendButtonHtml(p)}
    ${followButtonHtml(p)}
    ${messageButtonHtml(p)}
    ${topShelfHtml(p)}
    ${user && myProfile && p.id !== myProfile.id && adminReady ? `<div class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-action="report-member" data-id="${p.id}">REPORT THIS MEMBER</button></div>` : ""}
    ${heatCarouselHtml()}
    ${upcomingCarouselHtml()}
    ${booksHtml}
  </section>`;
}

/* ---------------- my shelf ---------------- */
function filteredShelf() {
  const q = shelfSearch.trim().toLowerCase();
  return myComics.filter((c) => {
    if (categoryOf(c) !== wingScope) return false;
    if (shelfFilter === "covers" && !c.cover_url) return false;
    if (shelfFilter === "signed" && !c.is_signed) return false;
    if (shelfFilter === "remarqued" && !c.has_remark) return false;
    if (shelfFilter === "graded" && !isGraded(c.grade)) return false;
    if (MARKET_OPEN && shelfFilter === "for_sale" && c.status !== "for_sale") return false;
    if (!q) return true;
    return (
      (c.title || "").toLowerCase().includes(q) ||
      (c.variant || "").toLowerCase().includes(q) ||
      (c.publisher || "").toLowerCase().includes(q) ||
      (c.line || "").toLowerCase().includes(q) ||
      (c.format || "").toLowerCase().includes(q) ||
      (c.edition || "").toLowerCase().includes(q)
    );
  });
}
/* ---------- my collection barcode (My Shelf panel) ----------
   The member's personal collection link, as text with a copy button
   and as a QR drawn on their own device from exactly that link
   (bundled qrcode.js draws it in drawCollectionQr after render).
   Anyone who scans it lands on the member's public shelf — values
   stay private there unless the owner opted in, exactly like any
   other visit to their profile. No database involved: the panel
   works whether or not the shirt_requests table exists yet. */
function barcodePanelHtml(p) {
  const link = collectionLinkFor(p);
  return `<div class="values-panel">
    <p class="vp-tag">MY COLLECTION BARCODE</p>
    <p class="vp-note" style="margin-top:.4rem">Anyone who scans this lands on your collection. Put it on a shirt from the Dealers Room.</p>
    <div class="qr-wrap"><canvas id="my-collection-qr" role="img" aria-label="QR code that opens your collection"></canvas></div>
    <div class="field" style="margin-top:.7rem"><label class="label" for="collection-link">Your collection link</label>
      <div style="display:flex;gap:.5rem">
        <input class="input" id="collection-link" style="flex:1" readonly value="${esc(link)}" aria-label="Your collection link" />
        <button type="button" class="btn btn-blue" data-action="copy-collection-link">COPY LINK</button>
      </div>
    </div>
    <div class="row-actions">
      <button type="button" class="btn btn-pink" data-action="goto-shop">GET IT ON A SHIRT →</button>
    </div>
  </div>`;
}
function drawCollectionQr() {
  const canvas = document.getElementById("my-collection-qr");
  if (!canvas || !myProfile || typeof window.qrcode !== "function") return;
  try {
    const qr = window.qrcode(0, "M");
    qr.addData(collectionLinkFor(myProfile));
    qr.make();
    const n = qr.getModuleCount();
    const margin = 4, cell = 8;
    const size = (n + margin * 2) * cell;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#000000";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
      }
    }
  } catch {
    // The link below the QR still works on its own.
    canvas.style.display = "none";
  }
}
async function copyCollectionLink() {
  const input = $("#collection-link");
  if (!input) return;
  try {
    await navigator.clipboard.writeText(input.value);
    setNotice("Collection link copied — anyone who opens it lands on your shelf.");
  } catch {
    input.select();
    setNotice("Your collection link is selected — copy it and send it on.");
  }
}
function payoutsPanelHtml(p) {
  const ready = p.stripe_payouts_enabled === true;
  const started = !!p.stripe_account_id;
  let body = "";
  if (ready) {
    body = `<p class="vp-note" style="margin-top:.4rem">✓ <strong>Payouts ready.</strong> Buyers can pay you by card at checkout; the money lands in your bank through your own Stripe account. Stripe's card fee and the site's 5% come out of each sale — nothing is charged to you up front.</p>
      <div class="row-actions"><a class="btn btn-blue" href="https://dashboard.stripe.com/" target="_blank" rel="noopener">OPEN MY STRIPE DASHBOARD</a></div>`;
  } else if (started) {
    body = `<p class="vp-note" style="margin-top:.4rem">Your Stripe setup isn't finished, so buyers can't pay you by card yet. Finish every step on Stripe's pages — it only takes a few minutes — then check the status.</p>
      <div class="row-actions">
        <button type="button" class="btn btn-pink" data-action="stripe-onboard">FINISH SETUP</button>
        <button type="button" class="btn btn-ghost" data-action="stripe-status">CHECK STATUS</button>
      </div>`;
  } else {
    body = `<p class="vp-note" style="margin-top:.4rem">Set up payouts once, and buyers can pay you by card right from your listings — the money goes to your own Stripe account and out to your bank. Stripe's card fee and the site's 5% come out of each sale. Until then, buyers arrange payment with you directly.</p>
      <div class="row-actions"><button type="button" class="btn btn-pink" data-action="stripe-onboard">SET UP PAYOUTS WITH STRIPE</button></div>
      ${paymentsOn ? "" : `<p class="vp-note">Card payouts are being switched on — the setup opens as soon as they're live.</p>`}`;
  }
  return `<div class="values-panel">
    <p class="vp-tag">SELLING PAYOUTS — STRIPE</p>
    ${body}
  </div>`;
}
/* ---------- notifications (queue #2, feature 7) ----------
   A My Shelf panel aggregating what's already loaded: likes and
   comments on my books, new followers, pending friend requests,
   unread messages (grouped per sender), offers received, and
   want-list matches (feature 9 plugs in via notificationWantEvents).
   The only stored state is collectors.notifications_seen_at
   (add-notifications.sql) — a private watermark on my own row,
   never in public_profiles. Events newer than the watermark are
   unread; "Mark all seen" PATCHes it to now. Until the migration
   runs, notificationsReady is false and the panel stays hidden. */
function timeAgo(iso) {
  const t = new Date(iso).getTime();
  if (!t) return "";
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return prettyDate(iso);
}
function notificationEvents() {
  if (!myProfile) return [];
  const ev = [];
  const myIds = new Set(myComics.map((c) => c.id));
  const myBookName = (id) => {
    const c = myComics.find((x) => x.id === id);
    return c ? `${c.title} ${c.issue}`.trim() : "your book";
  };
  const nameOf = (p) => (p ? shownName(p) : "A member");
  if (likesReady) {
    for (const l of bookLikes) {
      if (!myIds.has(l.comic_id) || l.collector_id === myProfile.id) continue;
      const who = profileById(l.collector_id);
      ev.push({ at: l.created_at, who, text: `${nameOf(who)} liked your book ${myBookName(l.comic_id)}` });
    }
  }
  for (const c of myBookComments) {
    if (c.author_id === myProfile.id) continue;
    const who = profileById(c.author_id);
    ev.push({ at: c.created_at, who, text: `${nameOf(who)} commented on your book ${myBookName(c.comic_id)}` });
  }
  if (followsReady) {
    for (const f of allFollows) {
      if (f.followee_id !== myProfile.id) continue;
      const who = profileById(f.follower_id);
      ev.push({ at: f.created_at, who, text: `${nameOf(who)} started following you` });
    }
  }
  if (friendsReady) {
    for (const f of myFriendships) {
      if (f.addressee_id !== myProfile.id || f.status !== "pending") continue;
      const who = profileById(f.requester_id);
      ev.push({ at: f.created_at, who, text: `${nameOf(who)} sent you a friend request` });
    }
  }
  if (messagesReady) {
    const bySender = new Map();
    for (const m of myMessages) {
      if (m.recipient_id !== myProfile.id || m.read_at) continue;
      const cur = bySender.get(m.sender_id) || { count: 0, at: m.created_at };
      cur.count += 1;
      if (String(m.created_at) > String(cur.at)) cur.at = m.created_at;
      bySender.set(m.sender_id, cur);
    }
    for (const [senderId, agg] of bySender) {
      const who = profileById(senderId);
      ev.push({ at: agg.at, who, text: `${nameOf(who)} sent you ${agg.count} unread message${agg.count === 1 ? "" : "s"}` });
    }
  }
  if (offersReady) {
    for (const o of myOffers) {
      if (o.to_collector_id !== myProfile.id || o.status !== "pending") continue;
      const who = profileById(o.from_collector_id);
      ev.push({ at: o.created_at, who, text: `${nameOf(who)} sent you a trade offer` });
    }
  }
  // Want-list matches join in with feature 9 (same builder).
  if (typeof notificationWantEvents === "function") ev.push(...notificationWantEvents());
  ev.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
  return ev.slice(0, 30);
}
function notificationsPanelHtml() {
  if (!myProfile || !notificationsReady) return "";
  const events = notificationEvents();
  const seenAt = myProfile.notifications_seen_at ? new Date(myProfile.notifications_seen_at).getTime() : 0;
  const isUnread = (e) => new Date(e.at).getTime() > seenAt;
  const unreadCount = events.filter(isUnread).length;
  const rows = events.map((e) => `<div class="notify-row${isUnread(e) ? " unread" : ""}">
      ${e.who ? avatarHtml(e.who) : ""}
      <span class="notify-text">${esc(e.text)}</span>
      <span class="notify-time">${esc(timeAgo(e.at))}</span>
    </div>`).join("");
  return `<div class="values-panel notify-panel">
    <p class="vp-tag">🔔 NOTIFICATIONS${unreadCount ? ` — ${unreadCount} NEW` : ""}</p>
    ${events.length ? rows : `<p class="vp-note">All quiet — likes, comments, followers, requests and messages will show up here.</p>`}
    ${unreadCount ? `<button type="button" class="btn btn-blue" data-action="notifications-seen">MARK ALL SEEN</button>` : ""}
  </div>`;
}
/* ---------- want list (queue #2, feature 9) ----------
   Books a member saves with status "wishlist" are books they want
   but do NOT own — they live in the WANT LIST panel on My Shelf,
   apart from the owned shelf. When another member shelves the same
   book (same normalised title, and the same issue number when both
   sides name one), the panel says so and the match also joins the
   Notifications panel via notificationWantEvents() below — the
   hook the Notifications build left open. Front-end matching over
   data already loaded; no database step. */
function wantTitleKey(title) {
  return String(title || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function wantIssueKey(issue) {
  const m = String(issue || "").match(/\d+/);
  return m ? String(Number(m[0])) : "";
}
function wantBooksMatch(want, candidate) {
  if (!wantTitleKey(want.title) || wantTitleKey(want.title) !== wantTitleKey(candidate.title)) return false;
  const wi = wantIssueKey(want.issue);
  const ci = wantIssueKey(candidate.issue);
  return !wi || !ci || wi === ci;
}
function myWantList() {
  return myComics.filter((c) => c.status === "wishlist");
}
function wantMatchesFor(want) {
  if (!myProfile) return [];
  return gallery.filter((c) =>
    c.collector_id !== myProfile.id
    && categoryOf(c) === categoryOf(want)
    && c.status !== "wishlist" && c.status !== "sold"
    && wantBooksMatch(want, c));
}
function notificationWantEvents() {
  if (!myProfile) return [];
  const ev = [];
  for (const want of myWantList()) {
    for (const match of wantMatchesFor(want)) {
      const who = profileById(match.collector_id);
      ev.push({
        at: match.created_at, who,
        text: `${who ? shownName(who) : "A member"} has ${`${match.title} ${match.issue}`.trim()} — it's on your want list`,
      });
    }
  }
  return ev.slice(0, 10);
}
function wantListPanelHtml() {
  if (!myProfile) return "";
  const wants = myWantList();
  if (!wants.length) {
    return `<div class="values-panel">
      <p class="vp-tag">🎯 WANT LIST</p>
      <p class="vp-note" style="margin-top:.4rem">Books you're hunting, kept apart from the shelf you own. Add one with Add a Book and set its status to <strong>Wishlist</strong> — when another member shelves a copy, you'll see it here and in your Notifications.</p>
    </div>`;
  }
  const rows = wants.map((w) => {
    const matches = wantMatchesFor(w);
    const owners = [...new Set(matches.map((m) => shownName(profileById(m.collector_id))).filter(Boolean))];
    const matchLine = matches.length
      ? `<span class="want-match hit">✓ A member has this — ${esc(owners.slice(0, 2).join(", "))}${owners.length > 2 ? ` and ${owners.length - 2} more` : ""}</span>`
      : `<span class="want-match">Not on a member's shelf yet</span>`;
    return `<div class="want-row">
      <span class="want-thumb">${pickThumbHtml(w)}</span>
      <span class="want-main"><span class="want-title">${esc(w.title)} ${esc(w.issue)}</span>${matchLine}</span>
    </div>`;
  }).join("");
  return `<div class="values-panel">
    <p class="vp-tag">🎯 WANT LIST — ${wants.length} BOOK${wants.length === 1 ? "" : "S"} YOU'RE HUNTING</p>
    ${rows}
  </div>`;
}
/* ---------- my stats (queue #2, feature 10) ----------
   A private stats panel on My Shelf for the signed-in member's
   OWN shelf: headline counts, their own paid/value totals, and
   bar breakdowns by publisher, cover type, top signers and
   status. Wishlist books are NOT owned, so every count and total
   here runs over the owned shelf only (status != wishlist); the
   BY STATUS breakdown covers all my books so the wishlist and
   sold rows still show. Everything is computed from data already
   loaded (myComics + myValues) — the values shown are the
   member's own private numbers, on their own shelf only, exactly
   like the values panel above it. No database step. */
const byCountDesc = (a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]));
function statRowsHtml(pairs, fillClass = "") {
  if (!pairs.length) return "";
  const max = Math.max(...pairs.map(([, n]) => n));
  return pairs.map(([label, n]) => `<div class="stat-row">
    <span class="stat-label">${esc(label)}</span>
    <span class="stat-bar"><span class="stat-fill ${fillClass}" style="width:${Math.max(4, Math.round((n / max) * 100))}%"></span></span>
    <span class="stat-count">${n}</span>
  </div>`).join("");
}
function statGroupHtml(title, pairs, fillClass = "") {
  if (!pairs.length) return "";
  return `<div class="stat-group"><p class="stat-group-title">${title}</p>${statRowsHtml(pairs, fillClass)}</div>`;
}
function myStatsPanelHtml() {
  if (!myProfile || !myComics.length) return "";
  const owned = myComics.filter((c) => c.status !== "wishlist");
  let paid = 0, value = 0;
  for (const c of owned) {
    if (categoryOf(c) === "cosplay") continue; // showcase-only: counts as items, never money
    const v = myValues.get(c.id);
    if (v) { paid += v.purchase_price_cents || 0; value += v.current_value_cents || 0; }
  }
  const countBy = (items, keyOf) => {
    const m = new Map();
    for (const it of items) {
      const k = keyOf(it);
      if (k) m.set(k, (m.get(k) || 0) + 1);
    }
    return [...m.entries()].sort(byCountDesc);
  };
  const byPublisher = countBy(owned, (c) => (c.publisher || "").trim() || "Publisher not listed");
  const typeCounts = new Map();
  for (const c of owned) for (const t of coverTypesOf(c)) typeCounts.set(t, (typeCounts.get(t) || 0) + 1);
  const byCoverType = [...typeCounts.entries()].sort(byCountDesc);
  const bySigners = countBy(owned, (c) => (c.signed_by || "").trim()).slice(0, 5);
  const STATUS_LABELS = { owned: "On my shelf", for_sale: "For sale", wishlist: "Wishlist", sold: "Sold" };
  const byStatus = countBy(myComics, (c) => STATUS_LABELS[c.status] || c.status);
  // By wing — only once the shelf actually spans more than one.
  const wingsPresent = WING_ORDER.filter((w) => owned.some((c) => categoryOf(c) === w));
  const byWing = wingsPresent.length > 1
    ? countBy(owned, (c) => `${wingOf(c).emoji} ${wingOf(c).name}`)
    : [];
  return `<div class="values-panel stats-panel">
    <p class="vp-tag">📊 MY STATS — PRIVATE, JUST FOR YOU</p>
    <div class="values-grid">
      <div><p class="num">${owned.length}</p><p class="cap">Items on your shelf</p></div>
      <div><p class="num">${esc(money(paid))}</p><p class="cap">Total paid</p></div>
      <div><p class="num blue">${esc(money(value))}</p><p class="cap">Current value</p></div>
    </div>
    <div class="values-grid" style="margin-top:.75rem">
      <div><p class="num">${owned.filter((c) => c.is_signed).length}</p><p class="cap">Signed</p></div>
      <div><p class="num">${owned.filter((c) => isGraded(c.grade)).length}</p><p class="cap">Graded</p></div>
      <div><p class="num">${owned.filter((c) => c.has_remark).length}</p><p class="cap">Remarqued</p></div>
    </div>
    <div class="values-grid" style="margin-top:.75rem">
      <div><p class="num">${owned.filter((c) => c.cover_url).length}</p><p class="cap">With cover art</p></div>
      <div><p class="num">${owned.filter((c) => c.has_coa).length}</p><p class="cap">With COA</p></div>
      <div><p class="num">${myComics.length - owned.length}</p><p class="cap">On your want list</p></div>
    </div>
    ${statGroupHtml("BY WING", byWing)}
    ${statGroupHtml("BY PUBLISHER", byPublisher)}
    ${statGroupHtml("BY COVER TYPE", byCoverType)}
    ${statGroupHtml("TOP SIGNERS", bySigners, "blue")}
    ${statGroupHtml("BY STATUS", byStatus)}
    <p class="vp-note">Counts and totals cover the items on your shelf — wishlist items aren't owned, so they only appear in BY STATUS and in your Want List above. Cosplay builds count as items but never carry prices or values, so they stay out of every money total.</p>
  </div>`;
}
/* Export your shelf (queue #2, feature 11): a CSV of the signed-in
   member's OWN books, built entirely client-side from data already
   on this device — their comics plus their own private comic_values
   rows. The asking price is included only where the book is listed
   for sale; purchase price and current value are the member's own
   private numbers leaving in their own file, never shown anywhere
   else. Fields are RFC 4180-escaped (quoted when they contain a
   comma, quote or newline; inner quotes doubled). */
function csvField(v) {
  const s = String(v ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function csvMoney(cents) {
  return cents === null || cents === undefined ? "" : (cents / 100).toFixed(2);
}
function exportShelfCsv() {
  if (!myProfile) return;
  if (!myComics.length) {
    setNotice("Your shelf is empty — add a book first, then export.");
    return;
  }
  const header = ["Title", "Issue", "Publisher", "Variant", "Grade", "Signed", "Signed by", "COA", "Remark", "Cover type", "Status", "Asking price (USD)", "Purchase price (USD)", "Current value (USD)"];
  const lines = [header.map(csvField).join(",")];
  for (const c of myComics) {
    const v = myValues.get(c.id);
    lines.push([
      c.title, c.issue, c.publisher, c.variant, c.grade,
      c.is_signed ? "Yes" : "No", c.signed_by || "",
      c.has_coa ? "Yes" : "No", c.has_remark ? "Yes" : "No",
      coverTypesOf(c).join("; "), c.status,
      c.status === "for_sale" ? csvMoney(c.asking_price_cents) : "",
      v ? csvMoney(v.purchase_price_cents) : "",
      v ? csvMoney(v.current_value_cents) : "",
    ].map(csvField).join(","));
  }
  const blob = new Blob(["\uFEFF" + lines.join("\r\n") + "\r\n"], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "my-shelf-export.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setNotice(`Exported ${myComics.length} book${myComics.length === 1 ? "" : "s"} to my-shelf-export.csv — it includes your private numbers, so keep the file somewhere private.`);
}
/* ---------------- collection import ----------------
   "Import your collection" (My Badge panel): a member brings the
   books they already track somewhere else — ANY other site, app or
   spreadsheet — without typing them one by one. Two ways in, both
   fully on-device: the file is read in the browser and the pasted
   text never leaves the page; the only thing saved is the book
   rows themselves, to the member's OWN shelf, through the same
   insert the Add a Book form and the Key Vault's WANT IT use.
   No logging into other sites, no scraping, no other-site
   passwords — file or paste only.

   The CSV reader is deliberately forgiving: comma, tab or
   semicolon delimiters; quoted cells; a BOM; header names matched
   loosely (case and spacing don't matter) against the shapes the
   big platforms export — League of Comic Geeks ("Series Name",
   "Publisher Name", "Release Date", "Price Paid", "Condition"),
   CLZ Comics ("Series", "Issue", "Variant Description",
   "Purchase Price", "Release Date"), Key Collector and plain
   spreadsheets — plus this site's own shelf export, which
   round-trips. A file with no recognisable header row is read
   loosely, cell by cell, and whatever it holds still lands in the
   preview for the member to check. Fields with no home in the
   schema are dropped, never invented: the comics table has NO
   year column, so a file's year is shown in the preview (it helps
   the member spot the right book) but is not stored; prices land
   ONLY in the private comic_values row, exactly like Add a Book. */
const IMPORT_CAP = 500;

function blankImportRow() {
  return {
    title: "", issue: "", publisher: "", year: "", grade: "",
    isSigned: false, signedBy: "", variant: "", priceCents: null,
    notes: "", hasCoa: false, hasRemark: false, coverType: "",
    status: "owned", dup: false, keep: true,
  };
}
function importHeaderKey(h) {
  return String(h ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function importTruthy(v) {
  return /^(y|yes|true|1|x|signed)$/i.test(String(v ?? "").trim());
}
function importGradeOf(raw) {
  // The shelf's grades are plain numbers ("9.8"), the same rule the
  // Add a Book form enforces. A cell with a plausible number in it
  // ("9.8", "CGC 9.8", "NM 9.8") keeps the number; a word-only
  // condition ("Near Mint") has no number to keep and is dropped.
  const m = String(raw ?? "").match(/(\d{1,2}(?:\.\d+)?)/);
  if (!m) return "";
  const n = parseFloat(m[1]);
  if (!Number.isFinite(n) || n < 0.5 || n > 10) return "";
  return n.toFixed(1);
}
function importYearOf(raw) {
  const m = String(raw ?? "").match(/(?:19|20)\d{2}/);
  return m ? m[0] : "";
}
/* Header synonyms per field, on normalised header names (lowercase,
   punctuation stripped). A column also matches when its name STARTS
   WITH a synonym, which is how "Purchase price (USD)" and
   "Release Date (US)" land. "Value" columns are never the price
   paid — bare "price" is the only risky synonym, and a "Cover
   Price" or "Current Value" header normalises to something else. */
const IMPORT_HEADER_FIELDS = [
  ["title", ["seriesname", "series", "title", "name", "comicname", "comic", "booktitle", "book", "seriestitle"]],
  ["fullTitle", ["fulltitle"]],
  ["issue", ["issue", "issuenumber", "issueno", "issuenum", "number"]],
  ["publisher", ["publisher", "publishername", "company"]],
  ["date", ["releasedate", "publicationdate", "coverdate", "publishdate", "released", "date", "year", "publicationyear"]],
  ["grade", ["grade", "condition", "mygrade", "comicgrade", "slabgrade", "cgcgrade", "grading", "rawgrade", "bookgrade"]],
  ["signed", ["signed", "issigned", "autographed", "signature", "hassignature"]],
  ["signedBy", ["signedby", "autographedby"]],
  ["variant", ["variantdescription", "variant", "variantname", "variantcover", "edition", "printing"]],
  ["price", ["purchaseprice", "pricepaid", "paid", "cost", "purchasecost", "boughtfor", "amountpaid", "price"]],
  ["notes", ["notes", "note", "mynotes", "comments", "comment", "personalnotes"]],
  ["coa", ["coa", "hascoa", "certificateofauthenticity"]],
  ["remark", ["remark", "hasremark", "remarqued"]],
  ["coverType", ["covertype", "covertypes"]],
  ["status", ["collectionstatus", "status", "listtype"]],
];
function mapImportHeaders(headerCells) {
  const keys = headerCells.map((cell) => importHeaderKey(cell));
  const map = {};
  let found = 0;
  // Exact names first, so a real "Title" column always beats a
  // "Book Value" that merely starts with a title synonym; then a
  // prefix pass for the dressed-up names ("Purchase price (USD)").
  for (const pass of [0, 1]) {
    keys.forEach((key, idx) => {
      if (!key || Object.values(map).includes(idx)) return;
      for (const [field, synonyms] of IMPORT_HEADER_FIELDS) {
        if (map[field] !== undefined) continue;
        const hit = pass === 0
          ? synonyms.some((s) => key === s)
          : synonyms.some((s) => s.length >= 4 && key.startsWith(s));
        if (hit) { map[field] = idx; found++; break; }
      }
    });
  }
  return found ? map : null;
}
/* One CSV table, however it was delimited: quotes, doubled quotes,
   commas inside quotes, CRLF, a BOM — the shapes real exports use. */
function parseCsvText(text, delim) {
  const rows = [];
  let row = [], cell = "", inQ = false;
  const s = String(text ?? "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      if (ch === '"') {
        if (s[i + 1] === '"') { cell += '"'; i++; }
        else inQ = false;
      } else cell += ch;
    } else if (ch === '"' && cell === "") {
      inQ = true;
    } else if (ch === delim) {
      row.push(cell); cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      rows.push(row); row = [];
    } else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((r) => r.some((c) => String(c).trim() !== ""));
}
/* Pull a "(year)" and a trailing "#300" out of a title string into
   the row, leaving the clean title behind. */
function splitImportTitle(text, book) {
  let t = String(text ?? "");
  const ym = t.match(/\((\d{4})\)/);
  if (ym && !book.year) { book.year = ym[1]; t = t.replace(ym[0], " "); }
  const im = t.match(/#\s*(\d+[a-zA-Z]?)\s*$/);
  if (im && !book.issue) { book.issue = `#${im[1]}`; t = t.slice(0, im.index); }
  return t.replace(/[\s,;|]+$/, "").replace(/\s+/g, " ").trim();
}
function importRowFromHeader(cells, map) {
  const get = (f) => (map[f] !== undefined ? String(cells[map[f]] ?? "").trim() : "");
  const book = blankImportRow();
  book.title = get("title");
  book.issue = get("issue");
  if (!book.issue && get("fullTitle")) {
    const m = get("fullTitle").match(/#\s*(\d+[a-zA-Z]?)\b/);
    if (m) book.issue = `#${m[1]}`;
  }
  if (!book.title && get("fullTitle")) book.title = splitImportTitle(get("fullTitle"), book);
  if (book.title && !book.issue) book.title = splitImportTitle(book.title, book);
  else book.title = book.title.replace(/\s+/g, " ").trim();
  book.publisher = get("publisher");
  book.year = importYearOf(get("date"));
  book.grade = importGradeOf(get("grade"));
  book.signedBy = get("signedBy");
  book.isSigned = importTruthy(get("signed")) || !!book.signedBy;
  book.variant = get("variant");
  const price = dollarsToCents(get("price"));
  book.priceCents = price !== null && price > 0 ? price : null;
  book.notes = get("notes");
  book.hasCoa = importTruthy(get("coa"));
  book.hasRemark = importTruthy(get("remark"));
  book.coverType = get("coverType");
  const st = get("status").toLowerCase();
  if (/wish|want/.test(st)) book.status = "wishlist";
  else if (/sold/.test(st)) book.status = "sold";
  return book;
}
/* No usable headers: read the row loosely, cell by cell — a year
   cell, a grade cell, a $ price cell and a bare issue number each
   find their home, and the longest text left over is the title. */
function importRowFromLooseCells(cells) {
  const book = blankImportRow();
  const texts = [];
  for (const rawCell of cells) {
    const c = String(rawCell ?? "").trim();
    if (!c) continue;
    if (/^(19|20)\d{2}$/.test(c) && !book.year) { book.year = c; continue; }
    if (/^\d{1,2}\.\d$/.test(c) && !book.grade) { book.grade = importGradeOf(c); continue; }
    if (/^\$[\d,]+(\.\d{1,2})?$/.test(c) && book.priceCents === null) { book.priceCents = dollarsToCents(c); continue; }
    if (/^#?\d{1,4}[a-zA-Z]?$/.test(c) && !book.issue) { book.issue = c; continue; }
    texts.push(c);
  }
  // Lists and exports put the title first: the first text cell is
  // the title, the next one (if any) the publisher.
  if (texts.length) book.title = splitImportTitle(texts[0], book);
  if (texts.length > 1 && !book.publisher) book.publisher = texts[1];
  return book;
}
function rowsFromCsvText(text) {
  const s = String(text ?? "");
  if (s.includes("\u0000")) {
    return { error: "That file doesn't look like a CSV list — if it came from Excel, save a copy as CSV (comma separated) and bring that one." };
  }
  if (!s.trim()) return { error: "That file is empty — check you saved the right one and try again." };
  const firstLine = s.slice(0, 4000).split(/\r?\n/, 1)[0];
  const count = (ch) => firstLine.split(ch).length - 1;
  const delim = count("\t") > count(",") && count("\t") >= count(";") ? "\t" : count(";") > count(",") ? ";" : ",";
  const table = parseCsvText(s, delim);
  if (!table.length) return { error: "No books could be read from that file — try the copy & paste way below instead." };
  const map = mapImportHeaders(table[0]);
  let books;
  if (map && map.title !== undefined) {
    books = table.slice(1).map((cells) => importRowFromHeader(cells, map));
  } else if (map) {
    // A header row exists but names no title column: skip it and
    // read the rest loosely rather than failing the whole file.
    books = table.slice(1).map((cells) => importRowFromLooseCells(cells));
  } else {
    books = table.map((cells) => importRowFromLooseCells(cells));
  }
  return { books };
}
/* One pasted line, forgiven as much as a line can be: bullets and
   list numbers stripped, "(1988)" read as the year, "CGC 9.8" as
   the grade, the word "signed" as signed, "#300" — or a trailing
   bare number — as the issue, and "Spawn | 1 | 1992 | Image" read
   as the separated list it is. */
function parseImportPasteLine(raw) {
  let line = String(raw ?? "").trim();
  if (!line) return null;
  line = line.replace(/^[\s•\-*·]+/, "").replace(/^\d{1,3}[.)]\s+/, "").trim();
  if (!line) return null;
  if ((line.match(/[|\t]/g) || []).length >= 2) {
    return importRowFromLooseCells(line.split(/[|\t]/).map((c) => c.trim()).filter(Boolean));
  }
  const book = blankImportRow();
  const ym = line.match(/\((\d{4})\)/);
  if (ym) { book.year = ym[1]; line = line.replace(ym[0], " "); }
  if (/\bsigned\b/i.test(line)) {
    book.isSigned = true;
    line = line.replace(/\(?\s*\bsigned\b\s*\)?/i, " ");
  }
  const gm = line.match(/(?:cgc|pgx|cbcs|graded?\s*:?)\s*(\d{1,2}\.\d)\b/i)
    || line.match(/\b(\d{1,2}\.\d)\s*(?:cgc|pgx|cbcs)\b/i)
    || line.match(/[\s,](\d{1,2}\.\d)\s*$/);
  if (gm) {
    const g = importGradeOf(gm[1]);
    if (g) { book.grade = g; line = line.replace(gm[0], " "); }
  }
  const im = line.match(/#\s*(\d+[a-zA-Z]?)\b/);
  if (im) { book.issue = `#${im[1]}`; line = line.replace(im[0], " "); }
  else {
    const tm = line.match(/[\s,]+(\d+[a-zA-Z]?)\s*$/);
    if (tm) { book.issue = tm[1]; line = line.slice(0, tm.index); }
  }
  book.title = line.replace(/[\s,;|–—-]+$/, "").replace(/\s+/g, " ").trim();
  return book.title ? book : null;
}
/* Shared landing for both routes: drop the unreadable rows, flag
   duplicates — against the member's OWN shelf (owned books; the
   Want List's own matcher, wantBooksMatch) and against earlier
   rows in the same list — cap the batch, and set the panel state. */
function finishImportRows(books) {
  const owned = myComics.filter((c) => c.status !== "wishlist");
  const seen = new Set();
  const rows = [];
  let unreadable = 0;
  for (const b of books) {
    if (!b.title) { unreadable++; continue; }
    const inList = wantIssueKey(b.issue) !== "" && seen.has(`${wantTitleKey(b.title)}|${wantIssueKey(b.issue)}`);
    seen.add(`${wantTitleKey(b.title)}|${wantIssueKey(b.issue)}`);
    b.dup = inList || owned.some((c) => wantBooksMatch(b, c));
    b.keep = !b.dup;
    rows.push(b);
  }
  const notes = [];
  if (rows.length > IMPORT_CAP) {
    notes.push(`That list is big — only the first ${IMPORT_CAP} books were loaded. Import those, then bring the rest.`);
    rows.length = IMPORT_CAP;
  }
  if (unreadable) notes.push(`${unreadable} line${unreadable === 1 ? "" : "s"} couldn't be read and ${unreadable === 1 ? "was" : "were"} left out.`);
  importNote = notes.join(" ");
  if (!rows.length) {
    importRows = null;
    importMsg = "No books could be read from that — check it's a list of your comics, or try the other way above.";
    return;
  }
  importRows = rows;
  importMsg = "";
}
function handleImportText(text) {
  const parsed = rowsFromCsvText(text);
  if (parsed.error) {
    importRows = null;
    importMsg = parsed.error;
    importNote = "";
    render();
    return;
  }
  finishImportRows(parsed.books);
  render();
}
async function onImportFile(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  importResult = "";
  try {
    const text = await file.text();
    importFileName = file.name || "";
    handleImportText(text);
  } catch {
    importRows = null;
    importMsg = "That file couldn't be read — try saving it again as a CSV and bringing it back.";
    render();
  }
}
function buildPastePreview() {
  const el = $("#import-paste");
  if (el) importPaste = el.value;
  importResult = "";
  importFileName = "";
  if (!importPaste.trim()) {
    importRows = null;
    importMsg = "Paste your list in the box first — one book per line.";
    render();
    return;
  }
  finishImportRows(importPaste.split(/\r?\n/).map(parseImportPasteLine).filter(Boolean));
  render();
}
function removeImportRow(idx) {
  if (!importRows) return;
  importRows.splice(idx, 1);
  if (!importRows.length) {
    importRows = null;
    importNote = "";
    importMsg = "List cleared — bring a file or paste your list whenever you're ready.";
  }
  render();
}
function importPayloadFor(r) {
  return {
    title: r.title, issue: r.issue, publisher: r.publisher,
    variant: r.variant, grade: r.grade,
    is_signed: r.isSigned, signed_by: r.isSigned ? r.signedBy : "",
    has_coa: r.hasCoa, has_remark: r.hasRemark, cover_type: r.coverType,
    status: r.status, asking_price_cents: null,
    payment_methods: "", payment_other: "", open_to_trades: false,
    cover_color: pickTileColor(),
  };
}
async function insertOneImportRow(r) {
  let payload = importPayloadFor(r);
  for (let attempt = 0; attempt < OPTIONAL_COMIC_COLUMNS.length + 1; attempt++) {
    const res = await sb.from("comics").insert({ ...payload, collector_id: myProfile.id }).select("id").single();
    if (!res.error) return res.data.id;
    const missing = missingColumnOf(res.error, payload);
    if (!missing || !(missing in payload)) return null;
    const { [missing]: _dropped, ...rest } = payload;
    payload = rest;
  }
  return null;
}
async function runImport() {
  if (busy || !importRows) return;
  const rows = importRows.filter((r) => r.keep);
  if (!rows.length) return;
  busy = true;
  try {
    let imported = 0, failed = 0, valuesMissed = 0;
    const skippedDups = importRows.filter((r) => r.dup && !r.keep).length;
    for (let start = 0; start < rows.length; start += 50) {
      const chunk = rows.slice(start, start + 50);
      let payloads = chunk.map(importPayloadFor);
      let ids = null;
      for (let attempt = 0; attempt < OPTIONAL_COMIC_COLUMNS.length + 1; attempt++) {
        const res = await sb.from("comics").insert(payloads.map((p) => ({ ...p, collector_id: myProfile.id }))).select("id");
        if (!res.error) { ids = (res.data || []).map((d) => d.id); break; }
        const missing = missingColumnOf(res.error, payloads[0]);
        if (!missing) break;
        payloads = payloads.map((p) => { const { [missing]: _d, ...rest } = p; return rest; });
      }
      if (!ids || ids.length !== chunk.length) {
        // Salvage the chunk row by row, so one bad row can't sink
        // the fifty around it.
        for (const r of chunk) {
          const id = await insertOneImportRow(r);
          if (!id) { failed++; continue; }
          imported++;
          if ((r.priceCents !== null || r.notes) && await saveImportValues(id, r)) valuesMissed++;
        }
        continue;
      }
      const valueRows = [];
      chunk.forEach((r, i) => {
        if (r.priceCents !== null || r.notes) {
          valueRows.push({
            comic_id: ids[i], purchase_price_cents: r.priceCents,
            current_value_cents: null, purchase_date: null, source: "", notes: r.notes || "",
          });
        }
      });
      if (valueRows.length) {
        const { error: vErr } = await sb.from("comic_values").upsert(valueRows, { onConflict: "comic_id" });
        if (vErr) valuesMissed += valueRows.length;
      }
      imported += chunk.length;
    }
    importResult = `Imported ${imported} book${imported === 1 ? "" : "s"}${skippedDups ? `, skipped ${skippedDups} duplicate${skippedDups === 1 ? "" : "s"}` : ""}.`
      + (failed ? ` ${failed} couldn't be saved — try ${failed === 1 ? "it" : "those"} one at a time with Add a Book.` : "")
      + (valuesMissed ? " Some prices couldn't be stored — the books are on your shelf; add the price from the book's page." : "");
    importRows = null;
    importPaste = "";
    importMsg = "";
    importNote = "";
    importFileName = "";
    setNotice(importResult);
    await refreshAll();
    render();
  } catch (ex) {
    importMsg = ex.message || "The import didn't finish — check your connection and try again.";
    render();
  } finally {
    busy = false;
  }
}
async function saveImportValues(comicId, r) {
  const { error } = await sb.from("comic_values").upsert({
    comic_id: comicId, purchase_price_cents: r.priceCents,
    current_value_cents: null, purchase_date: null, source: "", notes: r.notes || "",
  }, { onConflict: "comic_id" });
  return !!error;
}
function importPreviewHtml() {
  const rows = importRows;
  const keepCount = rows.filter((r) => r.keep).length;
  const dupCount = rows.filter((r) => r.dup).length;
  const list = rows.map((r, i) => {
    const meta = [
      r.publisher, r.year,
      r.grade ? `Grade ${r.grade}` : "",
      r.isSigned ? "Signed" : "",
      r.priceCents !== null ? `Paid ${money(r.priceCents)}` : "",
      r.status === "wishlist" ? "Want list" : "",
    ].filter(Boolean).join(" • ");
    return `<div class="import-row${r.dup ? " is-dup" : ""}">
      <label class="check import-keep"><input type="checkbox" data-import-keep="${i}" ${r.keep ? "checked" : ""} aria-label="Import ${esc(r.title)} ${esc(r.issue)}" /></label>
      <div class="grow">
        <p class="import-title">${esc(r.title)}${r.issue ? ` ${esc(r.issue)}` : ""}</p>
        ${meta ? `<p class="import-meta">${esc(meta)}</p>` : ""}
        ${r.dup ? `<p class="import-meta import-dup-note">Already on your shelf — skipped unless you tick it.</p>` : ""}
      </div>
      <button type="button" class="btn btn-ghost import-x" data-action="import-remove" data-idx="${i}" aria-label="Take ${esc(r.title)} off this list">✕</button>
    </div>`;
  }).join("");
  return `<div class="import-preview">
    <p class="import-summary">${rows.length} book${rows.length === 1 ? "" : "s"} ready${importFileName ? ` from ${esc(importFileName)}` : ""} — ${keepCount} will be imported${dupCount ? `, ${dupCount} already on your shelf` : ""}. Untick a book or tap ✕ to leave it out.</p>
    <div class="import-list">${list}</div>
    <div class="row-actions">
      <button type="button" class="btn btn-pink" data-action="import-confirm" ${keepCount ? "" : "disabled"}>IMPORT ${keepCount} BOOK${keepCount === 1 ? "" : "S"}</button>
      <button type="button" class="btn btn-ghost" data-action="import-cancel">START OVER</button>
    </div>
  </div>`;
}
function importPanelHtml() {
  if (!myProfile) return "";
  return `<div class="values-panel">
    <p class="vp-tag">📥 IMPORT YOUR COLLECTION</p>
    <p class="vp-note" style="margin-top:.4rem">Moving your books over from another site or app? Do it all at once — nothing is added until you check the list and tap IMPORT. Imported books arrive with a plain tile; add your cover photos any time from each book's page.</p>
    <p class="import-steps-title">WAY 1 — BRING YOUR FILE</p>
    <ol class="import-steps">
      <li>Open the site or app where your books are now.</li>
      <li>Look for <strong>Export</strong>, <strong>Download</strong>, or <strong>Backup</strong> in its menu or settings.</li>
      <li>Save the <strong>CSV</strong> file it gives you.</li>
      <li>Come back here and tap <strong>CHOOSE FILE</strong>.</li>
      <li>Check the list, then tap <strong>IMPORT</strong>.</li>
    </ol>
    <div class="row-actions" style="margin-top:.5rem">
      <button type="button" class="btn btn-pink" data-action="import-pick">CHOOSE FILE</button>
      <input type="file" id="import-file" class="photo-input" accept=".csv,.txt,.tsv,text/csv,text/plain" aria-label="Choose your collection file" />
    </div>
    <p class="import-steps-title" style="margin-top:1rem">WAY 2 — COPY &amp; PASTE</p>
    <ol class="import-steps">
      <li>Open your collection on the other site.</li>
      <li>Copy the list of your books.</li>
      <li>Paste it in the box below.</li>
      <li>Tap <strong>BUILD MY LIST</strong>, check it, then <strong>IMPORT</strong>.</li>
    </ol>
    <div class="field" style="margin-top:.6rem"><label class="label" for="import-paste">Paste your list — one book per line</label>
      <textarea class="input" id="import-paste" rows="4" placeholder="Amazing Spider-Man #300&#10;New Mutants 98&#10;Saga #12 (2012)">${esc(importPaste)}</textarea></div>
    <div class="row-actions" style="margin-top:.4rem">
      <button type="button" class="btn btn-blue" data-action="import-paste-go">BUILD MY LIST</button>
    </div>
    ${importMsg ? `<p class="form-error" role="alert">${esc(importMsg)}</p>` : ""}
    ${importNote ? `<p class="vp-note">${esc(importNote)}</p>` : ""}
    ${importRows ? importPreviewHtml() : ""}
    ${importResult ? `<p class="import-result">${esc(importResult)}</p>` : ""}
  </div>`;
}
function wireImport() {
  const fileEl = $("#import-file");
  if (fileEl) fileEl.addEventListener("change", onImportFile);
  const pasteEl = $("#import-paste");
  if (pasteEl) pasteEl.addEventListener("input", (e) => { importPaste = e.target.value; });
  document.querySelectorAll("[data-import-keep]").forEach((el) => {
    el.addEventListener("change", () => {
      const row = importRows && importRows[Number(el.dataset.importKeep)];
      if (row) { row.keep = el.checked; render(); }
    });
  });
}

async function markNotificationsSeen() {
  if (!myProfile || !notificationsReady || busy) return;
  busy = true;
  try {
    const nowIso = new Date().toISOString();
    const { error } = await sb.from("collectors")
      .update({ notifications_seen_at: nowIso }).eq("id", myProfile.id);
    if (error) throw error;
    myProfile.notifications_seen_at = nowIso;
    render();
  } catch (ex) {
    setNotice(ex.message || "That didn't save — try again.");
  } finally {
    busy = false;
  }
}
function viewShelfHtml() {
  if (!user) {
    return `<section class="block"><div class="center-note">
      <p class="big">SIGN IN TO SEE YOUR SHELF</p>
      <p>Your shelf is where your books and your private numbers live.</p>
      <button type="button" class="btn btn-pink" data-action="open-auth" data-mode="signin">SIGN IN</button>
      <button type="button" class="btn btn-blue" data-action="open-auth" data-mode="join">JOIN THE COMMUNITY</button>
    </div></section>`;
  }
  if (!myProfile) {
    return `<section class="block"><div class="center-note">
      <p class="big">ONE MORE STEP — YOUR COLLECTOR PROFILE</p>
      <p>You're signed in. Now pick the name and handle your shelf will live under.</p>
      <button type="button" class="btn btn-pink" data-action="create-profile">CREATE MY PROFILE</button>
    </div></section>`;
  }
  const p = myProfile;
  let totalPaid = 0, totalValue = 0;
  for (const c of myComics) {
    if (categoryOf(c) === "cosplay") continue; // showcase-only: never money, even defensively
    const v = myValues.get(c.id);
    if (v) { totalPaid += v.purchase_price_cents || 0; totalValue += v.current_value_cents || 0; }
  }
  // Per-wing private totals, in the same panel and the same
  // speech-bubble style as the combined numbers — shown only when
  // the shelf actually spans more than one wing, and only ever
  // here, on the owner's own shelf. A cosplay row counts costumes
  // and shows no money at all: the corner is a showcase.
  const wingTotals = WING_ORDER.map((w) => {
    const items = myComics.filter((c) => categoryOf(c) === w);
    let paid = 0, value = 0;
    if (w !== "cosplay") {
      for (const c of items) {
        const v = myValues.get(c.id);
        if (v) { paid += v.purchase_price_cents || 0; value += v.current_value_cents || 0; }
      }
    }
    return { w, n: items.length, paid, value };
  }).filter((t) => t.n > 0);
  const wingTotalsHtml = wingTotals.length > 1 ? wingTotals.map((t) => `
      <p class="stat-group-title" style="margin-top:.85rem">${WINGS[t.w].emoji} ${WINGS[t.w].hall}</p>
      <div class="values-grid">
        <div><p class="num">${t.n}</p><p class="cap">${WINGS[t.w].itemsNoun}</p></div>
        ${t.w === "cosplay"
          ? `<div><p class="num">—</p><p class="cap">Showcase only</p></div>
        <div><p class="num">—</p><p class="cap">No values, ever</p></div>`
          : `<div><p class="num">${esc(money(t.paid))}</p><p class="cap">Total paid</p></div>
        <div><p class="num blue">${esc(money(t.value))}</p><p class="cap">Current value</p></div>`}
      </div>`).join("") : "";
  const shelfWingItems = myComics.filter((c) => categoryOf(c) === wingScope);
  const shelfW = WINGS[wingScope];
  const shelfChips = [
    ["all", `All ${shelfW.itemsNoun.toLowerCase()} (${shelfWingItems.length})`],
    ["covers", `With cover art (${shelfWingItems.filter((c) => c.cover_url).length})`],
    ...(wingScope !== "cosplay" ? [["signed", "Signed"], ["remarqued", "Remarqued"]] : []),
    ...(wingScope !== "cosplay" && wingScope !== "figures" ? [["graded", "Graded"]] : []),
    ...(MARKET_OPEN ? [["for_sale", "For sale"]] : []),
  ];
  const shelfBooks = filteredShelf();
  const shelfCard = (c) => {
    const v = myValues.get(c.id);
    return `<article class="card">
      <button type="button" class="cover-btn" data-action="edit-book" data-id="${c.id}" aria-label="Open ${esc(c.title)} ${esc(c.issue)} on your shelf">${coverHtml(c)}</button>
      <div class="card-body">
        <p class="title">${esc(c.title)} ${esc(c.issue)}</p>
        ${wingMetaLineHtml(c)}
        ${v && v.current_value_cents != null && categoryOf(c) !== "cosplay" ? `<p class="worth">${esc(money(v.current_value_cents))}</p>` : ""}
        ${likeButtonHtml(c)}
        ${MARKET_OPEN && c.status === "for_sale" && c.asking_price_cents != null ? `<p class="forsale">LISTED — ${esc(money(c.asking_price_cents))}</p>` : ""}
        ${c.status === "sold" ? `<p class="sold-tag">SOLD</p>` : ""}
      </div>
    </article>`;
  };
  // One wing at a time: the tab bar above scopes the grid to
  // the wing the member is standing in.
  const shelfGridHtml = !shelfBooks.length
    ? (shelfSearch || shelfFilter !== "all"
      ? `<p class="empty">No ${shelfW.itemsNoun.toLowerCase()} match that search. Try a different title or clear the filters.</p>`
      : `<p class="empty">Nothing in ${shelfW.hallName} yet — add your first ${shelfW.itemNoun} with the button above.</p>`)
    : `<div class="grid">${shelfBooks.map(shelfCard).join("")}</div>`;
  return `<section class="block">
    <div class="shelf-head">
      ${avatarHtml(p, "lg")}
      <div class="grow">
        <h2>MY BADGE — ${esc(shownName(p).toUpperCase())}</h2>
        <p class="handle-line">@${esc(p.handle)}${p.city ? ` • ${esc(p.city)}` : ""}</p>
      </div>
      <div class="row-actions" style="margin-top:0">
        <button type="button" class="btn btn-ghost" data-action="edit-profile">EDIT PROFILE</button>
        <button type="button" class="btn btn-pink" data-action="add-book">+ ADD A BOOK</button>
      </div>
    </div>
    <div class="values-panel">
      <p class="vp-tag">${p.show_values_publicly ? "YOUR NUMBERS — VALUES SHARED BY YOUR CHOICE" : "PRIVATE — ONLY ON YOUR SHELF"}</p>
      <div class="values-grid">
        <div><p class="num">${myComics.length}</p><p class="cap">Items</p></div>
        <div><p class="num">${esc(money(totalPaid))}</p><p class="cap">Total paid</p></div>
        <div><p class="num blue">${esc(money(totalValue))}</p><p class="cap">Current value</p></div>
      </div>
      ${wingTotalsHtml}
      <p class="vp-note">${p.show_values_publicly
        ? "You've chosen to show each book's current value — and this shelf total — in the gallery and on your public profile. What you paid still never leaves this shelf."
        : "Your prices and values never appear in the gallery or on your public profile. Only you see them, here."}</p>
      <button type="button" class="btn ${p.show_values_publicly ? "btn-ghost" : "btn-blue"}" data-action="toggle-values" aria-pressed="${p.show_values_publicly}">
        ${p.show_values_publicly ? "MAKE MY VALUES PRIVATE AGAIN" : "MAKE MY VALUES PUBLIC"}
      </button>
      ${myComics.length ? `<div class="row-actions"><button type="button" class="btn btn-ghost" data-action="export-shelf">⬇ EXPORT MY SHELF (CSV)</button></div>` : ""}
    </div>
    ${notificationsPanelHtml()}
    ${wantListPanelHtml()}
    ${myStatsPanelHtml()}
    ${MARKET_OPEN ? payoutsPanelHtml(p) : ""}
    ${friendsFollowingPanelHtml(p)}
    ${barcodePanelHtml(p)}
    ${importPanelHtml()}
    ${myComics.length ? `
    ${wingTabBarHtml(wingCountsOf(myComics))}
    <div class="toolbar">
      <label class="sr-only" for="shelf-search" style="position:absolute;left:-9999px">Search your shelf</label>
      <input id="shelf-search" class="input grow" type="search" placeholder="Search your titles, variants, publishers…" value="${esc(shelfSearch)}" />
    </div>
    <div class="filter-row" role="group" aria-label="Filter your shelf">
      ${shelfChips.map(([k, label]) => `<button type="button" class="chip" data-action="shelf-filter" data-filter="${k}" aria-pressed="${shelfFilter === k}">${esc(label)}</button>`).join("")}
    </div>
    ${shelfGridHtml}` : `
    <div class="first-book">
      <p class="fb-big">Your shelf is empty, collector.</p>
      <p class="fb-line">Every legend starts with one book.</p>
      <button type="button" class="btn btn-pink" data-action="add-book">ADD YOUR FIRST BOOK</button>
    </div>`}
  </section>`;
}

/* ---------------- admin (founder only) ----------------
   The ADMIN view is rendered only when myProfile.is_founder — the
   nav tab doesn't exist for anyone else, render() bounces a direct
   attempt back to the gallery, and the database enforces the real
   boundary (reports are founder-read-only; is_featured moves only
   for the founder). Everything here is counts and activity — no
   member's private values are ever shown, the founder's included. */
function bookCountsByCollector() {
  const counts = new Map();
  for (const c of gallery) {
    const cur = counts.get(c.collector_id) || { books: 0, signed: 0 };
    cur.books += 1; if (c.is_signed) cur.signed += 1;
    counts.set(c.collector_id, cur);
  }
  return counts;
}
function adminRowHtml(thumbHtml, nameHtml, metaHtml, actionsHtml) {
  return `<div class="admin-row">
    ${thumbHtml}
    <span class="pick-name">${nameHtml}${metaHtml ? `<span class="admin-meta">${metaHtml}</span>` : ""}</span>
    ${actionsHtml || ""}
  </div>`;
}
function adminReportRowHtml(r) {
  const reporter = profileById(r.reporter_id);
  let targetHtml = "";
  if (r.target_type === "book") {
    const b = gallery.find((c) => c.id === r.target_id);
    targetHtml = b
      ? `Book: <strong>${esc(b.title)} ${esc(b.issue)}</strong> — on ${esc(shownOwnerName(b))}'s shelf`
      : `Book: a book that is no longer on the shelves`;
  } else {
    const m = profileById(r.target_id);
    targetHtml = m
      ? `Member: <strong>${esc(shownName(m))}</strong> (@${esc(m.handle)})`
      : `Member: a member who is no longer here`;
  }
  return `<div class="report-row">
    <p class="report-target">${targetHtml}</p>
    ${r.reason ? `<p class="report-reason">“${esc(r.reason)}”</p>` : `<p class="report-reason">(no reason given)</p>`}
    <p class="admin-meta">Reported by ${reporter ? `${esc(shownName(reporter))} (@${esc(reporter.handle)})` : "a member"} • ${esc(prettyDate(r.created_at))}</p>
    <div class="row-actions">
      <button type="button" class="btn btn-blue btn-sm" data-action="report-resolve" data-id="${r.id}">MARK RESOLVED</button>
      <button type="button" class="btn btn-ghost btn-sm" data-action="report-dismiss" data-id="${r.id}">DISMISS</button>
    </div>
  </div>`;
}
function viewAdminHtml() {
  if (!myProfile?.is_founder) {
    return `<section class="block"><p class="empty">Nothing here.</p></section>`;
  }
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const signed = gallery.filter((c) => c.is_signed).length;
  const covers = gallery.filter((c) => c.cover_url).length;
  const joinsWeek = profiles.filter((p) => new Date(p.created_at).getTime() >= weekAgo).length;
  const booksWeek = gallery.filter((c) => new Date(c.created_at).getTime() >= weekAgo).length;
  const counts = bookCountsByCollector();
  const latestJoins = [...profiles]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10);
  const latestBooks = gallery.slice(0, 10);
  const featuredBooks = gallery.filter((c) => c.is_featured);
  const featuredMembers = profiles.filter((p) => p.is_featured);
  const q = adminBookQuery.trim().toLowerCase();
  const pickBooks = gallery
    .filter((c) => !c.is_featured)
    .filter((c) => !q || (c.title || "").toLowerCase().includes(q)
      || (c.issue || "").toLowerCase().includes(q)
      || (c.collector_name || "").toLowerCase().includes(q)
      || (shownOwnerName(c) || "").toLowerCase().includes(q)
      || (c.collector_handle || "").toLowerCase().includes(q))
    .slice(0, 8);
  const pickMembers = profiles.filter((p) => !p.is_featured);
  return `<section class="block">
    <h2 class="view-title neon-text">ADMIN</h2>
    <p class="view-sub">Founder only — this page, and everything on it, exists just for you.</p>

    <div class="values-panel">
      <p class="vp-tag">OVERVIEW</p>
      <div class="values-grid">
        <div><p class="num">${profiles.length}</p><p class="cap">Members</p></div>
        <div><p class="num">${gallery.length}</p><p class="cap">Books shelved</p></div>
        <div><p class="num">${signed}</p><p class="cap">Signed</p></div>
      </div>
      <div class="values-grid" style="margin-top:.75rem">
        <div><p class="num">${covers}</p><p class="cap">With cover art</p></div>
        <div><p class="num blue">${joinsWeek}</p><p class="cap">Joined in the last 7 days</p></div>
        <div><p class="num blue">${booksWeek}</p><p class="cap">Books added in the last 7 days</p></div>
      </div>
    </div>

    <h3 class="sub-title">REPORTS</h3>
    ${adminReady
      ? (myReports.length
          ? myReports.map(adminReportRowHtml).join("")
          : `<p class="empty" style="padding:1.5rem 0">No reports — all quiet.</p>`)
      : `<p class="empty" style="padding:1.5rem 0">Reports are being switched on — check back shortly.</p>`}

    <h3 class="sub-title">BARCODE SHIRT REQUESTS</h3>
    ${shirtRequestsReady
      ? (allShirtRequests.length
          ? allShirtRequests.map((r) => {
              const p = profileById(r.collector_id);
              return adminRowHtml(p ? avatarHtml(p) : "",
                `${esc(r.design)}`,
                `@${esc(r.handle)} • ${esc(orderDateLabel(r.created_at))}`,
                p ? `<button type="button" class="btn btn-ghost btn-sm" data-action="goto-profile" data-id="${p.id}">VIEW SHELF</button>` : "");
            }).join("")
          : `<p class="empty" style="padding:1.5rem 0">No barcode shirt requests yet.</p>`)
      : `<p class="empty" style="padding:1.5rem 0">Barcode shirt requests are being switched on — check back shortly.</p>`}

    <h3 class="sub-title">CONTACT MESSAGES</h3>
    ${contactReady
      ? (contactMessages.length
          ? contactMessages.map((m) => {
              const p = m.collector_id ? profileById(m.collector_id) : null;
              return `<div class="report-row">
                <p class="report-target"><strong>${esc(m.name)}</strong> — ${esc(m.email)}${p ? ` • Member: ${esc(shownName(p))} (@${esc(p.handle)})` : ""}</p>
                <p class="report-reason">“${esc(m.message)}”</p>
                <p class="admin-meta">${esc(orderDateLabel(m.created_at))}</p>
              </div>`;
            }).join("")
          : `<p class="empty" style="padding:1.5rem 0">No contact messages yet.</p>`)
      : `<p class="empty" style="padding:1.5rem 0">Contact messages are being switched on — check back shortly.</p>`}

    <h3 class="sub-title">FEATURED ON THE FRONT PAGE</h3>
    ${featuredBooks.length || featuredMembers.length ? `
      ${featuredBooks.map((c) => adminRowHtml(pickThumbHtml(c),
        `${esc(c.title)} ${esc(c.issue)}`,
        `Book • ${esc(shownOwnerName(c))}`,
        `<button type="button" class="btn btn-ghost btn-sm" data-action="admin-unfeature-book" data-id="${c.id}">UNFEATURE</button>`)).join("")}
      ${featuredMembers.map((p) => adminRowHtml(avatarHtml(p),
        `${esc(shownName(p))}`,
        `Member • @${esc(p.handle)}`,
        `<button type="button" class="btn btn-ghost btn-sm" data-action="admin-unfeature-member" data-id="${p.id}">UNFEATURE</button>`)).join("")}`
      : `<p class="empty" style="padding:1.5rem 0">Nothing featured yet — pick a book or a member below and it goes on the front page for everyone.</p>`}

    <h3 class="sub-title">FEATURE A BOOK</h3>
    <div class="toolbar">
      <label class="sr-only" for="admin-book-search" style="position:absolute;left:-9999px">Search books to feature</label>
      <input id="admin-book-search" class="input grow" type="search" placeholder="Search every shelf — title, issue, collector…" value="${esc(adminBookQuery)}" />
    </div>
    ${pickBooks.length
      ? pickBooks.map((c) => adminRowHtml(pickThumbHtml(c),
          `${esc(c.title)} ${esc(c.issue)}`,
          `${esc(shownOwnerName(c))} • ${esc(prettyDate(c.created_at))}`,
          `<button type="button" class="btn btn-pink btn-sm" data-action="admin-feature-book" data-id="${c.id}">FEATURE</button>`)).join("")
      : `<p class="empty" style="padding:1rem 0">No unfeatured books match that search.</p>`}

    <h3 class="sub-title">FEATURE A MEMBER</h3>
    ${pickMembers.length
      ? pickMembers.map((p) => adminRowHtml(avatarHtml(p),
          `${esc(shownName(p))}`,
          `@${esc(p.handle)} • ${(counts.get(p.id) || { books: 0 }).books} books`,
          `<button type="button" class="btn btn-pink btn-sm" data-action="admin-feature-member" data-id="${p.id}">FEATURE</button>`)).join("")
      : `<p class="empty" style="padding:1rem 0">Every member is featured already.</p>`}

    <h3 class="sub-title">NEW JOINS</h3>
    ${latestJoins.map((p) => adminRowHtml(avatarHtml(p),
      `${esc(shownName(p))}`,
      `@${esc(p.handle)} • Joined ${esc(prettyDate(p.created_at))} • ${(counts.get(p.id) || { books: 0 }).books} books`,
      `<button type="button" class="btn btn-ghost btn-sm" data-action="goto-profile" data-id="${p.id}">VIEW</button>`)).join("")}

    <h3 class="sub-title">LATEST BOOKS</h3>
    ${latestBooks.length
      ? latestBooks.map((c) => adminRowHtml(pickThumbHtml(c),
          `${esc(c.title)} ${esc(c.issue)}`,
          `${esc(shownOwnerName(c))} (@${esc(c.collector_handle)}) • ${esc(prettyDate(c.created_at))}`,
          `<button type="button" class="btn btn-ghost btn-sm" data-action="open-detail" data-id="${c.id}">VIEW</button>`)).join("")
      : `<p class="empty" style="padding:1rem 0">No books yet.</p>`}

    ${adminPollsHtml()}
  </section>`;
}
/* Founder poll tools (feature 6): create a poll (question + 2–4
   choices, each a label and/or a book from the founder's own shelf)
   and close/reopen polls. RLS enforces founder-only; this section
   also hides entirely until add-polls.sql runs. */
function adminPollsHtml() {
  if (!pollsReady) return "";
  const bookChoices = myComics
    .map((c) => `<option value="${c.id}">${esc(`${c.title} ${c.issue}`.trim())}</option>`)
    .join("");
  const optionRow = (i) => `<div class="poll-form-row">
      <input id="poll-opt-label-${i}" class="input grow" type="text" maxlength="120" placeholder="Choice ${i + 1} label (optional if you pick a book)" />
      <select id="poll-opt-book-${i}" class="input" aria-label="Choice ${i + 1} book"><option value="">No book</option>${bookChoices}</select>
    </div>`;
  const list = allPolls.slice(0, 5).map((p) => {
    const n = pollVoteCount(p.id);
    return adminRowHtml("",
      `${esc(p.question)}`,
      `${p.is_active ? "ACTIVE" : "Closed"} • ${n} vote${n === 1 ? "" : "s"} • ${esc(prettyDate(p.created_at))}`,
      `<button type="button" class="btn ${p.is_active ? "btn-ghost" : "btn-blue"} btn-sm" data-action="poll-toggle" data-id="${p.id}">${p.is_active ? "CLOSE" : "REOPEN"}</button>`);
  }).join("");
  return `<h3 class="sub-title">POLLS</h3>
    <div class="poll-form">
      <input id="poll-question" class="input grow" type="text" maxlength="200" placeholder="Ask the community a question…" aria-label="Poll question" />
      ${[0, 1, 2, 3].map(optionRow).join("")}
      <button type="button" class="btn btn-pink" data-action="poll-create">START POLL</button>
      <p class="view-sub">Each choice takes a label, a book from your shelf, or both. The newest ACTIVE poll shows on the front page.</p>
    </div>
    ${list || `<p class="empty" style="padding:1rem 0">No polls yet — start the first one above.</p>`}`;
}
async function createPoll() {
  if (!pollsReady || !myProfile?.is_founder || busy) return;
  const question = (document.getElementById("poll-question")?.value || "").trim();
  if (!question) { setNotice("Type the poll question first."); return; }
  const opts = [];
  for (let i = 0; i < 4; i++) {
    const label = (document.getElementById(`poll-opt-label-${i}`)?.value || "").trim();
    const comicId = document.getElementById(`poll-opt-book-${i}`)?.value || "";
    if (label || comicId) opts.push({ label, comic_id: comicId || null, sort: opts.length });
  }
  if (opts.length < 2) { setNotice("Give the poll at least two choices."); return; }
  busy = true;
  try {
    const pollId = crypto.randomUUID();
    const { error } = await sb.from("polls").insert({
      id: pollId, question, created_by: myProfile.id, is_active: true,
    });
    if (error) throw error;
    const rows = opts.map((o) => ({ id: crypto.randomUUID(), poll_id: pollId, ...o }));
    const { error: oErr } = await sb.from("poll_options").insert(rows);
    if (oErr) throw oErr;
    allPolls.unshift({
      id: pollId, question, created_by: myProfile.id, is_active: true,
      created_at: new Date().toISOString(),
    });
    allPollOptions.push(...rows);
    setNotice("Poll started — it's live on the front page.");
    render();
  } catch (ex) {
    setNotice(ex.message || "The poll didn't start — try again.");
  } finally {
    busy = false;
  }
}
async function togglePoll(pollId) {
  if (!pollsReady || !myProfile?.is_founder || busy) return;
  const poll = allPolls.find((p) => p.id === pollId);
  if (!poll) return;
  busy = true;
  try {
    const next = !poll.is_active;
    const { error } = await sb.from("polls").update({ is_active: next }).eq("id", pollId);
    if (error) throw error;
    poll.is_active = next;
    setNotice(next ? "Poll reopened — it's on the front page." : "Poll closed.");
    render();
  } catch (ex) {
    setNotice(ex.message || "That didn't stick — try again.");
  } finally {
    busy = false;
  }
}
async function setFeatured(kind, id, value) {
  const table = kind === "book" ? "comics" : "collectors";
  const { error } = await sb.from(table).update({ is_featured: value }).eq("id", id);
  if (error) {
    setNotice("That didn't save — featuring switches on once the latest site update reaches the database.");
    return;
  }
  try { await refreshAll(); } catch { /* keep current data */ }
  render();
}
async function resolveReport(id, status) {
  const { error } = await sb.from("reports")
    .update({ status, resolved_at: new Date().toISOString() })
    .eq("id", id);
  if (error) {
    setNotice("That didn't save — try again in a moment.");
    return;
  }
  myReports = myReports.filter((r) => r.id !== id);
  setNotice(status === "resolved" ? "Report marked resolved." : "Report dismissed.");
  render();
}
/* ---------------- reports (members flag things for the founder) ------- */
function openReportModal(targetType, targetId, label) {
  if (!user || !myProfile) { openAuth("join"); return; }
  openModal(`
    ${modalHead("REPORT")}
    <p class="form-note">Tell The Founder what's wrong with ${esc(label)}. Only The Founder sees reports.</p>
    <form id="report-form">
      <div class="field"><label class="label" for="report-reason">Reason</label>
        <textarea class="input" id="report-reason" rows="3" maxlength="500" placeholder="What's the problem?"></textarea></div>
      <div class="row-actions"><button type="submit" class="btn btn-pink">SEND REPORT</button></div>
    </form>`);
  $("#report-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const reason = $("#report-reason").value.trim();
    const { error } = await sb.from("reports").insert({
      reporter_id: myProfile.id,
      target_type: targetType,
      target_id: targetId,
      reason,
    });
    closeModal();
    if (error) {
      setNotice("Reporting isn't switched on yet — sorry about that.");
      return;
    }
    setNotice("Reported — The Founder will see it.");
  });
}

/* ---------------- site pages: privacy, terms, guidelines, contact -----
   The grown-up paperwork, written plain and true to how the site
   actually works, in the site's own voice. All four are ordinary
   views linked from the footer; Privacy and Terms are also linked
   from the join flow (joining = agreeing). The Contact page is a
   real form: it writes to the contact_messages table and the
   founder reads the messages on his ADMIN page. Until
   add-contact-messages.sql runs, the page says messages are being
   switched on — the same graceful pattern as every other table. */
function pageLinksHtml(except) {
  const links = [
    ["privacy", "PRIVACY POLICY"],
    ["terms", "TERMS OF SERVICE"],
    ["guidelines", "COMMUNITY GUIDELINES"],
    ["contact", "CONTACT"],
  ].filter(([k]) => k !== except);
  return `<div class="row-actions" style="margin-top:1.5rem">${links.map(([k, label]) =>
    `<button type="button" class="btn btn-ghost btn-sm" data-action="goto-page" data-page="${k}">${label}</button>`).join("")}</div>`;
}
function viewPrivacyHtml() {
  return `<section class="block">
    <h2 class="view-title neon-text">PRIVACY POLICY</h2>
    <p class="view-sub">What The Collector's Hub keeps, why, and what it never does with it. Plain words, no fine print tricks. Last updated December 11, 2026.</p>
    <div class="prose">
      <h3>THE SHORT VERSION</h3>
      <p>We keep what the site needs to work: your email, your profile, and your collection. What you paid for a book and what it's worth are <strong>private by default</strong> — nobody sees them unless you choose to share. We never sell your personal information. Ever.</p>
      <h3>WHAT WE COLLECT</h3>
      <ul>
        <li><strong>Your account email</strong> — so you can sign in, confirm your account, and reset your password.</li>
        <li><strong>Your profile</strong> — display name, handle, city, bio, and a profile photo if you add one.</li>
        <li><strong>Your shelf</strong> — the books you add, their photos, grades, signatures and notes.</li>
        <li><strong>Your values</strong> — what you paid and what a book is worth, if you enter them. These live in a private part of the database that only your account can open.</li>
        <li><strong>Community activity</strong> — comments, likes, follows, friend requests, direct messages, want-list picks, polls, barcode shirt requests, and reports you send The Founder.</li>
        <li><strong>Contact messages</strong> — if you write through the Contact page, your name, email and message go to The Founder.</li>
      </ul>
      <h3>WHAT'S PUBLIC, WHAT'S PRIVATE</h3>
      <p>Your profile, your shelf, and your books' cover photos are public — that's the point of a shared gallery. Your values are private unless you turn on sharing in your profile, and even then only a book's current value shows; what you paid never shows. Direct messages are private to the two people in the conversation — not even The Founder can read a chat he isn't part of.</p>
      <h3>WHERE IT LIVES</h3>
      <p>Accounts, shelves and messages live in the site's database (Supabase), and photos live in its photo storage. The site itself is hosted on Vercel. Merch is different: when you buy a shirt or cap, that order happens in the Magic City Fandom Shopify shop, under Shopify's own privacy policy.</p>
      <h3>COOKIES</h3>
      <p>The site uses only the sign-in cookie — the one that keeps you logged in between visits. There are no advertising cookies and no trackers following you around the internet.</p>
      <h3>EMAIL</h3>
      <p>Your email is used for account mail only: confirming your address and resetting your password. There's no marketing list and no newsletter unless we announce one here first.</p>
      <h3>DELETING YOUR ACCOUNT</h3>
      <p>Want out? Send a message through the <button type="button" class="text-link" data-action="goto-page" data-page="contact">Contact page</button> and The Founder will delete your account, your profile and your shelf. Deleting is permanent — your books come off the gallery with you.</p>
      <h3>CHANGES</h3>
      <p>If this policy ever changes in a real way, the new version goes up on this page with a new date at the top.</p>
    </div>
    ${pageLinksHtml("privacy")}
  </section>`;
}
function viewTermsHtml() {
  return `<section class="block">
    <h2 class="view-title neon-text">TERMS OF SERVICE</h2>
    <p class="view-sub">The deal between you and The Collector's Hub. Joining the site means you agree to these. Last updated December 11, 2026.</p>
    <div class="prose">
      <h3>YOUR STUFF IS YOURS</h3>
      <p>The books, photos and words you post are yours. By posting them here you give the site permission to show them on the site — your shelf, the gallery, your profile — for as long as they're posted. That's the only permission you give.</p>
      <h3>POST ONLY WHAT'S YOURS</h3>
      <p>Shelve your own books and your own photos. Don't post someone else's photos or collection as if they were yours.</p>
      <h3>THE HOUSE RULES</h3>
      <p>Be decent to other collectors. No harassment, no hate, no spam, no scams, no pretending to be someone else. The friendly version lives on the <button type="button" class="text-link" data-action="goto-page" data-page="guidelines">Community Guidelines</button> page — these terms are the enforceable version of the same rules.</p>
      <h3>THE FOUNDER'S CALL</h3>
      <p>The Founder runs this community. The Founder can remove any post, book or account that breaks these terms or the guidelines, and The Founder's call is final. Members can flag anything with the Report buttons — The Founder sees every report.</p>
      <h3>BUYING AND SELLING</h3>
      <p>Buying and selling between members is <strong>paused right now</strong>. When it reopens, deals are between the members making them — you arrange payment and handoff with the other collector unless a listing offers card payment, which runs through Stripe. The site never holds your money.</p>
      <h3>VALUES AND PRICES</h3>
      <p>Values, estimates and market lists on this site are community information, offered for the love of the hobby. They're not a promise of what any book will sell for, and they're not financial advice.</p>
      <h3>THE SITE AS IT IS</h3>
      <p>The Collector's Hub is provided as-is. Features can change, move or retire as the community grows. We'll always keep the big changes visible right here.</p>
      <h3>QUESTIONS</h3>
      <p>Anything unclear? Ask through the <button type="button" class="text-link" data-action="goto-page" data-page="contact">Contact page</button>.</p>
    </div>
    ${pageLinksHtml("terms")}
  </section>`;
}
function viewGuidelinesHtml() {
  return `<section class="block">
    <h2 class="view-title neon-text">COMMUNITY GUIDELINES</h2>
    <p class="view-sub">How we treat each other in the Hub. Short, friendly, and the same rules for everybody — The Founder included.</p>
    <div class="prose">
      <h3>EVERY COLLECTOR BELONGS HERE</h3>
      <p>First book or five-thousandth, raw or slabbed, dollar bin or grail wall — if you collect, you're one of us. Every collector. One community.</p>
      <h3>BE REAL</h3>
      <p>Post your own books and your own photos. Describe your books honestly — grade, signatures, defects and all. The community runs on trust.</p>
      <h3>BE DECENT</h3>
      <p>Comments and messages are for talking comics. No harassment, no hate, no threats, no tearing down somebody else's collection. Disagree about a grade all day — keep it about the book, never the person.</p>
      <h3>NO SCAMS, NO SPAM</h3>
      <p>No fake listings, no bait, no phishing, no flooding threads or inboxes with junk. If it would get you side-eyed at a comic shop counter, don't do it here.</p>
      <h3>RESPECT PRIVACY</h3>
      <p>What a book cost and what it's worth are private unless the owner shares them. Don't post another member's values, messages or personal information anywhere.</p>
      <h3>TRADING ETIQUETTE</h3>
      <p>When trading opens: describe honestly, agree clearly, follow through, and keep talking until the books land. Your word is your reputation here — and the whole community can see it.</p>
      <h3>SEE SOMETHING? SAY SOMETHING</h3>
      <p>Use the Report button on a book or a member, or write through the <button type="button" class="text-link" data-action="goto-page" data-page="contact">Contact page</button>. The Founder reads every report.</p>
      <h3>THE FINAL SAY</h3>
      <p>The Founder has the final say on what stays in the community. These guidelines are the friendly version of the <button type="button" class="text-link" data-action="goto-page" data-page="terms">Terms of Service</button>.</p>
    </div>
    ${pageLinksHtml("guidelines")}
  </section>`;
}
function viewContactHtml() {
  let inner;
  if (!contactReady) {
    inner = `<div class="values-panel">
      <p class="vp-tag">CONTACT</p>
      <p class="vp-note" style="margin-top:.4rem">Contact messages are being switched on — check back shortly. Everything else on the site works as normal.</p>
    </div>`;
  } else if (contactMsg) {
    inner = `<div class="values-panel">
      <p class="vp-tag">MESSAGE SENT</p>
      <p class="vp-note" style="margin-top:.4rem"><strong>${esc(contactMsg)}</strong></p>
      <div class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-action="contact-again">SEND ANOTHER MESSAGE</button></div>
    </div>`;
  } else {
    inner = `<form id="contact-form" class="values-panel" style="display:block">
      <p class="vp-tag">WRITE TO THE FOUNDER</p>
      ${myProfile
        ? `<p class="vp-note" style="margin-top:.4rem">You're signed in as ${esc(shownName(myProfile))} (@${esc(myProfile.handle)}) — your message will carry your name so The Founder knows who's writing.</p>`
        : `<p class="vp-note" style="margin-top:.4rem">No account needed — just your name, your email (so he can write back), and your message.</p>`}
      <div class="field" style="margin-top:.8rem"><label class="label" for="contact-name">Your name</label>
        <input class="input" id="contact-name" required maxlength="120" autocomplete="name" value="${esc(myProfile?.display_name || "")}" /></div>
      <div class="field"><label class="label" for="contact-email">Your email</label>
        <input class="input" id="contact-email" type="email" required maxlength="200" autocomplete="email" value="${esc(user?.email || "")}" /></div>
      <div class="field"><label class="label" for="contact-message">Message</label>
        <textarea class="input" id="contact-message" rows="5" required maxlength="2000" placeholder="What's up?"></textarea></div>
      <p class="form-error" id="contact-error"></p>
      <button type="submit" class="btn btn-pink" style="width:100%">SEND MESSAGE</button>
    </form>`;
  }
  return `<section class="block">
    <h2 class="view-title neon-text">CONTACT</h2>
    <p class="view-sub">Questions, trouble signing in, a problem with a member, or a request to delete your account — send it here. The Founder reads every message.</p>
    ${inner}
    ${pageLinksHtml("contact")}
  </section>`;
}
async function onContactSubmit(e) {
  e.preventDefault();
  if (busy) return;
  const name = $("#contact-name").value.trim();
  const email = $("#contact-email").value.trim();
  const message = $("#contact-message").value.trim();
  const err = $("#contact-error");
  err.textContent = "";
  if (!name || !email || !message) {
    err.textContent = "Fill in your name, your email and your message — The Founder needs all three.";
    return;
  }
  busy = true;
  try {
    const { error } = await sb.from("contact_messages").insert({
      collector_id: myProfile ? myProfile.id : null,
      name, email, message,
    });
    if (error) throw error;
    contactMsg = "Message sent — The Founder reads every one. If you asked a question, watch the email you gave for the reply.";
    if (myProfile?.is_founder) await loadContactMessages();
    setNotice("Message sent to The Founder.");
  } catch (ex) {
    if (/contact_messages|PGRST205|404|does not exist/i.test(ex?.message || "")) {
      // The table isn't there yet — degrade to the switching-on note,
      // exactly like the other one-time updates.
      contactReady = false;
      contactMsg = "";
    } else {
      err.textContent = ex.message || "That didn't send — try again in a moment.";
      busy = false;
      return;
    }
  }
  busy = false;
  render();
}
function wireContact() {
  const form = $("#contact-form");
  if (form) form.addEventListener("submit", onContactSubmit);
}

/* ---------------- password reset ----------------
   "Forgot password?" on the sign-in box sends Supabase's reset email
   with the redirect pointed back at this page. The email link lands
   here carrying a recovery session: Supabase fires PASSWORD_RECOVERY
   (handled in the auth listener at the bottom) and the landing also
   shows in the URL hash — boot() checks both. Either way the member
   gets the set-a-new-password form, and saving it signs them in with
   the new password. NOTE for the dashboard: the redirect only lands
   if this site's URL is on the Supabase Auth redirect allowlist
   (Authentication → URL Configuration — the Site URL covers the
   origin; wildcards cover the rest). */
function openForgotPassword() {
  const prefill = $("#auth-email")?.value.trim() || user?.email || "";
  openModal(`
    ${modalHead("RESET YOUR PASSWORD")}
    <p class="form-note">Type the email you joined with and we'll email you a link to set a new password. The link brings you right back here.</p>
    <form id="forgot-form">
      <div class="field"><label class="label" for="forgot-email">Email</label>
        <input class="input" id="forgot-email" type="email" required autocomplete="email" value="${esc(prefill)}" /></div>
      <p class="form-error" id="forgot-error"></p>
      <button type="submit" class="btn btn-pink" style="width:100%">EMAIL ME THE RESET LINK</button>
      <p class="form-note" style="margin-top:.6rem">Never got the email? Check spam — and make sure it's the address you joined with.</p>
    </form>`);
  $("#forgot-form").addEventListener("submit", onForgotSubmit);
}
async function onForgotSubmit(e) {
  e.preventDefault();
  if (busy) return;
  busy = true;
  const email = $("#forgot-email").value.trim();
  const err = $("#forgot-error");
  err.textContent = "";
  try {
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${window.location.pathname}`,
    });
    if (error) throw error;
    // Same answer whether or not the address has an account — the
    // site never confirms who is or isn't a member.
    openModal(`
      ${modalHead("CHECK YOUR EMAIL")}
      <p class="form-note">If ${esc(email)} has an account here, a password-reset link is on its way. Tap it and you'll land back on this site to pick a new password.</p>
      <p class="form-note">Links don't last long — use it when it arrives. Nothing? Check spam, then try again.</p>
      <button type="button" class="btn btn-pink" style="width:100%" data-action="close-modal">DONE</button>`);
  } catch (ex) {
    err.textContent = ex.message || "That didn't send — try again in a moment.";
  } finally {
    busy = false;
  }
}
function openResetPassword() {
  openModal(`
    ${modalHead("SET A NEW PASSWORD")}
    <p class="form-note">You're back — pick a new password and you're signed in with it straight away.</p>
    <form id="reset-form">
      <div class="field"><label class="label" for="reset-password">New password</label>
        <input class="input" id="reset-password" type="password" required autocomplete="new-password" minlength="6" /></div>
      <div class="field"><label class="label" for="reset-password-2">Type it again</label>
        <input class="input" id="reset-password-2" type="password" required autocomplete="new-password" minlength="6" /></div>
      <p class="form-error" id="reset-error"></p>
      <button type="submit" class="btn btn-pink" style="width:100%">SAVE MY NEW PASSWORD</button>
    </form>`);
  $("#reset-form").addEventListener("submit", onResetSubmit);
}
async function onResetSubmit(e) {
  e.preventDefault();
  if (busy) return;
  const pw = $("#reset-password").value;
  const pw2 = $("#reset-password-2").value;
  const err = $("#reset-error");
  err.textContent = "";
  if (pw !== pw2) {
    err.textContent = "The two passwords don't match — type the same one twice.";
    return;
  }
  busy = true;
  try {
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) throw error;
    recoveryPending = false;
    try { window.history.replaceState({}, "", window.location.pathname); } catch { /* ignore */ }
    closeModal();
    setNotice("Password saved — you're signed in with your new password.");
    const { data: sess } = await sb.auth.getSession();
    user = sess.session?.user || null;
    await refreshAll();
    if (user && !myProfile) openProfileForm();
    else render();
  } catch (ex) {
    err.textContent = ex.message || "That didn't save — try again.";
  } finally {
    busy = false;
  }
}

/* ---------------- render ---------------- */
function render() {
  renderHeader();
  // The landing hero lives in index.html above the section tabs and
  // belongs to the Gallery view alone: show it only while the gallery
  // renders. renderHeader() has already bounced any view the visitor
  // can't be on (admin for non-founders, messages when signed out)
  // back to the gallery, so this check sees the settled view.
  const heroEl = $("#site-hero");
  if (heroEl) heroEl.hidden = view.kind !== "gallery";
  const app = $("#app");
  try {
    if (view.kind === "gallery") app.innerHTML = viewGalleryHtml();
    else if (view.kind === "market") app.innerHTML = viewMarketHtml();
    else if (view.kind === "trade") app.innerHTML = viewTradeHtml();
    else if (view.kind === "profile") app.innerHTML = viewProfileHtml(view.collectorId);
    else if (view.kind === "shelf") app.innerHTML = viewShelfHtml();
    else if (view.kind === "radar") app.innerHTML = viewRadarHtml();
    else if (view.kind === "shop") app.innerHTML = viewShopHtml();
    else if (view.kind === "vault") app.innerHTML = viewVaultHtml();
    else if (view.kind === "messages") app.innerHTML = viewMessagesHtml();
    else if (view.kind === "privacy") app.innerHTML = viewPrivacyHtml();
    else if (view.kind === "terms") app.innerHTML = viewTermsHtml();
    else if (view.kind === "guidelines") app.innerHTML = viewGuidelinesHtml();
    else if (view.kind === "contact") app.innerHTML = viewContactHtml();
    else if (view.kind === "admin") app.innerHTML = (myProfile && myProfile.is_founder) ? viewAdminHtml() : viewGalleryHtml();
  } catch (e) {
    app.innerHTML = `<p class="empty">Something went sideways rendering this view.</p>`;
    console.error(e);
  }
  const search = $("#gallery-search");
  if (search) {
    search.addEventListener("input", (e) => {
      gallerySearch = e.target.value;
      // Re-render only the grid area would need a partial render; simplest
      // correct approach: re-render and restore focus + caret.
      const pos = e.target.selectionStart;
      render();
      const s2 = $("#gallery-search");
      if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); }
    });
  }
  const adminSearchEl = $("#admin-book-search");
  if (adminSearchEl) {
    adminSearchEl.addEventListener("input", (e) => {
      adminBookQuery = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const s2 = $("#admin-book-search");
      if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); }
    });
  }
  const groupToggle = $("#gallery-group");
  if (groupToggle) groupToggle.addEventListener("change", (e) => { galleryGroup = e.target.checked; render(); });
  const vaultSearchEl = $("#vault-search");
  if (vaultSearchEl) {
    vaultSearchEl.addEventListener("input", (e) => {
      vaultSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const s2 = $("#vault-search");
      if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); }
    });
  }
  const shelfSearchEl = $("#shelf-search");
  if (shelfSearchEl) {
    shelfSearchEl.addEventListener("input", (e) => {
      shelfSearch = e.target.value;
      // Same approach as the gallery search: re-render, restore focus + caret.
      const pos = e.target.selectionStart;
      render();
      const s2 = $("#shelf-search");
      if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); }
    });
  }
  // Trade builder: checkbox picks and the cash/message boxes update
  // state only (no re-render), so ticking books never jumps the page.
  document.querySelectorAll("[data-pick-give]").forEach((el) => {
    el.addEventListener("change", () => {
      if (el.checked) tradeGive.add(el.dataset.pickGive); else tradeGive.delete(el.dataset.pickGive);
    });
  });
  document.querySelectorAll("[data-pick-want]").forEach((el) => {
    el.addEventListener("change", () => {
      if (el.checked) tradeWant.add(el.dataset.pickWant); else tradeWant.delete(el.dataset.pickWant);
    });
  });
  const tradeCashEl = $("#trade-cash");
  if (tradeCashEl) tradeCashEl.addEventListener("input", (e) => { tradeCash = e.target.value; });
  const tradeMsgEl = $("#trade-message");
  if (tradeMsgEl) tradeMsgEl.addEventListener("input", (e) => { tradeMessage = e.target.value; });
  // Message send box: the draft is kept in state on every keystroke
  // so the quiet 15s refresh can never eat a half-typed message.
  const msgForm = $("#msg-send-form");
  if (msgForm) {
    msgForm.addEventListener("submit", (e) => {
      e.preventDefault();
      sendMessage();
    });
  }
  const msgInput = $("#msg-input");
  if (msgInput) msgInput.addEventListener("input", (e) => { msgDraft = e.target.value; });
  wireRadar();
  wireHeat();
  wireUpcoming();
  wireMessages();
  wireShop();
  wireContact();
  wireImport();
  drawCollectionQr();
}
function setView(v) { view = v; render(); window.scrollTo({ top: 0 }); }

/* ---------------- detail modal (gallery / market) ---------------- */
function detailGalleryHtml(c) {
  const photos = bookPhotos(c);
  if (!photos.length) return coverHtml(c, true);
  return `<div class="photo-gallery">
    <img id="detail-photo-main" class="detail-photo-main" src="${esc(photos[0])}" alt="Photo of ${esc(c.title)} ${esc(c.issue)}" />
    <div class="photo-thumbs" role="group" aria-label="All photos of this book">
      ${photos.map((u, i) => `<button type="button" class="photo-thumb" data-action="detail-photo" data-url="${esc(u)}" aria-pressed="${i === 0}" aria-label="Show photo ${i + 1} of ${photos.length}${i === 0 && c.cover_url ? " (the cover)" : ""}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" /></button>`).join("")}
    </div>
    <p class="form-note" style="margin:0">${photos.length} photo${photos.length === 1 ? "" : "s"} — cover first, then the back, corners and pages.</p>
  </div>`;
}
function detailComic(comicId) {
  return gallery.find((x) => x.id === comicId) || (() => {
    const l = listings.find((x) => x.comic_id === comicId);
    return l ? { ...l, id: l.comic_id, collector_id: l.seller_id, collector_name: l.seller_name, collector_handle: l.seller_handle, status: "for_sale", current_value_cents: null, created_at: l.listed_at } : null;
  })();
}
/* ---------------- comments on a book ----------------
   The thread on a book's page: oldest first (chat order), the post
   box at the bottom. Anyone can read; members post as themselves;
   the delete control rides on your own comments — and on EVERY
   comment for the founder, who moderates (the database enforces
   exactly that split). */
function commentsSectionHtml(c) {
  if (!commentsReady) return "";
  const rows = detailCommentsFor === c.id ? detailComments : [];
  const list = rows.length ? rows.map((cm) => {
    const a = profileById(cm.author_id);
    const mine = !!myProfile && cm.author_id === myProfile.id;
    const canDelete = mine || !!myProfile?.is_founder;
    return `<div class="comment-row">
      ${a ? avatarHtml(a, "sm") : `<span class="avatar sm" style="background:#2a1542" aria-hidden="true">?</span>`}
      <div class="comment-main">
        <p class="comment-meta">${a ? `<button type="button" class="owner-link" data-action="goto-profile" data-id="${a.id}">${esc(shownName(a))}</button> <span class="comment-handle">@${esc(a.handle)}</span>` : `<span class="comment-handle">A collector</span>`} <span class="comment-when">${esc(msgWhen(cm.created_at))}</span></p>
        <p class="comment-body">${esc(cm.body)}</p>
      </div>
      ${canDelete ? `<button type="button" class="btn btn-ghost btn-sm comment-del" data-action="delete-comment" data-id="${cm.id}" aria-label="Delete this comment">DELETE</button>` : ""}
    </div>`;
  }).join("") : `<p class="empty" style="padding:.75rem 0">No comments yet — be the first to say something about this book.</p>`;
  const form = user && myProfile
    ? `<form id="comment-form" class="msg-send comment-form">
        <label class="sr-only" for="comment-input" style="position:absolute;left:-9999px">Comment on ${esc(c.title)} ${esc(c.issue)}</label>
        <input id="comment-input" class="input" type="text" autocomplete="off" maxlength="1000" placeholder="Add a comment…" />
        <button type="submit" class="btn btn-pink">POST</button>
      </form>
      <p class="form-error" id="comment-error"></p>`
    : `<p class="form-note" style="margin-top:.6rem">${user ? "Create your collector profile to join the conversation." : "Sign in to join the conversation."}</p>`;
  return `<div class="comments">
    <h4 class="comments-title">COMMENTS (${rows.length})</h4>
    <div class="comment-list">${list}</div>
    ${form}
  </div>`;
}
async function loadDetailComments(comicId) {
  const { data, error } = await sb.from("book_comments")
    .select("*").eq("comic_id", comicId)
    .order("created_at", { ascending: true }).limit(500);
  if (error) { commentsReady = false; return; }
  detailComments = data || [];
  detailCommentsFor = comicId;
}
async function postComment(c) {
  if (busy || !myProfile) return;
  const input = $("#comment-input");
  const body = (input?.value || "").trim();
  const err = $("#comment-error");
  if (!body) { if (err) err.textContent = "Write something first."; return; }
  busy = true;
  try {
    const { error } = await sb.from("book_comments").insert({
      comic_id: c.id,
      author_id: myProfile.id,
      body,
    });
    if (error) throw error;
    await loadDetailComments(c.id);
    if (detailComicId === c.id) renderDetailModal(c);
  } catch (ex) {
    const e2 = $("#comment-error");
    if (e2) e2.textContent = ex.message || "That comment didn't post — try again.";
  } finally {
    busy = false;
  }
}
function deleteComment(commentId) {
  const cm = detailComments.find((x) => x.id === commentId);
  if (!cm || busy) return;
  const c = detailComic(cm.comic_id);
  openModal(`
    ${modalHead("DELETE THIS COMMENT?")}
    <p style="font-size:15px">“${esc(cm.body)}”</p>
    <p class="form-note">This can't be undone.</p>
    <p class="form-error" id="cdel-error"></p>
    <div class="row-actions">
      <button type="button" class="btn btn-danger" id="cdel-confirm">DELETE IT</button>
      <button type="button" class="btn btn-ghost" id="cdel-cancel">KEEP IT</button>
    </div>`);
  $("#cdel-cancel").addEventListener("click", () => { if (c) openDetail(c.id); else closeModal(); });
  $("#cdel-confirm").addEventListener("click", async () => {
    busy = true;
    try {
      const { error } = await sb.from("book_comments").delete().eq("id", commentId);
      if (error) throw error;
      await loadDetailComments(cm.comic_id);
      setNotice("Comment deleted.");
      if (c) openDetail(c.id); else closeModal();
    } catch (ex) {
      const e2 = $("#cdel-error");
      if (e2) e2.textContent = ex.message || "Couldn't delete that comment.";
    } finally {
      busy = false;
    }
  });
}
/* ---------------- my grail ----------------
   Setting a grail replaces the old one: the database's partial
   unique index allows only ONE grail per member, so the previous
   grail is cleared FIRST and the new one set second — the reverse
   order would be rejected. Both writes go through the normal owner
   update policy on comics; local state is then synced so the badge
   and the Wall update without a reload. Until add-grail.sql runs
   the button never renders (rows have no is_grail field), and this
   handler quietly no-ops if it is somehow reached anyway. */
async function toggleGrail(comicId) {
  if (!myProfile || busy) return;
  const c = detailComic(comicId);
  if (!c || c.collector_id !== myProfile.id) return;
  if (!grailsReady || !("is_grail" in c)) {
    setNotice("Grails are being switched on — try again soon.");
    return;
  }
  busy = true;
  try {
    if (c.is_grail) {
      const { error } = await sb.from("comics").update({ is_grail: false }).eq("id", comicId);
      if (error) throw error;
    } else {
      const prev = gallery.find((x) => x.collector_id === myProfile.id && x.is_grail && x.id !== comicId)
        || myComics.find((x) => x.is_grail && x.id !== comicId);
      if (prev) {
        const { error } = await sb.from("comics").update({ is_grail: false }).eq("id", prev.id);
        if (error) throw error;
      }
      const { error } = await sb.from("comics").update({ is_grail: true }).eq("id", comicId);
      if (error) throw error;
    }
    const nowGrail = !c.is_grail;
    for (const row of gallery) {
      if (row.collector_id === myProfile.id && "is_grail" in row) row.is_grail = nowGrail && row.id === comicId;
    }
    for (const row of myComics) {
      if ("is_grail" in row) row.is_grail = nowGrail && row.id === comicId;
    }
    for (const row of listings) {
      if (row.seller_id === myProfile.id && "is_grail" in row) row.is_grail = nowGrail && row.comic_id === comicId;
    }
    setNotice(nowGrail ? "🏆 Grail set — it's up on the Wall of Grails." : "Grail removed — pick another book any time.");
    render();
    const fresh = detailComic(comicId);
    if (fresh) renderDetailModal(fresh);
  } catch (ex) {
    setNotice(ex.message || "That grail change didn't save — try again.");
  } finally {
    busy = false;
  }
}
function renderDetailModal(c) {
  const mine = myProfile && c.collector_id === myProfile.id;
  // The variant column wears each wing's own name on the detail
  // page, the way it does in that wing's form.
  const detailVariantLabel = { cards: "Parallel / variant", games: "Edition / variant", cosplay: "How it was made" }[categoryOf(c)] || "Variant";
  openModal(`
    ${modalHead(`${c.title} ${c.issue}`)}
    <div class="detail-grid">
      <div>${detailGalleryHtml(c)}</div>
      <div class="detail-meta">
        ${keyNotesSectionHtml(c)}
        ${categoryOf(c) !== "comic" ? `<p><span class="k">Wing</span>${wingOf(c).emoji} ${esc(wingOf(c).name)}</p>` : ""}
        ${c.publisher ? `<p><span class="k">Publisher</span>${esc(c.publisher)}</p>` : ""}
        ${c.line ? `<p><span class="k">${esc(wingOf(c).lineLabel || "Line")}</span>${esc(c.line)}</p>` : ""}
        ${c.format ? `<p><span class="k">${esc(wingOf(c).formatLabel)}</span>${esc(c.format)}</p>` : ""}
        ${c.edition ? `<p><span class="k">${esc(wingOf(c).editionLabel)}</span>${esc(c.edition)}</p>` : ""}
        ${c.creator ? `<p><span class="k">Creator</span>${esc(c.creator)}</p>` : ""}
        ${c.release_year ? `<p><span class="k">Release year</span>${esc(c.release_year)}</p>` : ""}
        ${c.franchise ? `<p><span class="k">Universe</span>${esc(c.franchise)}</p>` : ""}
        ${c.scale ? `<p><span class="k">Scale</span>${esc(c.scale)}</p>` : ""}
        ${c.rarity ? `<p><span class="k">Rarity</span>${esc(c.rarity)}</p>` : ""}
        ${c.variant ? `<p><span class="k">${esc(detailVariantLabel)}</span>${esc(c.variant)}</p>` : ""}
        ${c.grade ? `<p><span class="k">Grade</span>${esc(c.grade)}</p>` : ""}
        ${c.grader ? `<p><span class="k">Grading company</span>${esc(c.grader)}</p>` : ""}
        ${c.cert_number ? `<p><span class="k">Cert #</span>${esc(c.cert_number)}</p>` : ""}
        ${c.condition ? `<p><span class="k">Condition</span>${esc(c.condition)}</p>` : ""}
        ${categoryOf(c) !== "cosplay" ? `<p><span class="k">Signed</span>${c.is_signed ? "Yes" : "No"}</p>
        ${c.signed_by ? `<p><span class="k">Signed by</span>${esc(c.signed_by)}</p>` : ""}
        <p><span class="k">Certificate of Authenticity</span>${c.has_coa ? "Yes" : "No"}</p>
        <p><span class="k">Remark</span>${c.has_remark ? "Yes" : "No"}</p>` : ""}
        ${coverTypesOf(c).length ? `<p><span class="k">Cover</span>${esc(coverTypesOf(c).join(", "))}</p>` : ""}
        ${categoryOf(c) === "cosplay" && c.description ? `<div class="build-story"><p style="margin:0"><span class="k">Build story</span></p><p style="white-space:pre-wrap;margin:.3rem 0 0">${esc(c.description)}</p></div>` : ""}
        <p><span class="k">Collector</span><button type="button" class="owner-link" data-action="goto-profile" data-id="${c.collector_id}">${esc(shownOwnerName(c))}</button></p>
        ${likesReady ? `<div class="like-row">${likeButtonHtml(c)}<span class="like-note">${likeCountFor(c.id) === 1 ? `1 collector likes this ${wingOf(c).itemNoun}` : `${likeCountFor(c.id)} collectors like this ${wingOf(c).itemNoun}`}</span></div>` : ""}
        ${c.current_value_cents != null && categoryOf(c) !== "cosplay" ? `<p><span class="k">Current value (shared by the collector)</span>${esc(money(c.current_value_cents))}</p>` : ""}
        ${MARKET_OPEN && c.status === "for_sale" && c.asking_price_cents != null ? `<p><span class="k">Asking price</span><strong style="color:var(--accent)">${esc(money(c.asking_price_cents))}</strong></p>` : ""}
        ${MARKET_OPEN && c.status === "for_sale" ? `<p><span class="k">Payment methods</span>${paymentLabel(c) ? esc(paymentLabel(c)) : "Arrange with the seller"}</p>` : ""}
        ${MARKET_OPEN && c.status === "for_sale" ? `<p><span class="k">Open to trades</span>${c.open_to_trades ? "Yes — propose a deal in the Trade tab" : "No"}</p>` : ""}
        ${c.status === "sold" ? `<p><span class="k">Status</span>Sold</p>` : ""}
        ${MARKET_OPEN && c.status === "for_sale" && c.asking_price_cents != null
          ? (mine
              ? `<p class="form-note">This is your listing.</p>`
              : `<div class="row-actions"><button type="button" class="btn btn-pink" data-action="buy" data-id="${c.id}">BUY IT — ${esc(money(c.asking_price_cents))}</button>${c.open_to_trades ? `<button type="button" class="btn btn-blue" data-action="propose-trade" data-id="${c.id}">PROPOSE A TRADE</button>` : ""}</div>`)
          : ""}
        ${mine && grailsReady && "is_grail" in c ? `<div class="row-actions"><button type="button" class="btn ${c.is_grail ? "btn-ghost" : "btn-pink"}" data-action="toggle-grail" data-id="${c.id}">${c.is_grail ? "🏆 This is my Grail — Remove" : "🏆 Make this my Grail"}</button></div>` : ""}
        ${user && myProfile && !mine && adminReady ? `<div class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-action="report-book" data-id="${c.id}">REPORT THIS BOOK</button></div>` : ""}
      </div>
    </div>
    ${commentsSectionHtml(c)}`, true);
  const form = $("#comment-form");
  if (form) form.addEventListener("submit", (e) => { e.preventDefault(); postComment(c); });
}
function openDetail(comicId) {
  const c = detailComic(comicId);
  if (!c) return;
  if (detailComicId !== comicId) { detailComments = []; detailCommentsFor = null; }
  detailComicId = comicId;
  renderDetailModal(c);
  // The page opens at once; the thread loads a beat behind it and
  // re-renders the modal only if this book is still the open one.
  if (commentsReady) {
    loadDetailComments(comicId).then(() => {
      if (detailComicId === comicId) renderDetailModal(c);
    });
  }
}

/* ---------------- auth ---------------- */
function openAuth(mode = "join") {
  openModal(`
    ${modalHead(mode === "join" ? "JOIN THE COMMUNITY" : "SIGN IN")}
    <div class="tabs" role="group" aria-label="Sign in or join">
      <button type="button" data-action="open-auth" data-mode="join" aria-pressed="${mode === "join"}">JOIN</button>
      <button type="button" data-action="open-auth" data-mode="signin" aria-pressed="${mode === "signin"}">SIGN IN</button>
    </div>
    <form id="auth-form" data-mode="${mode}">
      <div class="field"><label class="label" for="auth-email">Email</label>
        <input class="input" id="auth-email" type="email" required autocomplete="email" /></div>
      <div class="field"><label class="label" for="auth-password">Password</label>
        <input class="input" id="auth-password" type="password" required autocomplete="${mode === "join" ? "new-password" : "current-password"}" minlength="6" /></div>
      ${mode === "signin" ? `<p class="form-note" style="margin:.1rem 0 .4rem"><button type="button" class="text-link" data-action="forgot-password">Forgot password?</button> — we'll email you a link to set a new one.</p>` : ""}
      <p class="form-error" id="auth-error"></p>
      <button type="submit" class="btn btn-pink" style="width:100%">${mode === "join" ? "CREATE MY ACCOUNT" : "SIGN IN"}</button>
      <p class="form-note" style="margin-top:.6rem">${mode === "join"
        ? "After your account, you'll pick the name and handle for your shelf. Your collection values are private by default — always."
        : "Welcome back to the city."}</p>
      ${mode === "join" ? `<p class="form-note">Joining means you agree to the <button type="button" class="text-link" data-action="goto-page" data-page="terms">Terms of Service</button>, and your info is handled under the <button type="button" class="text-link" data-action="goto-page" data-page="privacy">Privacy Policy</button>.</p>` : ""}
    </form>`);
  $("#auth-form").addEventListener("submit", onAuthSubmit);
}
async function onAuthSubmit(e) {
  e.preventDefault();
  if (busy) return;
  busy = true;
  const form = e.target;
  const mode = form.dataset.mode;
  const email = $("#auth-email").value.trim();
  const password = $("#auth-password").value;
  const err = $("#auth-error");
  err.textContent = "";
  try {
    if (mode === "join") {
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) throw error;
      if (!data.session) {
        closeModal();
        setNotice("Account created — check your email to confirm it, then sign in and create your collector profile.");
        return;
      }
      closeModal();
      setNotice("You're in! One more step: create your collector profile so your shelf has a name.");
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      closeModal();
      setNotice("Signed in. Welcome back!");
    }
    const { data: sess } = await sb.auth.getSession();
    user = sess.session?.user || null;
    await refreshAll();
    if (user && !myProfile) openProfileForm();
    else render();
  } catch (ex) {
    err.textContent = ex.message || "That didn't work — try again.";
  } finally {
    busy = false;
  }
}

/* ---------------- profile create / edit ---------------- */
function swatchesHtml(name, selected) {
  return `<div class="swatches" data-swatch-group="${name}">
    ${AVATAR_COLORS.map((col) => `<button type="button" class="swatch" data-swatch="${col}" style="background:${col}" aria-pressed="${col === selected}" aria-label="Colour ${col}"></button>`).join("")}
  </div><input type="hidden" id="${name}" value="${esc(selected)}" />`;
}
function wireSwatches(scope) {
  scope.querySelectorAll("[data-swatch-group]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-swatch]");
      if (!btn) return;
      group.querySelectorAll("[data-swatch]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      document.getElementById(group.dataset.swatchGroup).value = btn.dataset.swatch;
    });
  });
}
function openProfileForm() {
  const p = myProfile;
  openModal(`
    ${modalHead(p ? "EDIT YOUR PROFILE" : "CREATE YOUR COLLECTOR PROFILE")}
    <form id="profile-form">
      <div class="field"><label class="label" for="pf-name">Display name</label>
        <input class="input" id="pf-name" required maxlength="60" value="${esc(p?.display_name || "")}" placeholder="e.g. ComicFan305" /></div>
      ${p ? "" : `<div class="field"><label class="label" for="pf-handle">Handle (your @name, lowercase)</label>
        <input class="input" id="pf-handle" required maxlength="30" pattern="[a-z0-9_]+" title="Lowercase letters, numbers and underscores only" placeholder="e.g. comicfan305" /></div>`}
      <div class="field"><label class="label" for="pf-city">Location</label>
        <input class="input" id="pf-city" maxlength="60" value="${esc(p?.city || "")}" placeholder="Miami, FL" /></div>
      <div class="field"><label class="label" for="pf-bio">Bio</label>
        <textarea class="input" id="pf-bio" rows="4" maxlength="${profilePagesReady ? 1000 : 280}" placeholder="What do you collect?">${esc(p?.bio || "")}</textarea>
        ${profilePagesReady ? `<p class="form-note" style="margin:.3rem 0 0"><span id="pf-bio-count">${(p?.bio || "").length}</span> / 1,000 characters</p>` : ""}</div>
      ${p && profilePagesReady ? `<div class="field"><label class="label" for="pf-since">Collecting since (the year you started collecting)</label>
        <input class="input" id="pf-since" type="number" inputmode="numeric" min="1950" max="${new Date().getFullYear()}" step="1" value="${p.collecting_since || ""}" placeholder="e.g. 1998" /></div>
      <div class="field"><span class="label">What I collect</span>
        <div class="pf-interests">
          ${WING_ORDER.map((w) => `<label class="check"><input type="checkbox" class="pf-interest" value="${w}" ${Array.isArray(p.interests) && p.interests.includes(w) ? "checked" : ""} /> ${WINGS[w].emoji} ${WINGS[w].name}</label>`).join("")}
        </div>
        <label class="label" for="pf-interests-other" style="margin-top:.6rem">Anything else? (up to 3, separated by commas)</label>
        <input class="input" id="pf-interests-other" maxlength="120" value="${esc(Array.isArray(p.interests) ? p.interests.filter((i) => !Object.prototype.hasOwnProperty.call(WINGS, i)).join(", ") : "")}" placeholder="e.g. Vinyl, Lego, Movie props" /></div>
      <div class="field"><span class="label">My links (up to 3 — Instagram, YouTube, your website…)</span>
        ${[0, 1, 2].map((i) => { const l = Array.isArray(p.links) ? (p.links[i] || {}) : {}; return `<div class="pf-link-row">
          <input class="input" id="pf-link-label-${i}" maxlength="40" value="${esc(l.label || "")}" placeholder="Label — e.g. Instagram" aria-label="Link ${i + 1} label" />
          <input class="input" id="pf-link-url-${i}" maxlength="300" value="${esc(l.url || "")}" placeholder="https://…" aria-label="Link ${i + 1} web address" />
        </div>`; }).join("")}
        <p class="form-note" style="margin:.3rem 0 0">Web addresses need to start with https:// — leave a row empty to skip it.</p></div>` : ""}
      <div class="field"><span class="label">Avatar colour</span>${swatchesHtml("pf-color", p?.avatar_color || "#FF2E88")}</div>
      ${p && avatarReady ? `<section class="profile-photo" aria-labelledby="pf-photo-label">
        <span class="label" id="pf-photo-label">Profile photo</span>
        <div class="pf-photo-head">
          <span id="pf-photo-preview">${avatarHtml(p, "lg")}</span>
          <p class="form-note" style="margin:0">Your photo shows everywhere you appear — your card, your profile, the header, friend lists, messages and comments. No photo? Your initial above stays.</p>
        </div>
        <div class="photo-actions">
          <label class="btn btn-pink photo-btn" for="pf-photo-camera">📷 Take a photo</label>
          <label class="btn btn-blue photo-btn" for="pf-photo-pick">Pick a photo</label>
        </div>
        <input class="photo-input" id="pf-photo-camera" type="file" accept="image/*" capture="environment" />
        <input class="photo-input" id="pf-photo-pick" type="file" accept="image/*" />
        ${p.avatar_url ? `<button type="button" class="btn btn-ghost btn-sm" id="pf-photo-remove" style="margin-top:.6rem">REMOVE PHOTO</button>` : ""}
        <p class="scan-status" id="pf-photo-status" role="status" hidden></p>
      </section>` : ""}
      ${p && profilePagesReady ? `<section class="profile-photo" aria-labelledby="pf-banner-label">
        <span class="label" id="pf-banner-label">Profile banner</span>
        <div class="pf-banner-preview">${p.banner_url ? `<img src="${esc(p.banner_url)}" alt="" />` : `<div class="profile-banner-default" aria-hidden="true"></div>`}</div>
        <p class="form-note" style="margin:.4rem 0 0">The wide picture across the top of your profile page. No banner? Your page wears the site's colours instead.</p>
        <div class="photo-actions">
          <label class="btn btn-pink photo-btn" for="pf-banner-camera">📷 Take a photo</label>
          <label class="btn btn-blue photo-btn" for="pf-banner-pick">Pick a photo</label>
        </div>
        <input class="photo-input" id="pf-banner-camera" type="file" accept="image/*" capture="environment" />
        <input class="photo-input" id="pf-banner-pick" type="file" accept="image/*" />
        ${p.banner_url ? `<button type="button" class="btn btn-ghost btn-sm" id="pf-banner-remove" style="margin-top:.6rem">REMOVE BANNER</button>` : ""}
        <p class="scan-status" id="pf-banner-status" role="status" hidden></p>
      </section>
      <section class="top-shelf-picker" aria-labelledby="pf-shelf-label">
        <span class="label" id="pf-shelf-label">Top Shelf — up to 8 favourites on your profile</span>
        ${showcaseReady ? (myComics.length ? `<p class="form-note" style="margin:.3rem 0 .6rem">Tap an item to add it — the order you tap is the order it shows. Tap again to take it off. Add a short note to any pick if you like.</p>
        <div id="pf-showcase-list">
          ${myComics.map((c) => `<div class="pf-pick-row" data-pick-row="${c.id}">
            <button type="button" class="pf-pick-toggle" data-pick-toggle="${c.id}" aria-pressed="false">
              <span class="pf-pick-cover">${c.cover_url ? `<img src="${esc(c.cover_url)}" alt="" loading="lazy" />` : `<span class="pf-pick-tile" style="background:${esc(c.cover_color || "#FF2E88")}">${esc(initialsOf(c.title))}</span>`}</span>
              <span class="pf-pick-name">${esc(c.title)} ${esc(c.issue)}</span>
              <span class="pf-pick-order" data-pick-order="${c.id}"></span>
            </button>
            <input class="input pf-pick-note" data-pick-note="${c.id}" maxlength="140" placeholder="Short note (optional)" aria-label="Note for ${esc(c.title)} ${esc(c.issue)}" />
          </div>`).join("")}
        </div>
        <p class="scan-status" id="pf-shelf-status" role="status" hidden></p>` : `<p class="form-note" style="margin:.3rem 0 0">Your shelf is empty — add some items first, then come back and pick your favourites.</p>`) : `<p class="form-note" style="margin:.3rem 0 0">Top Shelf picks are being switched on — check back shortly.</p>`}
      </section>` : ""}
      ${p && msgStyleReady ? `<section class="msg-style" aria-labelledby="pf-msg-label">
        <span class="label" id="pf-msg-label">Message style</span>
        <p class="form-note" style="margin:0">Your chat bubbles wear your colour and lettering — in every conversation, for everyone you message. Leave it untouched and your bubbles stay the site pink.</p>
        <span class="sub-label" id="pf-msg-color-label">Bubble colour</span>
        <div class="swatches" role="group" aria-labelledby="pf-msg-color-label">
          ${MSG_COLORS.map((c) => `<button type="button" class="swatch" data-msg-swatch="${c.hex}" style="background:${c.hex}" aria-pressed="${msgHexOk(p.msg_color) && p.msg_color.toUpperCase() === c.hex}" aria-label="Bubble colour ${c.name}"></button>`).join("")}
        </div>
        <div class="msg-custom-row">
          <label for="pf-msg-custom">Any colour:</label>
          <input type="color" id="pf-msg-custom" value="${msgHexOk(p.msg_color) ? p.msg_color.toLowerCase() : "#ff2e88"}" aria-pressed="${msgHexOk(p.msg_color) && !MSG_COLORS.some((c) => c.hex === p.msg_color.toUpperCase())}" aria-label="Pick any bubble colour" />
          <span class="form-note" style="margin:0">…or pick any colour you like.</span>
        </div>
        <input type="hidden" id="pf-msg-color" value="${esc(msgHexOk(p.msg_color) ? p.msg_color.toUpperCase() : "")}" />
        <span class="sub-label" id="pf-msg-font-label">Lettering</span>
        <div class="msg-font-row" role="group" aria-labelledby="pf-msg-font-label">
          ${MSG_FONTS.map((f) => `<button type="button" class="msg-font-chip msg-font-${f.key}" data-msg-font="${f.key}" aria-pressed="${(MSG_FONTS.some((x) => x.key === p.msg_font) ? p.msg_font : "site") === f.key}"><span class="msg-body">${f.label}</span></button>`).join("")}
        </div>
        <input type="hidden" id="pf-msg-font" value="${esc(MSG_FONTS.some((f) => f.key === p.msg_font) ? p.msg_font : "")}" />
        <span class="sub-label">Preview</span>
        <div class="msg-preview-thread">
          <div class="msg-bubble mine" id="pf-msg-preview"><span class="msg-body">Your messages will look like this</span><span class="msg-when">Now</span></div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="pf-msg-reset">RESET TO SITE DEFAULTS</button>
      </section>` : ""}
      ${p ? "" : `<p class="form-note">Starting your shelf means you agree to the <button type="button" class="text-link" data-action="goto-page" data-page="terms">Terms of Service</button> and the <button type="button" class="text-link" data-action="goto-page" data-page="privacy">Privacy Policy</button>.</p>`}
      <p class="form-error" id="pf-error"></p>
      <button type="submit" class="btn btn-pink" style="width:100%">${p ? "SAVE PROFILE" : "START MY SHELF"}</button>
    </form>`);
  wireSwatches(document);
  wireProfilePhoto();
  wireMsgStyle();
  wireBioCount();
  wireBannerPhoto();
  initTopShelfPicker();
  $("#profile-form").addEventListener("submit", onProfileSubmit);
}
/* ---------------- message style picker ----------------
   The Edit Profile Message style section: swatches + an any-colour
   picker for the bubble colour, chips for the lettering, and a live
   preview bubble. Picks land in the two hidden inputs and save with
   the rest of the profile form (onProfileSubmit) — no separate write.
   Empty hidden inputs = the site defaults, saved as NULL. */
function wireMsgStyle() {
  const colorInput = $("#pf-msg-color");
  if (!colorInput) return;
  const fontInput = $("#pf-msg-font");
  const custom = $("#pf-msg-custom");
  const preview = $("#pf-msg-preview");
  const applyPreview = () => {
    if (!preview) return;
    const color = msgHexOk(colorInput.value) ? colorInput.value.toUpperCase() : MSG_DEFAULT_MINE;
    const font = MSG_FONTS.some((f) => f.key === fontInput.value) ? fontInput.value : "site";
    preview.setAttribute("style", msgBubbleVars(color));
    preview.className = `msg-bubble mine msg-font-${font}`;
  };
  const markColor = () => {
    const cur = (colorInput.value || "").toUpperCase();
    document.querySelectorAll("[data-msg-swatch]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.msgSwatch === cur)));
    if (custom) custom.setAttribute("aria-pressed", String(msgHexOk(cur) && !MSG_COLORS.some((c) => c.hex === cur)));
  };
  document.querySelectorAll("[data-msg-swatch]").forEach((b) =>
    b.addEventListener("click", () => { colorInput.value = b.dataset.msgSwatch; markColor(); applyPreview(); }));
  if (custom) custom.addEventListener("input", () => { colorInput.value = custom.value.toUpperCase(); markColor(); applyPreview(); });
  document.querySelectorAll("[data-msg-font]").forEach((b) =>
    b.addEventListener("click", () => {
      fontInput.value = b.dataset.msgFont;
      document.querySelectorAll("[data-msg-font]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      applyPreview();
    }));
  const reset = $("#pf-msg-reset");
  if (reset) reset.addEventListener("click", () => {
    colorInput.value = "";
    fontInput.value = "";
    if (custom) custom.value = "#ff2e88";
    document.querySelectorAll("[data-msg-font]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.msgFont === "site")));
    markColor();
    applyPreview();
  });
  markColor();
  applyPreview();
}
/* ---------------- profile photo ----------------
   The photo uploads the moment it's picked (not on form save): it
   goes to the 'avatars' bucket under the member's own collector-id
   folder — the storage twin of the covers pattern — then the public
   URL lands on collectors.avatar_url, and every place the member
   appears picks it up through avatarHtml(). The file is converted
   through the same canvas helper the cover identifier uses, so
   phone formats like HEIC become a plain JPEG and big camera shots
   shrink before upload. REMOVE clears avatar_url back to null and
   the coloured initial returns. Until add-avatar.sql runs the whole
   section stays out of the form (avatarReady). */
let profilePhotoBusy = false;
function setPfPhotoStatus(text) {
  const s = $("#pf-photo-status");
  if (s) { s.hidden = false; s.textContent = text; }
}
async function uploadAvatarPhoto(file) {
  let blob = file;
  let contentType = file.type || "image/jpeg";
  try {
    const dataUrl = await photoDataUrl(file);
    if (dataUrl) {
      blob = await (await fetch(dataUrl)).blob();
      contentType = "image/jpeg";
    }
  } catch { /* the browser couldn't convert it — send the raw file */ }
  const path = `${myProfile.id}/avatar-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await sb.storage.from("avatars").upload(path, blob, { upsert: true, contentType });
  if (error) throw error;
  const { data } = sb.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}
async function onProfilePhotoChosen(file) {
  if (!file || !myProfile || profilePhotoBusy) return;
  profilePhotoBusy = true;
  setPfPhotoStatus("Uploading your photo…");
  try {
    const url = await uploadAvatarPhoto(file);
    const { error } = await sb.from("collectors").update({ avatar_url: url }).eq("id", myProfile.id);
    if (error) throw error;
    myProfile = { ...myProfile, avatar_url: url };
    const pub = profiles.find((x) => x.id === myProfile.id);
    if (pub) pub.avatar_url = url;
    const prev = $("#pf-photo-preview");
    if (prev) prev.innerHTML = avatarHtml(myProfile, "lg");
    setPfPhotoStatus("Photo saved — it's live everywhere you appear.");
    renderHeader();
    render();
  } catch {
    setPfPhotoStatus("That photo didn't save — try again in a moment.");
  } finally {
    profilePhotoBusy = false;
  }
}
async function onProfilePhotoRemove() {
  if (!myProfile || profilePhotoBusy) return;
  profilePhotoBusy = true;
  setPfPhotoStatus("Removing your photo…");
  try {
    const { error } = await sb.from("collectors").update({ avatar_url: null }).eq("id", myProfile.id);
    if (error) throw error;
    myProfile = { ...myProfile, avatar_url: null };
    const pub = profiles.find((x) => x.id === myProfile.id);
    if (pub) pub.avatar_url = null;
    const prev = $("#pf-photo-preview");
    if (prev) prev.innerHTML = avatarHtml(myProfile, "lg");
    const btn = $("#pf-photo-remove");
    if (btn) btn.remove();
    setPfPhotoStatus("Photo removed — your initial is back.");
    renderHeader();
    render();
  } catch {
    setPfPhotoStatus("That didn't work — try again in a moment.");
  } finally {
    profilePhotoBusy = false;
  }
}
function wireProfilePhoto() {
  const cam = $("#pf-photo-camera");
  const pick = $("#pf-photo-pick");
  if (!cam || !pick) return;
  const onPick = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (file) onProfilePhotoChosen(file);
  };
  cam.addEventListener("change", onPick);
  pick.addEventListener("change", onPick);
  const remove = $("#pf-photo-remove");
  if (remove) remove.addEventListener("click", onProfilePhotoRemove);
}
/* ---------------- profile page extras (2026-12-16) ----------------
   The bio counter, the banner upload and the Top Shelf picker in
   the Edit Profile form (add-profile-pages.sql). The banner works
   exactly like the profile photo: it uploads the moment it's
   picked, to the 'profile-media' bucket under the member's own
   collector-id folder, and the public URL lands on
   collectors.banner_url. The picker keeps its picks in pfPicks —
   tap order is show order — and the picks save with the profile
   form (see onProfileSubmit). Until the SQL runs, none of these
   sections render (profilePagesReady / showcaseReady). */
let pfPicks = []; // [{ comic_id, note }] in show order, at most 8
function wireBioCount() {
  const bio = $("#pf-bio");
  const count = $("#pf-bio-count");
  if (!bio || !count) return;
  bio.addEventListener("input", () => { count.textContent = String(bio.value.length); });
}
let bannerBusy = false;
function setPfBannerStatus(text) {
  const s = $("#pf-banner-status");
  if (s) { s.hidden = false; s.textContent = text; }
}
async function uploadBannerPhoto(file) {
  let blob = file;
  let contentType = file.type || "image/jpeg";
  try {
    const dataUrl = await photoDataUrl(file);
    if (dataUrl) {
      blob = await (await fetch(dataUrl)).blob();
      contentType = "image/jpeg";
    }
  } catch { /* the browser couldn't convert it — send the raw file */ }
  const path = `${myProfile.id}/banner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await sb.storage.from("profile-media").upload(path, blob, { upsert: true, contentType });
  if (error) throw error;
  const { data } = sb.storage.from("profile-media").getPublicUrl(path);
  return data.publicUrl;
}
async function onBannerPhotoChosen(file) {
  if (!file || !myProfile || bannerBusy) return;
  bannerBusy = true;
  setPfBannerStatus("Uploading your banner…");
  try {
    const url = await uploadBannerPhoto(file);
    const { error } = await sb.from("collectors").update({ banner_url: url }).eq("id", myProfile.id);
    if (error) throw error;
    myProfile = { ...myProfile, banner_url: url };
    const pub = profiles.find((x) => x.id === myProfile.id);
    if (pub) pub.banner_url = url;
    const prev = $(".pf-banner-preview");
    if (prev) prev.innerHTML = `<img src="${esc(url)}" alt="" />`;
    setPfBannerStatus("Banner saved — it's live on your profile page.");
    render();
  } catch {
    setPfBannerStatus("That banner didn't save — try again in a moment.");
  } finally {
    bannerBusy = false;
  }
}
async function onBannerRemove() {
  if (!myProfile || bannerBusy) return;
  bannerBusy = true;
  setPfBannerStatus("Removing your banner…");
  try {
    const { error } = await sb.from("collectors").update({ banner_url: null }).eq("id", myProfile.id);
    if (error) throw error;
    myProfile = { ...myProfile, banner_url: null };
    const pub = profiles.find((x) => x.id === myProfile.id);
    if (pub) pub.banner_url = null;
    const prev = $(".pf-banner-preview");
    if (prev) prev.innerHTML = `<div class="profile-banner-default" aria-hidden="true"></div>`;
    const btn = $("#pf-banner-remove");
    if (btn) btn.remove();
    setPfBannerStatus("Banner removed — the site colours are back.");
    render();
  } catch {
    setPfBannerStatus("That didn't work — try again in a moment.");
  } finally {
    bannerBusy = false;
  }
}
function wireBannerPhoto() {
  const cam = $("#pf-banner-camera");
  const pick = $("#pf-banner-pick");
  if (!cam || !pick) return;
  const onPick = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (file) onBannerPhotoChosen(file);
  };
  cam.addEventListener("change", onPick);
  pick.addEventListener("change", onPick);
  const remove = $("#pf-banner-remove");
  if (remove) remove.addEventListener("click", onBannerRemove);
}
function setPfShelfStatus(text) {
  const s = $("#pf-shelf-status");
  if (s) { s.hidden = false; s.textContent = text; }
}
function updatePfPickRows() {
  document.querySelectorAll("[data-pick-row]").forEach((row) => {
    const idx = pfPicks.findIndex((x) => x.comic_id === row.dataset.pickRow);
    const btn = row.querySelector("[data-pick-toggle]");
    const ord = row.querySelector("[data-pick-order]");
    if (btn) btn.setAttribute("aria-pressed", String(idx >= 0));
    if (ord) ord.textContent = idx >= 0 ? `#${idx + 1} OF 8` : "";
    row.classList.toggle("picked", idx >= 0);
  });
}
function initTopShelfPicker() {
  const list = $("#pf-showcase-list");
  pfPicks = [];
  if (!list || !myProfile) return;
  pfPicks = showcaseFor(myProfile.id).map((s) => ({ comic_id: s.comic_id, note: s.note || "" }));
  pfPicks.forEach((pk) => {
    const inp = list.querySelector(`[data-pick-note="${pk.comic_id}"]`);
    if (inp) inp.value = pk.note;
  });
  updatePfPickRows();
  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-toggle]");
    if (!btn) return;
    const id = btn.dataset.pickToggle;
    const i = pfPicks.findIndex((x) => x.comic_id === id);
    if (i >= 0) {
      pfPicks.splice(i, 1);
    } else if (pfPicks.length >= 8) {
      setPfShelfStatus("That's 8 — your Top Shelf is full. Tap a pick to take it off before adding another.");
      return;
    } else {
      const inp = list.querySelector(`[data-pick-note="${id}"]`);
      pfPicks.push({ comic_id: id, note: inp ? inp.value : "" });
    }
    updatePfPickRows();
  });
  list.addEventListener("input", (e) => {
    const inp = e.target.closest("[data-pick-note]");
    if (!inp) return;
    const pk = pfPicks.find((x) => x.comic_id === inp.dataset.pickNote);
    if (pk) pk.note = inp.value;
  });
}
async function onProfileSubmit(e) {
  e.preventDefault();
  if (busy) return;
  busy = true;
  const err = $("#pf-error");
  err.textContent = "";
  try {
    const fields = {
      display_name: $("#pf-name").value.trim(),
      city: $("#pf-city").value.trim(),
      bio: $("#pf-bio").value.trim(),
      avatar_color: $("#pf-color").value,
    };
    // Message style rides this same save, but only when its section
    // was rendered — an existing profile and the msg_color/msg_font
    // columns in place (add-message-style.sql). Empty picks save as
    // NULL, which is the site defaults.
    const msgColorEl = $("#pf-msg-color");
    if (myProfile && msgColorEl) {
      fields.msg_color = msgHexOk(msgColorEl.value) ? msgColorEl.value.toUpperCase() : null;
      const msgFontEl = $("#pf-msg-font");
      fields.msg_font = msgFontEl && MSG_FONTS.some((f) => f.key === msgFontEl.value) ? msgFontEl.value : null;
    }
    // Profile-page fields ride this same save, but only when their
    // sections were rendered — an existing profile and the
    // add-profile-pages.sql columns in place. Collecting since is
    // a plain year; links are capped at 3 by the form itself and
    // re-checked here so a bad address never reaches the page.
    const sinceEl = $("#pf-since");
    if (myProfile && sinceEl) {
      const yearNow = new Date().getFullYear();
      const sinceRaw = sinceEl.value.trim();
      if (sinceRaw) {
        const yr = parseInt(sinceRaw, 10);
        if (!Number.isInteger(yr) || yr < 1950 || yr > yearNow) {
          throw new Error(`Collecting since needs to be a year between 1950 and ${yearNow} — or leave it empty.`);
        }
        fields.collecting_since = yr;
      } else {
        fields.collecting_since = null;
      }
      const wingPicks = [...document.querySelectorAll(".pf-interest:checked")].map((x) => x.value);
      const otherPicks = ($("#pf-interests-other")?.value || "")
        .split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
      fields.interests = [...wingPicks, ...otherPicks];
      const links = [];
      for (let i = 0; i < 3; i++) {
        const label = ($(`#pf-link-label-${i}`)?.value || "").trim();
        const url = ($(`#pf-link-url-${i}`)?.value || "").trim();
        if (!url) continue;
        if (!/^https?:\/\//i.test(url)) {
          throw new Error("Links need to start with https:// — check the web addresses and try again.");
        }
        links.push({ label: label || url, url });
      }
      fields.links = links;
    }
    if (!fields.display_name) throw new Error("Give your shelf a display name.");
    if (myProfile) {
      const { error } = await sb.from("collectors").update(fields).eq("id", myProfile.id);
      if (error) throw error;
      // The Top Shelf picks save with the form: replace my rows
      // with the current picks, in tap order. Only when the picker
      // was rendered (showcase table in place, profile is mine).
      if (showcaseReady && $("#pf-showcase-list")) {
        const { error: delErr } = await sb.from("showcase_items").delete().eq("collector_id", myProfile.id);
        if (delErr) throw delErr;
        if (pfPicks.length) {
          const rows = pfPicks.map((pk, i) => ({
            collector_id: myProfile.id,
            comic_id: pk.comic_id,
            position: i + 1,
            note: (pk.note || "").trim() || null,
          }));
          const { error: insErr } = await sb.from("showcase_items").insert(rows);
          if (insErr) throw insErr;
        }
        allShowcase = [...allShowcase.filter((s) => s.collector_id !== myProfile.id),
          ...pfPicks.map((pk, i) => ({ collector_id: myProfile.id, comic_id: pk.comic_id, position: i + 1, note: (pk.note || "").trim() || null }))];
      }
      setNotice("Profile saved.");
    } else {
      const handle = $("#pf-handle").value.trim().toLowerCase();
      if (!handle) throw new Error("Pick a handle.");
      const payload = { ...fields, handle, auth_user_id: user.id };
      const { error } = await sb.from("collectors").insert(payload);
      if (error) {
        if (/duplicate|unique/i.test(error.message)) throw new Error("That handle is taken — try another.");
        throw error;
      }
      setNotice("Profile created — welcome to Magic City Fandom! Add your first book from your shelf.");
    }
    closeModal();
    await refreshAll();
    setView({ kind: "shelf" });
  } catch (ex) {
    err.textContent = ex.message || "That didn't work — try again.";
  } finally {
    busy = false;
  }
}

/* ---------------- comic add / edit ---------------- */
/* Per-wing form shapes (the wing restructure, 2026-12-15). The
   comic form is the original; every other wing reuses the same
   skeleton with its own labels, field set and suggestion lists,
   mapped onto the shared comics columns the way the approved
   expansion plan lays out: a card's number rides issue, its set
   rides line, its finish rides format; a figure's line rides
   line and its condition rides format; a game's platform rides
   line and its region rides edition; a costume's source rides
   line and its build stage rides format. Cosplay is
   showcase-only: no graded, no signed, no sell section, no
   private numbers — and the submit never writes a values row
   for it. The per-wing collector fields (2026-12-15, modelled
   on the big catalog sites — CLZ/MyAnimeList, PSA/TCGplayer,
   hobbyDB/ActionFigure411, PriceCharting, Cosplay.com) add the
   questions each wing's collectors actually ask: a manga's
   creator and demographic, a card's rarity, parallel, raw
   condition and slab company + cert, a figure's universe,
   scale and year, a game's edition and slab company, a
   costume's made/bought pick and public build story. Most ride
   columns that were already there (demographic on line, the
   parallel / edition / made picks on variant); the rest ride
   the nine columns of supabase/add-wing-fields.sql. The comic
   config below is untouched — the comic form is the original. */
function wingFormConfig(cat) {
  switch (cat) {
    case "manga": return {
      finder: "photo", photoLabel: "Cover photo",
      titleLabel: "Series *", issueLabel: "Volume", issuePlaceholder: "Vol. 3",
      creatorField: { label: "Creator (author / artist)", placeholder: "Eiichiro Oda" },
      lineField: { label: "Demographic", placeholder: "Sh\u014dnen", list: MANGA_DEMOGRAPHICS },
      formatLabel: "Format", formatOptions: MANGA_FORMATS,
      editionLabel: "Edition / language", editionPlaceholder: "English",
      editionList: ["English", "Japanese", "1st Edition", "Deluxe Edition"],
      publisherMode: "datalist", publisherLabel: "Publisher", publisherList: MANGA_PUBLISHERS, publisherPlaceholder: "Viz Media",
      yearField: true,
      variantField: false, coverTypes: false, graded: true, signed: true, privateNumbers: true,
    };
    case "cards": return {
      finder: "photo", photoLabel: "Card photo",
      titleLabel: "Card name *", issueLabel: "Card number", issuePlaceholder: "#4",
      lineField: { label: "Set", placeholder: "Base Set", list: CARDS_SETS },
      formatLabel: "Finish", formatOptions: CARDS_FORMATS,
      editionLabel: "Edition", editionPlaceholder: "1st Edition",
      editionList: ["1st Edition", "Unlimited", "Shadowless", "Promo"],
      publisherMode: "datalist", publisherLabel: "Game / franchise", publisherList: CARDS_FRANCHISES, publisherPlaceholder: "Pokémon",
      yearField: true,
      rarityField: { label: "Rarity", placeholder: "Holo Rare", list: CARDS_RARITIES },
      variantField: true, variantLabel: "Parallel / variant", variantPlaceholder: "Gold Refractor \u2014 042/149", variantList: [],
      conditionField: { label: "Condition", options: CARDS_CONDITIONS },
      graders: CARDS_GRADERS,
      coverTypes: false, graded: true, signed: true, privateNumbers: true,
    };
    case "figures": return {
      finder: "photo", photoLabel: "Figure photo",
      titleLabel: "Figure / character *", issueLabel: null, issuePlaceholder: "",
      franchiseField: { label: "Universe", placeholder: "Marvel", list: FIGURES_UNIVERSES },
      lineField: { label: "Line / series", placeholder: "Marvel Legends", list: FIGURES_LINES },
      formatLabel: "Condition", formatOptions: FIGURES_FORMATS,
      editionLabel: "Exclusive / variant", editionPlaceholder: "SDCC Exclusive",
      editionList: ["SDCC Exclusive", "Convention Exclusive", "Store Exclusive", "Chase"],
      publisherMode: "datalist", publisherLabel: "Maker", publisherList: FIGURES_MAKERS, publisherPlaceholder: "Hasbro",
      yearField: true,
      scaleField: { label: "Scale", options: FIGURES_SCALES },
      variantField: false, coverTypes: false, graded: false, signed: true, privateNumbers: true,
    };
    case "games": return {
      finder: "photo", photoLabel: "Game photo",
      titleLabel: "Game title *", issueLabel: null, issuePlaceholder: "",
      lineField: { label: "Platform", placeholder: "NES", list: GAMES_PLATFORMS },
      formatLabel: "Format", formatOptions: GAMES_FORMATS,
      editionLabel: "Region", editionPlaceholder: "NTSC",
      editionList: GAMES_REGIONS,
      publisherMode: "datalist", publisherLabel: "Publisher", publisherList: GAMES_PUBLISHERS, publisherPlaceholder: "Nintendo",
      yearField: true,
      variantField: true, variantLabel: "Edition / variant", variantPlaceholder: "First Print", variantList: GAMES_VARIANTS,
      graders: GAMES_GRADERS,
      coverTypes: false, graded: true, signed: true, privateNumbers: true,
    };
    case "cosplay": return {
      finder: "photo", photoLabel: "Costume photos",
      titleLabel: "Character *", issueLabel: null, issuePlaceholder: "",
      lineField: { label: "Source series / franchise", placeholder: "Marvel", list: COSPLAY_SOURCES },
      formatLabel: "Build stage", formatOptions: COSPLAY_FORMATS,
      editionLabel: "Version", editionPlaceholder: "Classic suit",
      editionList: [],
      publisherMode: "none", publisherLabel: "Publisher", publisherList: [], publisherPlaceholder: "",
      variantSelect: { label: "How it was made", options: COSPLAY_MADE },
      descriptionField: { label: "Build story", placeholder: "The parts, what you made and what you bought, the events you've worn it to, photo credits\u2026" },
      variantField: false, coverTypes: false, graded: false, signed: false, privateNumbers: false,
    };
    default: return {
      finder: "identify", photoLabel: "Find your book",
      titleLabel: "Title *", issueLabel: "Issue", issuePlaceholder: "#1",
      lineField: null,
      formatLabel: "Format", formatOptions: null,
      editionLabel: "Edition", editionPlaceholder: "",
      editionList: [],
      publisherMode: "select", publisherLabel: "Publisher", publisherList: [], publisherPlaceholder: "",
      variantField: true, coverTypes: true, graded: true, signed: true, privateNumbers: true,
    };
  }
}
function comicFormHtml(c, prefill = null, category = null) {
  const v = c ? myValues.get(c.id) : null;
  const status = c?.status || "owned";
  // The wing shapes the form: an edit keeps the item's stored wing
  // (fixed on edit — switching would orphan the comic-only fields),
  // an add follows the wing picked in the "What are you adding?"
  // chooser. Everything below that is not wing-specific — photos,
  // graded, signed, status, the private numbers — is shared.
  const cat = c ? categoryOf(c) : (Object.prototype.hasOwnProperty.call(WINGS, category) ? category : "comic");
  const W = WINGS[cat];
  const cfg = wingFormConfig(cat);
  const isComic = cat === "comic";
  // A saved format that isn't in the stock list stays on the list,
  // so nothing a member picked ever vanishes.
  const formatSel = c?.format || "";
  const formatList = cfg.formatOptions
    ? [...cfg.formatOptions, ...(formatSel && !cfg.formatOptions.includes(formatSel) ? [formatSel] : [])]
    : [];
  // Graded is derived from the grade itself — there is no separate
  // flag to store. Any grade carrying a number (a plain "9.6" from
  // this form, or a legacy "CGC 9.6" / "CBCS 9.8") opens with the
  // Graded box ticked and just the number in the grade box; no number
  // means a raw book. A found book's grade lands the same way via
  // prefill, so an identified grade is never dropped.
  const gradeNum = gradeNumberOf(c?.grade || prefill?.grade || "");
  // Cover-type chips: the stock list plus any type already saved on the
  // book that isn't in the list, so nothing a member picked ever vanishes.
  const coverTypeSel = c ? coverTypesOf(c) : coverTypesOf(prefill);
  const coverTypeList = [...COVER_TYPES, ...coverTypeSel.filter((t) => !COVER_TYPES.includes(t))];
  // The per-wing fields' saved picks, with the same rule as the
  // format list: a saved value that isn't in the stock list stays
  // on the list, so nothing a member picked ever vanishes.
  const creatorList = [...new Set([...gallery, ...myComics].map((x) => String(x?.creator || "").trim()).filter(Boolean))].sort();
  const withSaved = (options, saved) => [...options, ...(saved && !options.includes(saved) ? [saved] : [])];
  const variantSel = c?.variant || "";
  const scaleList = cfg.scaleField ? withSaved(cfg.scaleField.options, c?.scale || "") : [];
  const graderList = cfg.graders ? withSaved(cfg.graders, c?.grader || "") : [];
  const conditionList = cfg.conditionField ? withSaved(cfg.conditionField.options, c?.condition || "") : [];
  const madeList = cfg.variantSelect ? withSaved(cfg.variantSelect.options, variantSel) : [];
  return `
    ${prefill ? `<p class="scan-status" style="margin:0 0 .75rem">Pre-filled from Book Search — check it over, then save.</p>` : ""}
    ${!isComic ? `<p class="form-note" style="margin:0 0 .75rem">${W.emoji} ${c ? `This ${W.itemNoun} lives in <strong>${W.hallName}</strong> — its wing stays fixed on edit.` : `Adding to <strong>${W.hallName}</strong>.`}</p>` : ""}
    <section class="find-book" aria-labelledby="cf-find-book">
      <span class="label" id="cf-find-book">${cfg.photoLabel}</span>
      ${cfg.finder === "identify"
        ? `<p class="form-note" style="margin-bottom:.6rem">Take a photo of the cover — or of the slab label — and the site searches the web for that cover, identifies the book, and fills in what it finds. The match is made from the artwork itself, so even a cover with no title on it (a virgin cover) can be found. Nothing is saved until you check it over and save.${c?.cover_url ? " A cover photo is already set — a new photo replaces it." : ""} The photo becomes the book's cover when you save.</p>`
        : `<p class="form-note" style="margin-bottom:.6rem">Take or pick a photo of the ${W.itemNoun} — it becomes the cover on your shelf.${c?.cover_url ? " A cover photo is already set — a new photo replaces it." : ""} The cover-finder is trained on comic covers, so ${W.name.toLowerCase()} ${W.itemNoun}s are shelved by hand — it only takes a moment.</p>`}
      <div class="photo-actions">
        <label class="btn btn-pink photo-btn" for="cf-photo-camera">📷 Take a photo</label>
        <label class="btn btn-blue photo-btn" for="cf-photo-pick">Pick a photo</label>
      </div>
      <input class="photo-input" id="cf-photo-camera" type="file" accept="image/*" capture="environment" />
      <input class="photo-input" id="cf-photo-pick" type="file" accept="image/*" />
      ${c?.cover_url ? `<img id="cf-photo-preview" class="photo-preview" alt="Cover photo for this book" src="${esc(c.cover_url)}" />` : `<img id="cf-photo-preview" class="photo-preview" alt="Cover photo for this book" hidden />`}
      ${cfg.finder === "identify" ? `<p class="scan-status" id="cf-scan-status" role="status" hidden></p>
      <div id="cf-match-alts" class="filter-row" style="margin-top:.5rem" hidden></div>` : ""}
    </section>
    <section class="extra-photos" aria-labelledby="cf-extra-photos">
      <span class="label" id="cf-extra-photos">More photos of this ${W.itemNoun}</span>
      <p class="form-note" style="margin-bottom:.6rem">Add the back cover, corner or page close-ups, or a photo of the certificate — buyers judge condition from these. Up to ${MAX_BOOK_PHOTOS} photos in total: the cover above plus up to ${MAX_EXTRA_PHOTOS} more here.</p>
      <p class="photo-count" id="cf-photo-count" role="status"></p>
      <div class="extra-photo-list" id="cf-extra-list"></div>
      <div class="photo-actions">
        <label class="btn btn-pink photo-btn" for="cf-extra-camera">📷 Take a photo</label>
        <label class="btn btn-blue photo-btn" for="cf-extra-pick">Pick photos</label>
      </div>
      <input class="photo-input" id="cf-extra-camera" type="file" accept="image/*" capture="environment" />
      <input class="photo-input" id="cf-extra-pick" type="file" accept="image/*" multiple />
    </section>
    <div class="field"><label class="label" for="cf-title">${cfg.titleLabel}</label>
      <input class="input" id="cf-title" required maxlength="160" value="${esc(c?.title || prefill?.title || "")}" /></div>
    ${cfg.issueLabel ? `<div class="field"><label class="label" for="cf-issue">${cfg.issueLabel}</label>
      <input class="input" id="cf-issue" maxlength="30" value="${esc(c?.issue || prefill?.issue || "")}" placeholder="${esc(cfg.issuePlaceholder)}" /></div>` : ""}
    ${cfg.creatorField ? `<div class="field"><label class="label" for="cf-creator">${cfg.creatorField.label}</label>
      <input class="input" id="cf-creator" maxlength="120" list="cf-creator-list" placeholder="${esc(cfg.creatorField.placeholder)}" value="${esc(c?.creator || "")}" autocomplete="off" />
      ${creatorList.length ? `<datalist id="cf-creator-list">${creatorList.map((x) => `<option value="${esc(x)}"></option>`).join("")}</datalist>` : ""}</div>` : ""}
    ${cfg.franchiseField ? `<div class="field"><label class="label" for="cf-franchise">${cfg.franchiseField.label}</label>
      <input class="input" id="cf-franchise" maxlength="120" list="cf-franchise-list" placeholder="${esc(cfg.franchiseField.placeholder)}" value="${esc(c?.franchise || "")}" />
      <datalist id="cf-franchise-list">${cfg.franchiseField.list.map((x) => `<option value="${esc(x)}"></option>`).join("")}</datalist></div>` : ""}
    ${cfg.lineField ? `<div class="field"><label class="label" for="cf-line">${cfg.lineField.label}</label>
      <input class="input" id="cf-line" maxlength="120" list="cf-line-list" placeholder="${esc(cfg.lineField.placeholder)}" value="${esc(c?.line || "")}" />
      <datalist id="cf-line-list">${cfg.lineField.list.map((x) => `<option value="${esc(x)}"></option>`).join("")}</datalist></div>` : ""}
    ${cfg.formatOptions ? `<div class="field"><label class="label" for="cf-format">${cfg.formatLabel}</label>
      <select class="input" id="cf-format"><option value="" ${!formatSel ? "selected" : ""}>—</option>${formatList.map((f) => `<option value="${esc(f)}" ${f === formatSel ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div>
    <div class="field"><label class="label" for="cf-edition">${cfg.editionLabel}</label>
      <input class="input" id="cf-edition" maxlength="120" list="cf-edition-list" placeholder="${esc(cfg.editionPlaceholder)}" value="${esc(c?.edition || "")}" />
      ${cfg.editionList.length ? `<datalist id="cf-edition-list">${cfg.editionList.map((x) => `<option value="${esc(x)}"></option>`).join("")}</datalist>` : ""}</div>` : ""}
    ${cfg.publisherMode === "select" ? `<div class="field"><label class="label" for="cf-publisher">${cfg.publisherLabel}</label>
      <select class="input" id="cf-publisher">${PUBLISHERS.map((pub) => `<option ${pub === (c?.publisher || prefill?.publisher || "Marvel") ? "selected" : ""}>${esc(pub)}</option>`).join("")}</select></div>`
    : cfg.publisherMode === "datalist" ? `<div class="field"><label class="label" for="cf-publisher">${cfg.publisherLabel}</label>
      <input class="input" id="cf-publisher" maxlength="120" list="cf-pub-list" placeholder="${esc(cfg.publisherPlaceholder)}" value="${esc(c?.publisher || "")}" />
      <datalist id="cf-pub-list">${cfg.publisherList.map((p) => `<option value="${esc(p)}"></option>`).join("")}</datalist></div>` : ""}
    ${cfg.yearField ? `<div class="field"><label class="label" for="cf-year">Release year</label>
      <input class="input" id="cf-year" type="number" min="1800" max="2100" step="1" inputmode="numeric" placeholder="1997" value="${esc(c?.release_year ?? "")}" /></div>` : ""}
    ${cfg.scaleField ? `<div class="field"><label class="label" for="cf-scale">${cfg.scaleField.label}</label>
      <select class="input" id="cf-scale"><option value="" ${!c?.scale ? "selected" : ""}>—</option>${scaleList.map((s) => `<option value="${esc(s)}" ${s === (c?.scale || "") ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>` : ""}
    ${cfg.rarityField ? `<div class="field"><label class="label" for="cf-rarity">${cfg.rarityField.label}</label>
      <input class="input" id="cf-rarity" maxlength="60" list="cf-rarity-list" placeholder="${esc(cfg.rarityField.placeholder)}" value="${esc(c?.rarity || "")}" />
      <datalist id="cf-rarity-list">${cfg.rarityField.list.map((x) => `<option value="${esc(x)}"></option>`).join("")}</datalist></div>` : ""}
    ${cfg.variantField ? `<div class="field"><label class="label" for="cf-variant">${cfg.variantLabel || "Variant / edition"}</label>
      <input class="input" id="cf-variant" maxlength="200" ${cfg.variantPlaceholder ? `placeholder="${esc(cfg.variantPlaceholder)}"` : ""} ${cfg.variantList && cfg.variantList.length ? `list="cf-variant-list"` : ""} value="${esc(c?.variant || prefill?.variant || "")}" />
      ${cfg.variantList && cfg.variantList.length ? `<datalist id="cf-variant-list">${cfg.variantList.map((x) => `<option value="${esc(x)}"></option>`).join("")}</datalist>` : ""}</div>` : ""}
    ${cfg.variantSelect ? `<div class="field"><label class="label" for="cf-variant">${cfg.variantSelect.label}</label>
      <select class="input" id="cf-variant"><option value="" ${!variantSel ? "selected" : ""}>—</option>${madeList.map((s) => `<option value="${esc(s)}" ${s === variantSel ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>` : ""}
    ${cfg.descriptionField ? `<div class="field"><label class="label" for="cf-description">${cfg.descriptionField.label}</label>
      <textarea class="input" id="cf-description" rows="4" maxlength="2000" placeholder="${esc(cfg.descriptionField.placeholder)}">${esc(c?.description || "")}</textarea>
      <p class="form-note" style="margin:.35rem 0 0">Public — this story shows on your costume's page for everyone to read.</p></div>` : ""}
    ${cfg.conditionField ? `<div class="field" id="cf-condition-wrap" ${gradeNum ? 'style="display:none"' : ""}><label class="label" for="cf-condition">${cfg.conditionField.label}</label>
      <select class="input" id="cf-condition"><option value="" ${!c?.condition ? "selected" : ""}>—</option>${conditionList.map((s) => `<option value="${esc(s)}" ${s === (c?.condition || "") ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
      <p class="form-note" style="margin:.35rem 0 0">For a raw card — tick Graded below instead if it's in a slab.</p></div>` : ""}
    ${cfg.graded ? `<div class="field"><label class="check"><input type="checkbox" id="cf-graded" ${gradeNum ? "checked" : ""} /> Graded</label>
      <div id="cf-grade-wrap" ${gradeNum ? "" : 'style="display:none"'} style="margin-top:.45rem"><label class="label" for="cf-grade">Grade (1.0 to 10.0)</label>
        <input class="input" id="cf-grade" type="number" min="1" max="10" step="0.1" inputmode="decimal" placeholder="9.8" list="cf-grade-steps" value="${esc(gradeNum)}" ${gradeNum ? "" : "disabled"} />
        ${cfg.graders ? `<div style="margin-top:.45rem"><label class="label" for="cf-grader">Grading company</label>
          <select class="input" id="cf-grader"><option value="" ${!c?.grader ? "selected" : ""}>—</option>${graderList.map((s) => `<option value="${esc(s)}" ${s === (c?.grader || "") ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
        <div style="margin-top:.45rem"><label class="label" for="cf-cert">Cert number</label>
          <input class="input" id="cf-cert" maxlength="60" value="${esc(c?.cert_number || "")}" placeholder="The number on the slab label" /></div>` : ""}</div>
      <datalist id="cf-grade-steps">${GRADE_STEPS.map((g) => `<option value="${esc(g)}"></option>`).join("")}</datalist></div>` : ""}
    ${cfg.signed ? `<div class="field" style="display:flex;gap:1.25rem;flex-wrap:wrap"><label class="check"><input type="checkbox" id="cf-signed" ${c?.is_signed ? "checked" : ""} /> Signed</label><label class="check"><input type="checkbox" id="cf-remark" ${c?.has_remark ? "checked" : ""} /> Has a remark</label></div>
    <div class="field" id="cf-signedby-wrap" ${c?.is_signed ? "" : 'style="display:none"'}><label class="label" for="cf-signedby">Signed by (artist name)</label>
      <input class="input" id="cf-signedby" maxlength="120" value="${esc(c?.signed_by || "")}" placeholder="Who signed it — e.g. Rob Liefeld" autocomplete="off" />
      <div class="signer-suggest" id="cf-signedby-suggest" hidden></div></div>
    <div class="field"><label class="check"><input type="checkbox" id="cf-coa" ${c?.has_coa ? "checked" : ""} /> COA — comes with a Certificate of Authenticity</label></div>` : ""}
    ${cfg.coverTypes ? `<div class="field"><span class="label">Cover type — tap all that fit</span>
      <div class="filter-row" id="cf-cover-types" style="margin-top:.35rem">${coverTypeList.map((t) => `<button type="button" class="chip" data-cover-type="${esc(t)}" aria-pressed="${coverTypeSel.includes(t) ? "true" : "false"}">${esc(t)}</button>`).join("")}</div></div>` : ""}
    ${MARKET_OPEN && cat !== "cosplay" ? `<section class="sell-trade" aria-labelledby="cf-sell-trade">
      <span class="label" id="cf-sell-trade">Sell or trade — the Market</span>
      <div class="field" style="margin-top:.45rem"><label class="check"><input type="checkbox" id="cf-listed" ${status === "for_sale" ? "checked" : ""} /> List this book in the Market</label></div>
      <div id="cf-listing-wrap" ${status === "for_sale" ? "" : 'style="display:none"'}>
        <div class="field"><label class="label" for="cf-asking">Asking price ($) — public, it's your offer to everyone</label>
          <input class="input" id="cf-asking" inputmode="decimal" value="${esc(centsToDollars(c?.asking_price_cents))}" placeholder="25" /></div>
        <div class="field"><span class="label">Payment methods I accept</span>
          <div class="pay-checks" id="cf-pay-checks">${PAYMENT_METHODS.map((m) => `<label class="check"><input type="checkbox" name="cf-pay" value="${esc(m)}" ${paymentMethodsOf(c).includes(m) ? "checked" : ""} /> ${esc(m)}</label>`).join("")}</div>
          <p class="form-note" style="margin:.35rem 0 0">Shown on your listing so a buyer knows how they can pay you directly. Buyers can also pay by card at checkout once your payouts are set up (below).</p></div>
        <div class="field" id="cf-pay-other-wrap" ${paymentMethodsOf(c).includes("Other") ? "" : 'style="display:none"'}><label class="label" for="cf-pay-other">Other — how?</label>
          <input class="input" id="cf-pay-other" maxlength="120" value="${esc(c?.payment_other || "")}" placeholder="e.g. Apple Pay, bank transfer" /></div>
        <div class="field"><label class="check"><input type="checkbox" id="cf-trades" ${c?.open_to_trades ? "checked" : ""} /> Open to trades — members can offer me their books (plus cash) for this one</label></div>
        ${myProfile && !myProfile.stripe_payouts_enabled ? `<p class="form-note" style="margin:.35rem 0 0">Want buyers to pay by card? Set up payouts with Stripe — it's one-time, on My Shelf under "Selling payouts". Until then, buyers arrange payment with you directly.</p>` : ""}
      </div>
    </section>` : ""}
    <div class="field"><label class="label" for="cf-status">Status</label>
      <select class="input" id="cf-status">
        ${[["owned", "On my shelf"], ["for_sale", "For sale"], ["wishlist", "Wishlist"], ["sold", "Sold"]].map(([val, label]) => `<option value="${val}" ${val === status ? "selected" : ""}>${label}</option>`).join("")}
      </select></div>
    ${cfg.privateNumbers ? `<h3 style="font-size:15px;margin:1rem 0 .5rem">Your private numbers — only you ever see these</h3>
    <div class="field"><label class="label" for="cf-paid">What you paid ($)</label>
      <input class="input" id="cf-paid" inputmode="decimal" value="${esc(centsToDollars(v?.purchase_price_cents))}" /></div>
    <div class="field"><label class="label" for="cf-date">Purchase date</label>
      <input class="input" id="cf-date" type="date" value="${esc(v?.purchase_date || "")}" /></div>
    <div class="field"><label class="label" for="cf-source">Bought from (seller / shop)</label>
      <input class="input" id="cf-source" maxlength="160" value="${esc(v?.source || "")}" /></div>
    <div class="field"><label class="label" for="cf-notes">Notes</label>
      <textarea class="input" id="cf-notes" rows="2" maxlength="500">${esc(v?.notes || prefill?.notes || "")}</textarea></div>` : ""}`;
}
// Adding starts category-first (Phase 0 of the fandom expansion):
// "What are you adding?" — one bordered box per wing, Joshua's
// standing form rule — and the pick decides which form opens. The
// comic path from here is the exact form the site has always had.
const ADD_CHOICES = {
  comic: ["Comic Book", "The Comics Hall — issues, variants, slabs."],
  manga: ["Manga", "The Manga Wing — series and volumes."],
  cards: ["Trading Card", "The Card Vault — Pokémon, sports and movie cards."],
  figures: ["Action Figure", "The Figure Floor — figures, statues, busts."],
  games: ["Video Game", "The Game Vault — cartridges, discs and sealed grails."],
  cosplay: ["Cosplay Costume", "The Cosplay Corner — builds, progress shots, finished looks."],
};
function openAddChooser() {
  openModal(`
    ${modalHead("ADD TO YOUR SHELF")}
    <p class="form-note" style="margin:0 0 .85rem">What are you adding?</p>
    <div class="wing-choices">
      ${WING_ORDER.map((w) => `<button type="button" class="wing-choice" data-action="add-category" data-category="${w}">
        <span class="wing-choice-emoji" aria-hidden="true">${WINGS[w].emoji}</span>
        <span class="wing-choice-name">${ADD_CHOICES[w][0]}</span>
        <span class="wing-choice-sub">${ADD_CHOICES[w][1]}</span>
      </button>`).join("")}
    </div>`, true);
}
function openComicForm(comicId = null, prefill = null, category = null) {
  const c = comicId ? myComics.find((x) => x.id === comicId) : null;
  if (comicId && !c) return;
  const formCat = c ? categoryOf(c) : (Object.prototype.hasOwnProperty.call(WINGS, category) ? category : "comic");
  openModal(`
    ${modalHead(c ? WINGS[formCat].editTitle : WINGS[formCat].addTitle)}
    <form id="comic-form" data-comic-id="${c?.id || ""}" data-category="${formCat}" novalidate>
      ${comicFormHtml(c, prefill, category)}
      <p class="form-error" id="cf-error"></p>
      <div class="row-actions">
        <button type="submit" class="btn btn-pink">${c ? `SAVE ${WINGS[formCat].itemNoun.toUpperCase()}` : "ADD TO MY SHELF"}</button>
        ${c ? `<button type="button" class="btn btn-danger" data-action="delete-book" data-id="${c.id}">REMOVE FROM SHELF</button>` : ""}
      </div>
    </form>`, true);
  const ctWrap = $("#cf-cover-types");
  if (ctWrap) ctWrap.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cover-type]");
    if (btn) btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") === "true" ? "false" : "true");
  });
  comicPhotoFile = null;
  comicFormCoverUrl = c?.cover_url || "";
  comicExtraPhotos = extraPhotosOf(c).map((url) => ({ kind: "url", url }));
  renderExtraPhotos();
  for (const inputId of ["#cf-photo-camera", "#cf-photo-pick"]) {
    const input = $(inputId);
    if (input) input.addEventListener("change", () => {
      const f = input.files?.[0];
      // A non-comic photo just becomes the cover — the identifier
      // is trained on comic covers, so it never runs for the wings.
      if (f) (formCat === "comic" ? onCoverPhotoChosen : onMangaCoverPhotoChosen)(f);
    });
  }
  for (const inputId of ["#cf-extra-camera", "#cf-extra-pick"]) {
    const input = $(inputId);
    if (input) input.addEventListener("change", () => {
      addExtraPhotoFiles([...(input.files || [])]);
      input.value = "";
    });
  }
  const extraList = $("#cf-extra-list");
  if (extraList) extraList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove-extra]");
    if (!btn) return;
    const item = comicExtraPhotos[Number(btn.dataset.removeExtra)];
    if (item?.kind === "file" && item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    comicExtraPhotos.splice(Number(btn.dataset.removeExtra), 1);
    renderExtraPhotos();
  });
  // Wing forms without the signed row (cosplay) skip this wiring.
  const signedEl = $("#cf-signed");
  if (signedEl) signedEl.addEventListener("change", (e) => {
    $("#cf-signedby-wrap").style.display = e.target.checked ? "" : "none";
    if (!e.target.checked) $("#cf-signedby-suggest").hidden = true;
  });
  // The grade box only lives while Graded is ticked: unticked hides
  // and disables it (the book saves raw, no grade); ticking it brings
  // the box up ready for the number.
  const gradedEl = $("#cf-graded");
  if (gradedEl) gradedEl.addEventListener("change", (e) => {
    const on = e.target.checked;
    $("#cf-grade-wrap").style.display = on ? "" : "none";
    $("#cf-grade").disabled = !on;
    // A card's raw Condition pick and its slab fields trade places
    // with the tick: raw shows the condition, graded shows the
    // grade, company and cert (all inside the grade wrap above).
    const condWrap = $("#cf-condition-wrap");
    if (condWrap) condWrap.style.display = on ? "none" : "";
    if (on) $("#cf-grade").focus();
  });
  const signedByInput = $("#cf-signedby");
  const signedBySuggest = $("#cf-signedby-suggest");
  const renderSignerSuggest = () => {
    const matches = signerMatches(signedByInput.value)
      .filter((n) => n.toLowerCase() !== signedByInput.value.trim().toLowerCase());
    if (!matches.length) { signedBySuggest.hidden = true; signedBySuggest.innerHTML = ""; return; }
    signedBySuggest.innerHTML = matches.map((n) => `<button type="button" data-signer="${esc(n)}">${esc(n)}</button>`).join("");
    signedBySuggest.hidden = false;
  };
  if (signedByInput && signedBySuggest) {
  signedByInput.addEventListener("input", renderSignerSuggest);
  signedByInput.addEventListener("focus", renderSignerSuggest);
  signedByInput.addEventListener("blur", () => { setTimeout(() => { signedBySuggest.hidden = true; }, 150); });
  // mousedown fires before the input's blur, so a tap always lands.
  signedBySuggest.addEventListener("mousedown", (e) => {
    const btn = e.target.closest("[data-signer]");
    if (!btn) return;
    e.preventDefault();
    signedByInput.value = btn.dataset.signer;
    signedBySuggest.hidden = true;
  });
  }
  // "List this book in the Market" and the Status select are two faces
  // of the same fact (status = 'for_sale'); keep them in step both ways.
  // The Sell or Trade section only exists while the Market is open, so
  // the wiring is skipped entirely while it is closed.
  if (MARKET_OPEN) {
    const syncListing = () => {
      const listed = $("#cf-status").value === "for_sale";
      $("#cf-listed").checked = listed;
      $("#cf-listing-wrap").style.display = listed ? "" : "none";
    };
    $("#cf-listed").addEventListener("change", (e) => {
      if (e.target.checked) $("#cf-status").value = "for_sale";
      else if ($("#cf-status").value === "for_sale") $("#cf-status").value = "owned";
      syncListing();
    });
    $("#cf-status").addEventListener("change", syncListing);
    $("#cf-pay-checks").addEventListener("change", (e) => {
      if (e.target.name === "cf-pay" && e.target.value === "Other") {
        $("#cf-pay-other-wrap").style.display = e.target.checked ? "" : "none";
      }
    });
  }
  $("#comic-form").addEventListener("submit", onComicSubmit);
}
async function uploadPhoto(file, comicId, tag = "cover") {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const safeTag = String(tag || "photo").replace(/[^a-z0-9]/gi, "").toLowerCase() || "photo";
  const path = `${myProfile.id}/${comicId}-${safeTag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from("covers").upload(path, file, { upsert: true, contentType: file.type || "image/jpeg" });
  if (error) throw error;
  const { data } = sb.storage.from("covers").getPublicUrl(path);
  return data.publicUrl;
}
async function uploadCover(file, comicId) {
  return uploadPhoto(file, comicId, "cover");
}
// The newer comics columns arrive by one-time SQL (has_remark via
// supabase/add-has-remark.sql, cover_type via supabase/add-cover-type.sql,
// signed_by via supabase/add-signed-by.sql, extra_photos + has_coa via
// supabase/add-extra-photos-coa.sql, payment_methods + payment_other +
// open_to_trades via supabase/add-market-trades.sql, and the nine
// per-wing collector columns via supabase/add-wing-fields.sql).
// Until that SQL runs, PostgREST answers PGRST204 and names the column in
// the message — the save then drops just that field and goes through.
const OPTIONAL_COMIC_COLUMNS = ["extra_photos", "has_coa", "cover_type", "signed_by", "has_remark", "payment_methods", "payment_other", "open_to_trades", "category", "format", "edition", "line", "release_year", "creator", "franchise", "scale", "rarity", "grader", "cert_number", "condition", "description"];
function missingColumnOf(error, payload) {
  if (!error) return null;
  const msg = error.message || "";
  if (error.code !== "PGRST204" && !/column/i.test(msg)) return null;
  for (const col of OPTIONAL_COMIC_COLUMNS) {
    if (msg.includes(col) && payload && col in payload) return col;
  }
  if (error.code === "PGRST204" && payload) {
    return OPTIONAL_COMIC_COLUMNS.find((col) => col in payload) || null;
  }
  return null;
}
async function onComicSubmit(e) {
  e.preventDefault();
  if (busy) return;
  busy = true;
  const err = $("#cf-error");
  err.textContent = "";
  const form = e.target;
  const comicId = form.dataset.comicId || null;
  try {
    const status = $("#cf-status").value;
    // While the Market is closed the Sell or Trade section isn't in
    // the form at all, so a save keeps the book's stored market details
    // exactly as they were — closing the Market never rewrites data.
    const prior = comicId ? myComics.find((x) => x.id === comicId) : null;
    // The wing: an edit keeps the item's stored wing; an add takes
    // the wing the chooser stamped on the form.
    const cat = prior ? categoryOf(prior) : (Object.prototype.hasOwnProperty.call(WINGS, form.dataset.category) ? form.dataset.category : "comic");
    const W = WINGS[cat];
    const isComicForm = cat === "comic";
    const isCosplay = cat === "cosplay";
    // Field readers that tolerate a wing form simply not having
    // the element (a figure has no issue box, a costume no signed
    // box): an absent read falls back to what the item already
    // holds, so a wing save never wipes another wing's columns.
    const val = (id) => { const n = $(id); return n ? n.value : null; };
    const chk = (id) => { const n = $(id); return !!(n && n.checked); };
    const asking = isCosplay ? null : !MARKET_OPEN
      ? (prior?.asking_price_cents ?? null)
      : status === "for_sale" ? dollarsToCents($("#cf-asking").value) : null;
    if (!isCosplay && MARKET_OPEN && status === "for_sale" && (!asking || asking <= 0)) throw new Error("Name an asking price to list this book for sale.");
    // Graded ticked ⇔ a grade is saved. Unticked saves an empty grade
    // (a raw book, as always); ticked demands a number from 1.0 to
    // 10.0 and stores it as the plain number ("9.8") — anything else
    // stops the save with a notice instead of storing a bad value.
    let grade = "";
    if (chk("#cf-graded")) {
      const raw = $("#cf-grade").value.trim();
      const n = Number(raw);
      if (!raw || !Number.isFinite(n) || n < 1 || n > 10) throw new Error("Enter a grade from 1.0 to 10.0, or untick Graded");
      grade = n.toFixed(1);
    }
    const fields = {
      title: val("#cf-title").trim(),
      issue: val("#cf-issue") !== null ? val("#cf-issue").trim() : (prior?.issue || ""),
      publisher: val("#cf-publisher") !== null ? val("#cf-publisher").trim() : (prior?.publisher || ""),
      // The wing rides every save. The wing columns (line, format,
      // edition) read from the wing's own fields; a comic's stay
      // empty, exactly as they were before the wings.
      category: cat,
      format: val("#cf-format") !== null ? val("#cf-format") : (prior?.format || ""),
      edition: val("#cf-edition") !== null ? val("#cf-edition").trim() : (prior?.edition || ""),
      line: val("#cf-line") !== null ? val("#cf-line").trim() : (prior?.line || ""),
      // The variant box reads wherever the wing's form has it —
      // a comic's Variant / edition, a card's Parallel, a game's
      // Edition, a costume's How-it-was-made pick — and where a
      // form has no such box (manga, figures) the save keeps
      // whatever the column already holds, never wipes it. The
      // cover-type chips are comics-only furniture.
      variant: val("#cf-variant") !== null ? val("#cf-variant").trim() : (prior?.variant || ""),
      grade,
      is_signed: chk("#cf-signed"),
      signed_by: chk("#cf-signed") ? val("#cf-signedby").trim() : "",
      has_coa: chk("#cf-coa"),
      has_remark: chk("#cf-remark"),
      extra_photos: comicExtraPhotos.filter((x) => x.kind === "url").map((x) => x.url),
      cover_type: isComicForm ? [...document.querySelectorAll('#cf-cover-types [aria-pressed="true"]')].map((b) => b.dataset.coverType).join(", ") : (prior?.cover_type || ""),
      status,
      asking_price_cents: asking,
      // Market details from the Sell or Trade section (never on a
      // costume — cosplay is showcase-only). The picks are saved
      // even while the item is unlisted, so they are still there
      // next time it is listed; they only ever show on a live listing.
      payment_methods: !isCosplay && MARKET_OPEN
        ? [...document.querySelectorAll('input[name="cf-pay"]:checked')].map((i) => i.value).join(", ")
        : (prior?.payment_methods || ""),
      payment_other: !isCosplay && MARKET_OPEN
        ? ([...document.querySelectorAll('input[name="cf-pay"]:checked')].some((i) => i.value === "Other")
          ? $("#cf-pay-other").value.trim() : "")
        : (prior?.payment_other || ""),
      open_to_trades: !isCosplay && MARKET_OPEN ? chk("#cf-trades") : !!prior?.open_to_trades,
      // No colour picker any more: an edit keeps the item's tile colour,
      // a new item just gets one from the palette.
      cover_color: comicId ? (myComics.find((x) => x.id === comicId)?.cover_color || pickTileColor()) : pickTileColor(),
    };
    // The per-wing collector fields (add-wing-fields.sql) ride
    // non-comic saves only — the comic payload stays exactly the
    // key set it has always been. Each read tolerates the wing's
    // form not having the element and falls back to what the item
    // already holds, so a wing save can't wipe another wing's
    // columns; until the SQL runs, OPTIONAL_COMIC_COLUMNS drops
    // any of these the database doesn't know yet, one by one.
    if (!isComicForm) {
      const yearRaw = val("#cf-year");
      if (yearRaw !== null && yearRaw.trim() !== "") {
        const y = Number(yearRaw);
        if (!Number.isInteger(y) || y < 1800 || y > 2100) throw new Error("Release year needs to be a year between 1800 and 2100 — or leave it blank.");
        fields.release_year = y;
      } else {
        fields.release_year = yearRaw !== null ? null : (prior?.release_year ?? null);
      }
      fields.creator = val("#cf-creator") !== null ? val("#cf-creator").trim() : (prior?.creator || "");
      fields.franchise = val("#cf-franchise") !== null ? val("#cf-franchise").trim() : (prior?.franchise || "");
      fields.scale = val("#cf-scale") !== null ? val("#cf-scale") : (prior?.scale || "");
      fields.rarity = val("#cf-rarity") !== null ? val("#cf-rarity").trim() : (prior?.rarity || "");
      fields.grader = val("#cf-grader") !== null ? val("#cf-grader") : (prior?.grader || "");
      fields.cert_number = val("#cf-cert") !== null ? val("#cf-cert").trim() : (prior?.cert_number || "");
      fields.condition = val("#cf-condition") !== null ? val("#cf-condition") : (prior?.condition || "");
      // The build story is written for cosplay only — it's the
      // one public text a costume has. Every other wing keeps
      // whatever the column holds (always empty today).
      fields.description = isCosplay ? (val("#cf-description") ?? "") : (prior?.description || "");
    }
    if (!fields.title) throw new Error(W.titleError);
    let id = comicId;
    let payload = { ...fields };
    let writeErr = null;
    const droppedColumns = new Set();
    for (let attempt = 0; attempt < OPTIONAL_COMIC_COLUMNS.length + 1; attempt++) {
      let res;
      if (id) {
        res = await sb.from("comics").update(payload).eq("id", id);
      } else {
        res = await sb.from("comics").insert({ ...payload, collector_id: myProfile.id }).select("id").single();
        if (!res.error) id = res.data.id;
      }
      writeErr = res.error || null;
      if (!writeErr) break;
      // A one-time SQL update hasn't been run in Supabase yet — save
      // everything else rather than failing the whole book.
      const missing = missingColumnOf(writeErr, payload);
      if (!missing || !(missing in payload)) break;
      droppedColumns.add(missing);
      const { [missing]: _dropped, ...rest } = payload;
      payload = rest;
    }
    if (writeErr) throw writeErr;
    const file = comicPhotoFile;
    if (file) {
      const url = await uploadCover(file, id);
      const { error } = await sb.from("comics").update({ cover_url: url }).eq("id", id);
      if (error) throw error;
    }
    const newExtraFiles = comicExtraPhotos.filter((x) => x.kind === "file").map((x) => x.file);
    if (newExtraFiles.length && !droppedColumns.has("extra_photos")) {
      const uploaded = [];
      for (let i = 0; i < newExtraFiles.length; i++) {
        uploaded.push(await uploadPhoto(newExtraFiles[i], id, `extra${i + 1}`));
      }
      const allExtras = [...fields.extra_photos, ...uploaded].slice(0, MAX_EXTRA_PHOTOS);
      const { error } = await sb.from("comics").update({ extra_photos: allExtras }).eq("id", id);
      if (error) throw error;
    }
    // Cosplay never writes a values row — showcase-only means no
    // paid price and no value estimate exist for a costume at all.
    if (!isCosplay) {
      const { error: vErr } = await sb.from("comic_values").upsert({
        comic_id: id,
        purchase_price_cents: dollarsToCents($("#cf-paid").value),
        current_value_cents: comicId ? (myValues.get(comicId)?.current_value_cents ?? null) : null,
        purchase_date: $("#cf-date").value || null,
        source: $("#cf-source").value.trim(),
        notes: $("#cf-notes").value.trim(),
      }, { onConflict: "comic_id" });
      if (vErr) throw vErr;
    }
    closeModal();
    setNotice(comicId
      ? `${W.itemNoun.charAt(0).toUpperCase()}${W.itemNoun.slice(1)} saved.`
      : (isComicForm ? "Book added to your shelf." : `${W.itemNoun.charAt(0).toUpperCase()}${W.itemNoun.slice(1)} added to your shelf — welcome to ${W.hallName}.`));
    await refreshAll();
    render();
  } catch (ex) {
    err.textContent = ex.message || "That didn't work — try again.";
  } finally {
    busy = false;
  }
}

/* ---------------- photo image helpers ----------------
   Loading a chosen photo and drawing it to a canvas — used to downscale
   camera shots before they go to the identification service. (The old
   on-device OCR scan is gone on purpose: identification is done by
   searching the web for the cover, never by reading letters off the
   photo — stylised cover lettering misread into gibberish.) */
function photoLoadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That photo couldn't be opened.")); };
    img.src = url;
  });
}
function photoCanvas(img, topFraction, maxWidth) {
  const sw = img.naturalWidth;
  const sh = Math.round(img.naturalHeight * (topFraction || 1));
  const scale = Math.min(1, maxWidth / sw);
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(sw * scale));
  c.height = Math.max(1, Math.round(sh * scale));
  c.getContext("2d").drawImage(img, 0, 0, sw, sh, 0, 0, c.width, c.height);
  return c;
}

/* ---------------- photo identification (Add/Edit Book only) ------------
   Both photo inputs at the top of the comic form feed this one pipeline,
   and this form is the only place on the site that has it. Identification
   is done by the identify-cover Supabase Edge Function: it looks at the
   cover artwork itself, then searches the web — comic databases and
   cover catalogues — for the actual published cover that matches the
   photo, virgin covers with no title included. The best match fills the
   form and names where it was found; close alternates are offered as
   tappable choices. There is deliberately NO on-device text reading
   here: letters OCR'd off stylised cover art are gibberish, not an
   identification. When no internet match can be tied to the photo, the
   status line says so plainly and the member enters the book by hand —
   a title is never invented. Nothing here ever saves: the member
   confirms, then saves, and the photo becomes the cover through the
   normal upload on save. */
let comicPhotoFile = null;
let comicFormCoverUrl = "";
// Extra photos staged in the open form: {kind:"url", url} for photos
// already saved on the book, {kind:"file", file, previewUrl} for new
// ones (uploaded on save, exactly like the cover).
let comicExtraPhotos = [];
let identifyBusy = false;
let lastMatchAlts = [];

function renderExtraPhotos() {
  const list = $("#cf-extra-list");
  const count = $("#cf-photo-count");
  if (!list || !count) return;
  const total = (comicFormCoverUrl || comicPhotoFile ? 1 : 0) + comicExtraPhotos.length;
  count.textContent = `${total} of ${MAX_BOOK_PHOTOS} photos${total >= MAX_BOOK_PHOTOS ? " — full" : ""}`;
  if (!comicExtraPhotos.length) {
    list.innerHTML = `<p class="form-note" style="margin:0">No extra photos yet.</p>`;
    return;
  }
  list.innerHTML = comicExtraPhotos.map((item, i) => `
    <div class="extra-photo-item">
      <img src="${esc(item.kind === "url" ? item.url : item.previewUrl)}" alt="Extra photo ${i + 1} of this book" loading="lazy" decoding="async" />
      <span>Photo ${(comicFormCoverUrl || comicPhotoFile ? 2 : 1) + i}</span>
      <button type="button" class="btn btn-ghost btn-sm" data-remove-extra="${i}">REMOVE</button>
    </div>`).join("");
}
function addExtraPhotoFiles(files) {
  for (const file of files) {
    if (!file) continue;
    if (comicExtraPhotos.length >= MAX_EXTRA_PHOTOS) break;
    comicExtraPhotos.push({ kind: "file", file, previewUrl: URL.createObjectURL(file) });
  }
  renderExtraPhotos();
}

function setScanStatus(text) {
  const s = $("#cf-scan-status");
  if (s) { s.hidden = false; s.textContent = text; }
}

function onCoverPhotoChosen(file) {
  comicPhotoFile = file;
  const preview = $("#cf-photo-preview");
  if (preview) { preview.src = URL.createObjectURL(file); preview.hidden = false; }
  renderExtraPhotos();
  identifyCoverPhoto(file);
}

// The manga wing's cover photo: same staging and preview as a
// comic's, but no identification run — the identifier knows comic
// covers, and a wrong auto-fill is worse than none.
function onMangaCoverPhotoChosen(file) {
  comicPhotoFile = file;
  const preview = $("#cf-photo-preview");
  if (preview) { preview.src = URL.createObjectURL(file); preview.hidden = false; }
  renderExtraPhotos();
}

async function photoDataUrl(file) {
  // Downscale camera shots to a 1024px JPEG data URL for the identifier
  // (this is also what makes phone formats like HEIC sendable when the
  // browser can decode them at all).
  try {
    const { img, url } = await photoLoadImage(file);
    try {
      return photoCanvas(img, 1, 1024).toDataURL("image/jpeg", 0.8);
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

async function aiIdentifyCover(file) {
  const cfg = window.MCC_CONFIG || {};
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_PUBLISHABLE_KEY) return null;
  try {
    const dataUrl = await photoDataUrl(file);
    if (!dataUrl) return null;
    let token = cfg.SUPABASE_PUBLISHABLE_KEY;
    try {
      const { data } = await sb.auth.getSession();
      if (data?.session?.access_token) token = data.session.access_token;
    } catch { /* the publishable key alone is a valid gateway token */ }
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 90000);
    let res;
    try {
      res = await fetch(`${cfg.SUPABASE_URL}/functions/v1/identify-cover`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ image: dataUrl }),
        signal: ctl.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    // 404 = function not deployed; 503 = deployed without its AI key.
    // Either way identification just isn't available — never an error
    // worth showing as one, and never a reason to fall back to reading
    // letters off the photo.
    if (!res.ok) return null;
    const out = await res.json();
    return out && typeof out === "object" ? out : null;
  } catch {
    return null;
  }
}

function fillIdentityFields(cand, force) {
  const set = (sel, val) => {
    const el = $(sel);
    if (el && val && (force || !el.value.trim())) el.value = val;
  };
  set("#cf-title", cand.title);
  set("#cf-issue", cand.issue);
  if (cand.publisher) {
    const pub = $("#cf-publisher");
    if (pub && [...pub.options].some((o) => o.value === cand.publisher)) pub.value = cand.publisher;
  }
  set("#cf-variant", cand.variant);
  if (Array.isArray(cand.coverTypes) && cand.coverTypes.length) {
    const chips = [...document.querySelectorAll("#cf-cover-types [data-cover-type]")];
    for (const t of cand.coverTypes) {
      const btn = chips.find((b) => b.dataset.coverType.toLowerCase() === String(t).toLowerCase());
      if (btn) btn.setAttribute("aria-pressed", "true");
    }
  }
}

function applyAiIdentification(ai) {
  fillIdentityFields(ai, false);
  if (ai.grade) {
    // A found grade ticks Graded and lands as just its number — the
    // identifier answers things like "CGC 9.8", the form stores "9.8".
    const num = gradeNumberOf(ai.grade);
    if (num) {
      const box = $("#cf-graded");
      if (box) box.checked = true;
      const wrap = $("#cf-grade-wrap");
      if (wrap) wrap.style.display = "";
      const g = $("#cf-grade");
      if (g) { g.disabled = false; g.value = num; }
    }
  }
  if (ai.isSigned) { const el = $("#cf-signed"); if (el) { el.checked = true; const w = $("#cf-signedby-wrap"); if (w) w.style.display = ""; } }
  if (ai.isRemarqued) { const el = $("#cf-remark"); if (el) el.checked = true; }
  if (ai.certNumber) {
    const n = $("#cf-notes");
    if (n && !n.value.includes(ai.certNumber)) {
      n.value = `${n.value ? `${n.value} ` : ""}Cert #${ai.certNumber}`.slice(0, 500);
    }
  }
  setScanStatus(matchStatusText(ai, ai));
  renderMatchAlts(ai);
}

function matchStatusText(cand, base) {
  const head = [cand.title, cand.issue].filter(Boolean).join(" ");
  const bits = [cand.variant, cand.publisher, cand.year, base && base !== cand ? base.grade : cand.grade]
    .filter(Boolean).join(" · ");
  return `Match found: ${head}${bits ? ` — ${bits}` : ""}${cand.sourceName ? ` (found on ${cand.sourceName})` : ""}${cand.confidence === "low" ? " — low confidence, double-check it" : ""}. Check it over, fix anything off, then save.`;
}

function renderMatchAlts(ai) {
  const box = $("#cf-match-alts");
  if (!box) return;
  lastMatchAlts = Array.isArray(ai?.alternates) ? ai.alternates.filter((a) => a && a.title) : [];
  if (!lastMatchAlts.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.innerHTML = `<span class="label" style="width:100%">Not it? Other close matches — tap one to use it:</span>` +
    lastMatchAlts.map((a, i) => {
      const label = [[a.title, a.issue].filter(Boolean).join(" "), a.variant, a.year].filter(Boolean).join(" — ");
      return `<button type="button" class="chip" data-match-alt="${i}">${esc(label)}</button>`;
    }).join("");
  box.hidden = false;
  box.querySelectorAll("[data-match-alt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const alt = lastMatchAlts[Number(btn.dataset.matchAlt)];
      if (!alt) return;
      fillIdentityFields(alt, true);
      setScanStatus(matchStatusText(alt, ai));
    });
  });
}

async function identifyCoverPhoto(file) {
  if (identifyBusy) {
    setScanStatus("Still identifying the last photo — give it a few seconds, then pick this photo again.");
    return;
  }
  identifyBusy = true;
  const box = $("#cf-match-alts");
  if (box) { box.hidden = true; box.innerHTML = ""; }
  setScanStatus("Identifying this cover — searching the web for a match…");
  try {
    const ai = await aiIdentifyCover(file);
    if (ai && ai.ok) {
      applyAiIdentification(ai);
    } else if (ai && ai.message) {
      // The identifier answered honestly: no match it could stand behind.
      setScanStatus(ai.message);
    } else {
      setScanStatus("Cover identification isn't available right now — fill the form in as usual, and the photo still becomes its cover.");
    }
  } finally {
    identifyBusy = false;
  }
}

/* ---------------- Stripe card payments ----------------
   Sellers connect a Stripe (Connect, standard) account from My Shelf;
   buyers pay by card through Stripe-hosted Checkout. The money moves
   inside Stripe — seller's account, minus Stripe's fee and the site's
   5% — and the order / paid state is written by the stripe-webhook
   function when Stripe confirms. This page only ever holds the
   publishable key (from the stripe-config function); the secret key
   exists solely as a function secret. Until the functions and keys
   exist, paymentsOn stays false and the site keeps its original
   behaviour: orders are placed here and members settle between
   themselves. */
async function callFunction(name, body) {
  const cfg = window.MCC_CONFIG || {};
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_PUBLISHABLE_KEY) return null;
  try {
    let token = cfg.SUPABASE_PUBLISHABLE_KEY;
    try {
      const { data } = await sb.auth.getSession();
      if (data?.session?.access_token) token = data.session.access_token;
    } catch { /* the publishable key alone is a valid gateway token */ }
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 30000);
    let res;
    try {
      res = await fetch(`${cfg.SUPABASE_URL}/functions/v1/${name}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body || {}),
        signal: ctl.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      // A JSON error body (e.g. "seller hasn't set up payouts") is more
      // useful than the status alone — surface it when there is one.
      const out = await res.json().catch(() => null);
      return out && typeof out === "object" ? out : null;
    }
    const out = await res.json().catch(() => null);
    return out && typeof out === "object" ? out : null;
  } catch {
    return null;
  }
}
async function loadStripeConfig() {
  const out = await callFunction("stripe-config", {});
  if (out && out.paymentsEnabled) {
    paymentsOn = true;
    stripePublishableKey = out.publishableKey || "";
  } else {
    paymentsOn = false;
    stripePublishableKey = "";
  }
  return paymentsOn;
}
async function stripeOnboard() {
  if (busy) return;
  if (!paymentsOn) {
    setNotice("Card payouts are being switched on — you can still list books; buyers will arrange payment with you directly until then.");
    return;
  }
  busy = true;
  try {
    const out = await callFunction("stripe-connect", { action: "onboard" });
    if (out?.url) { window.location.href = out.url; return; }
    setNotice(out?.error || "Payout setup couldn't start just now — try again in a bit.");
  } finally {
    busy = false;
  }
}
async function stripeStatus(manual = false) {
  const out = await callFunction("stripe-connect", { action: "status" });
  if (out?.connected) {
    await refreshAll();
    render();
    if (manual) {
      setNotice(out.payoutsEnabled
        ? "Payouts are ready — buyers can pay you by card, and sales land in your bank through Stripe."
        : "Stripe says the setup isn't finished yet — tap FINISH SETUP and complete every step on Stripe's pages.");
    }
    return out;
  }
  if (manual) setNotice("Couldn't check with Stripe just now — try again in a bit.");
  return null;
}
async function maybeSyncPayouts() {
  if (payoutSyncTried || !paymentsOn || !myProfile?.stripe_account_id || myProfile.stripe_payouts_enabled) return;
  payoutSyncTried = true;
  const out = await callFunction("stripe-connect", { action: "status" });
  if (out?.connected) { await refreshAll(); render(); }
}
async function startStripeBuy(comicId, errEl) {
  const out = await callFunction("stripe-checkout", { action: "buy", comicId });
  if (out?.url) { window.location.href = out.url; return true; }
  const msg = out?.error || "Card checkout couldn't start — try again in a bit.";
  if (errEl) errEl.textContent = msg; else setNotice(msg);
  return false;
}
async function payTradeCash(offerId) {
  if (busy) return;
  busy = true;
  try {
    const out = await callFunction("stripe-checkout", { action: "trade-cash", offerId });
    if (out?.url) { window.location.href = out.url; return; }
    setNotice(out?.error || "That payment couldn't start — try again in a bit.");
  } finally {
    busy = false;
  }
}

/* ---------------- market actions ---------------- */
function confirmBuy(comicId) {
  if (!MARKET_OPEN) { setNotice("The Market is closed — buying and selling are paused for now."); return; }
  const l = listings.find((x) => x.comic_id === comicId);
  const g = !l ? gallery.find((x) => x.id === comicId && x.status === "for_sale") : null;
  const listing = l ? { ...l, sellerPayouts: l.seller_payouts_enabled === true } : (g ? {
    comic_id: g.id, title: g.title, issue: g.issue, asking_price_cents: g.asking_price_cents,
    seller_id: g.collector_id, seller_name: g.collector_name,
    sellerPayouts: g.collector_payouts_enabled === true,
  } : null);
  if (!listing) return;
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  if (listing.seller_id === myProfile.id) { setNotice("That's your own listing."); return; }
  if (paymentsOn && !listing.sellerPayouts) {
    openModal(`
      ${modalHead("CARD PAYMENTS NOT READY")}
      <p style="font-size:15px"><strong>${esc(listing.title)} ${esc(listing.issue)}</strong> — ${esc(money(listing.asking_price_cents))} from ${esc(shownSellerName(listing))}.</p>
      <p class="form-note">${esc(shownSellerName(listing))} hasn't set up card payouts yet, so this book can't be checked out by card. You can still arrange payment and handoff with them directly — their accepted payment methods are on the listing.</p>
      <div class="row-actions">
        <button type="button" class="btn btn-ghost" data-action="close-modal">OK</button>
      </div>`);
    return;
  }
  if (paymentsOn && listing.sellerPayouts) {
    openModal(`
      ${modalHead("BUY THIS BOOK?")}
      <p style="font-size:15px"><strong>${esc(listing.title)} ${esc(listing.issue)}</strong> from ${esc(shownSellerName(listing))} — <strong style="color:var(--accent)">${esc(money(listing.asking_price_cents))}</strong>.</p>
      <p class="form-note">You'll pay by card on Stripe's secure checkout. The book is marked sold and your order appears here the moment the payment lands — then you and the seller arrange handoff or shipping.</p>
      <p class="form-error" id="buy-error"></p>
      <div class="row-actions">
        <button type="button" class="btn btn-pink" id="buy-confirm">PAY ${esc(money(listing.asking_price_cents))} BY CARD</button>
        <button type="button" class="btn btn-ghost" data-action="close-modal">NOT YET</button>
      </div>`);
    $("#buy-confirm").addEventListener("click", async () => {
      if (busy) return;
      busy = true;
      try {
        await startStripeBuy(listing.comic_id, $("#buy-error"));
      } finally {
        busy = false;
      }
    });
    return;
  }
  openModal(`
    ${modalHead("PLACE THIS ORDER?")}
    <p style="font-size:15px"><strong>${esc(listing.title)} ${esc(listing.issue)}</strong> from ${esc(shownSellerName(listing))} — <strong style="color:var(--accent)">${esc(money(listing.asking_price_cents))}</strong>.</p>
    <p class="form-note">Placing the order marks the book sold here. No payment is taken in the app — you and the seller arrange payment and handoff between yourselves.</p>
    <p class="form-error" id="buy-error"></p>
    <div class="row-actions">
      <button type="button" class="btn btn-pink" id="buy-confirm">BUY IT — ${esc(money(listing.asking_price_cents))}</button>
      <button type="button" class="btn btn-ghost" data-action="close-modal">NOT YET</button>
    </div>`);
  $("#buy-confirm").addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    try {
      const { error } = await sb.from("orders").insert({
        comic_id: listing.comic_id,
        seller_id: listing.seller_id,
        buyer_id: myProfile.id,
        price_cents: listing.asking_price_cents,
      });
      if (error) throw error;
      closeModal();
      setNotice(`Order placed for ${listing.title} ${listing.issue} — ${money(listing.asking_price_cents)}. ${shownSellerName(listing)} will see it under their selling orders; arrange payment and handoff with them directly.`);
      await refreshAll();
      setView({ kind: "market" });
    } catch (ex) {
      $("#buy-error").textContent = ex.message || "The order didn't go through — the book may already be sold.";
    } finally {
      busy = false;
    }
  });
}
async function advanceOrder(orderId, status) {
  if (busy) return;
  busy = true;
  try {
    const patch = { status };
    if (status === "completed") patch.completed_at = new Date().toISOString();
    const { error } = await sb.from("orders").update(patch).eq("id", orderId);
    if (error) throw error;
    setNotice(status === "shipped" ? "Marked shipped — the buyer can confirm when it arrives."
      : status === "received" ? "Marked received — thanks! The seller can close the order out."
      : "Order marked complete. Nice doing business in the city.");
    await refreshAll();
    render();
  } catch (ex) {
    setNotice(ex.message || "Couldn't update that order.");
  } finally {
    busy = false;
  }
}
async function completeOrder(orderId) {
  return advanceOrder(orderId, "completed");
}
async function toggleValues() {
  if (!myProfile || busy) return;
  busy = true;
  try {
    const next = !myProfile.show_values_publicly;
    const { error } = await sb.from("collectors").update({ show_values_publicly: next }).eq("id", myProfile.id);
    if (error) throw error;
    setNotice(next
      ? "Your current values now show in the gallery and on your public profile. What you paid stays private either way."
      : "Your values are private again — only you see them, on your shelf.");
    await refreshAll();
    render();
  } catch (ex) {
    setNotice(ex.message || "Couldn't change that setting.");
  } finally {
    busy = false;
  }
}
async function deleteBook(comicId) {
  const c = myComics.find((x) => x.id === comicId);
  if (!c || busy) return;
  openModal(`
    ${modalHead("REMOVE THIS BOOK?")}
    <p style="font-size:15px"><strong>${esc(c.title)} ${esc(c.issue)}</strong> will come off your shelf, along with its private numbers. This can't be undone.</p>
    <p class="form-error" id="del-error"></p>
    <div class="row-actions">
      <button type="button" class="btn btn-danger" id="del-confirm">REMOVE IT</button>
      <button type="button" class="btn btn-ghost" data-action="close-modal">KEEP IT</button>
    </div>`);
  $("#del-confirm").addEventListener("click", async () => {
    busy = true;
    try {
      const { error } = await sb.from("comics").delete().eq("id", comicId);
      if (error) throw error;
      closeModal();
      setNotice("Book removed from your shelf.");
      await refreshAll();
      render();
    } catch (ex) {
      $("#del-error").textContent = ex.message || "Couldn't remove that book.";
    } finally {
      busy = false;
    }
  });
}

/* ---------------- signing announcements (Autograph Alley) ----------------
   A clean announcements list of upcoming signings: conventions,
   shop signings and CGC mail-in signings. (The old radar scope —
   the map with blips — was removed at the founder's direction on
   2026-12-12; the announcements are the whole view now.) Events
   come from the curated static list in signings.js — no database
   step. Distances are true haversine miles measured from the
   standing Miami, FL center and are labelled as such. Shelf
   matching uses the signed-in member's own signed_by names (never
   anyone's values — this feature shows no prices anywhere).
   Mail-in signings (CGC) are labelled as mail-ins: their miles are
   "to CGC HQ" in Sarasota. */
const RADAR_DEFAULT_LOC = { lat: 25.7617, lng: -80.1918, label: "Miami, FL" };
const RADAR_ALERT_MILES = 50;

function signingEvents() {
  const d = window.MCC_SIGNINGS;
  return d && Array.isArray(d.events) ? d.events : [];
}
function signingsUpdatedLabel() {
  const d = window.MCC_SIGNINGS;
  return d && d.dataUpdated ? prettyDate(d.dataUpdated) : "";
}
function radarCenter() { return RADAR_DEFAULT_LOC; }
function haversineMi(aLat, aLng, bLat, bLng) {
  const R = 3958.8;
  const dLat = (bLat - aLat) * Math.PI / 180;
  const dLng = (bLng - aLng) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function fmtMi(d) {
  if (d < 1) return "<1";
  if (d < 20) return String(Math.round(d * 10) / 10).replace(/\.0$/, "");
  return String(Math.round(d));
}
// The signed-in member's own shelf signers: lowercase name -> count of
// their books that name signed. Empty for signed-out visitors.
function myShelfSigners() {
  const m = new Map();
  if (!myProfile) return m;
  for (const c of myComics) {
    const n = String(c.signed_by || "").trim();
    if (!n) continue;
    const k = n.toLowerCase();
    const cur = m.get(k) || { name: n, count: 0 };
    cur.count += 1;
    m.set(k, cur);
  }
  return m;
}
function radarEventRows() {
  const c = radarCenter();
  const signers = myShelfSigners();
  const q = radarArtist.trim().toLowerCase();
  let rows = signingEvents().map((ev) => {
    const dist = haversineMi(c.lat, c.lng, ev.lat, ev.lng);
    const shelfHits = (ev.artists || []).filter((a) => signers.has(a.toLowerCase()));
    return {
      ev, dist, shelfHits,
      alert: !!myProfile && ev.type !== "mail-in signing" && dist <= RADAR_ALERT_MILES && shelfHits.length > 0,
    };
  });
  if (q) rows = rows.filter((r) => (r.ev.artists || []).some((a) => a.toLowerCase().includes(q)));
  rows.sort((a, b) => a.dist - b.dist);
  return rows;
}
function radarAlerts() {
  // Alerts ignore the artist filter: they are the member's heads-up.
  const signers = myShelfSigners();
  if (!myProfile || !signers.size) return [];
  const c = radarCenter();
  const out = [];
  for (const ev of signingEvents()) {
    if (ev.type === "mail-in signing") continue;
    const dist = haversineMi(c.lat, c.lng, ev.lat, ev.lng);
    if (dist > RADAR_ALERT_MILES) continue;
    for (const a of ev.artists || []) {
      const hit = signers.get(a.toLowerCase());
      if (hit) out.push({ artist: hit.name, count: hit.count, ev, dist });
    }
  }
  return out.sort((a, b) => a.dist - b.dist);
}
function radarDateLabel(ev) {
  if (ev.type === "mail-in signing") return `Submissions due ${prettyDate(ev.startDate)}`;
  if (ev.startDate === ev.endDate) return prettyDate(ev.startDate);
  return `${prettyDate(ev.startDate)} – ${prettyDate(ev.endDate)}`;
}
function radarTypeLabel(ev) {
  if (ev.type === "mail-in signing") return "MAIL-IN SIGNING";
  if (ev.type === "shop signing") return "SHOP SIGNING";
  return "CONVENTION";
}
function radarCardHtml(r, signers) {
  const ev = r.ev;
  const mailin = ev.type === "mail-in signing";
  const artists = (ev.artists || []).length
    ? `<p class="radar-artists">Signing: ${(ev.artists || []).map((a) => signers.has(a.toLowerCase())
      ? `<span class="radar-artist-hit">★ ${esc(a)} — signed your books</span>`
      : esc(a)).join(", ")}</p>`
    : "";
  const miles = mailin
    ? `MAIL-IN — mail your books in (CGC HQ is ~${fmtMi(r.dist)} mi from Miami)`
    : `~${fmtMi(r.dist)} mi from Miami`;
  return `<article class="radar-card${r.alert ? " hot" : ""}">
    <div class="radar-card-top">
      <span class="radar-card-name">${esc(ev.name)}</span>
      <span class="radar-type${mailin ? " mailin" : ""}">${esc(radarTypeLabel(ev))}</span>
    </div>
    <p class="radar-meta">${esc(ev.venue)} — ${esc(ev.city)}, ${esc(ev.state)}</p>
    <p class="radar-meta">${esc(radarDateLabel(ev))} · ${esc(miles)}</p>
    ${artists}
    ${ev.artistsNote ? `<p class="radar-note">${esc(ev.artistsNote)}</p>` : ""}
    <p class="radar-links"><a href="${esc(ev.url)}" target="_blank" rel="noopener">OFFICIAL PAGE ↗</a>${ev.source ? `<span class="radar-source">Source: ${esc(ev.source)}</span>` : ""}</p>
  </article>`;
}
function radarResultsHtml() {
  const rows = radarEventRows();
  const signers = myShelfSigners();
  const all = signingEvents();
  let h = "";
  if (radarArtist.trim()) {
    h += `<div class="radar-filter-bar"><span>Showing signings with <strong>${esc(radarArtist.trim())}</strong> — ${rows.length} found</span><button type="button" class="btn btn-ghost btn-sm" data-action="radar-clear-artist">SHOW ALL</button></div>`;
  }
  if (!all.length) {
    h += `<p class="empty" style="padding:1.5rem 0">The signing list is being updated — check back soon.</p>`;
  } else if (!rows.length) {
    h += `<p class="empty" style="padding:1.5rem 0">No signings found for “${esc(radarArtist.trim())}” yet. Clear the search to see all the signing announcements.</p>`;
  } else {
    h += `<div class="radar-list">${rows.map((r) => radarCardHtml(r, signers)).join("")}</div>`;
  }
  const upd = signingsUpdatedLabel();
  if (upd) h += `<p class="radar-foot">Signing list updated ${esc(upd)} — official pages have the latest guest lists.</p>`;
  return h;
}
function refreshRadarResults() {
  const el = $("#radar-results");
  if (el) el.innerHTML = radarResultsHtml();
}
function viewRadarHtml() {
  const alerts = radarAlerts();
  let h = `<section class="block">
    <h2 class="view-title">AUTOGRAPH ALLEY</h2>
    <p class="view-sub">Signing announcements, con-style: conventions, shop signings and CGC mail-in signings — who is signing, where, and when. Artists who signed books on your shelf get a ★, and when one of them is signing near Miami, you get the heads-up below.</p>`;
  if (alerts.length) {
    h += `<div class="radar-alerts" role="alert">${alerts.map((a) => `<p>⚠ <strong>${esc(a.artist)}</strong> — who signed ${a.count} of your books — is signing ~${esc(fmtMi(a.dist))} miles away at <strong>${esc(a.ev.name)}</strong> on ${esc(prettyDate(a.ev.startDate))}.</p>`).join("")}</div>`;
  }
  h += `<div class="radar-controls">
      <div class="radar-search">
        <label class="label" for="radar-artist">Find a signature artist</label>
        <div class="signer-field">
          <input id="radar-artist" type="text" placeholder="Start typing — Dan Mora, Frank Miller…" value="${esc(radarArtist)}" autocomplete="off" />
          <div class="signer-suggest" id="radar-suggest" hidden></div>
        </div>
        <p class="radar-near">📍 Distances measured from Miami, FL — closest first.</p>
      </div>
    </div>
    <div id="radar-results">${radarResultsHtml()}</div>
  </section>`;
  return h;
}
function renderRadarSuggest() {
  const box = $("#radar-suggest");
  const input = $("#radar-artist");
  if (!box || !input) return;
  const signers = myShelfSigners();
  const matches = signerMatches(input.value);
  if (!matches.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.innerHTML = matches.map((n) => `<button type="button" data-action="radar-artist-pick" data-name="${esc(n)}">${esc(n)}${signers.has(n.toLowerCase()) ? ` <span class="radar-signed-tag">★ SIGNED YOUR BOOKS</span>` : ""}</button>`).join("");
  box.hidden = false;
}
function pickRadarArtist(name) {
  radarArtist = name;
  const input = $("#radar-artist");
  if (input) input.value = name;
  const box = $("#radar-suggest");
  if (box) { box.hidden = true; box.innerHTML = ""; }
  refreshRadarResults();
}
function wireRadar() {
  const input = $("#radar-artist");
  if (!input) return;
  input.addEventListener("input", () => {
    radarArtist = input.value;
    renderRadarSuggest();
    refreshRadarResults();
  });
  input.addEventListener("focus", renderRadarSuggest);
  input.addEventListener("blur", () => setTimeout(() => { const b = $("#radar-suggest"); if (b) b.hidden = true; }, 150));
}

/* ---------------- heat monitor ----------------
   "🔥 EXCLUSIVES BOARD — HOTTEST COMICS RIGHT NOW" (the Heat
   Monitor, in the convention redesign's con language): a Top 10
   carousel of the hottest comics on the open market, shown at the
   top of the gallery and on every collector profile. Data is the curated static
   list in heat.js (window.MCC_HEAT) — public market data about comics
   in general (sold prices, sales velocity), never any member's
   private values. No database step. If heat.js is missing or empty
   the section renders nothing at all; a missing/failed cover falls
   back to the placeholder tile. The carousel advances by updating
   DOM classes in place (never a full render), so it can't steal the
   gallery search box's focus while someone types. */
function heatItems() {
  const d = window.MCC_HEAT;
  if (!d || !Array.isArray(d.items)) return [];
  return d.items
    .filter((it) => it && it.title)
    .slice()
    .sort((a, b) => (a.rank || 99) - (b.rank || 99))
    .slice(0, 10);
}
function heatCarouselHtml() {
  const items = heatItems();
  if (!items.length) return "";
  if (heatIndex >= items.length) heatIndex = 0;
  const d = window.MCC_HEAT;
  let updated = "";
  if (d && d.updatedAt) {
    const dt = new Date(d.updatedAt);
    if (!isNaN(dt)) {
      updated = dt.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
    }
  }
  const trendLabel = { up: "▲ TRENDING UP", heating: "🔥 HEATING UP", cooling: "▼ COOLING OFF" };
  const slides = items.map((it, i) => {
    const name = `${it.title || ""} ${it.issue || ""}`.trim();
    const cover = it.coverUrl
      ? `<img class="heat-img" src="${esc(it.coverUrl)}" alt="${esc(name)} cover" loading="lazy" onerror="this.remove()" />`
      : "";
    return `<a class="heat-slide${i === heatIndex ? " active" : ""}" href="${esc(it.link || "#")}" target="_blank" rel="noopener">
      <span class="heat-cover">
        <span class="heat-ph"><span class="heat-ph-title">${esc(it.title || "")}</span><span class="heat-ph-issue">${esc(it.issue || "")}</span></span>
        ${cover}
        <span class="heat-badge">${it.rank === 1 ? "#1 HOTTEST" : "#" + esc(String(it.rank || i + 1))}</span>
      </span>
      <span class="heat-info">
        <span class="heat-name">${esc(name)}</span>
        <span class="heat-note">${esc(it.note || "")}</span>
        <span class="heat-price">${esc(it.priceSignal || "")}</span>
        <span class="heat-trend ${esc(it.trend || "heating")}">${trendLabel[it.trend] || trendLabel.heating}</span>
      </span>
    </a>`;
  }).join("");
  const dots = items.map((it, i) =>
    `<button type="button" class="heat-dot${i === heatIndex ? " active" : ""}" data-action="heat-goto" data-idx="${i}" aria-label="Show hot comic ${i + 1}"></button>`).join("");
  return `<section class="heat" id="sec-exclusives">
    <h2 class="heat-title">🔥 EXCLUSIVES BOARD — HOTTEST COMICS RIGHT NOW</h2>
    ${updated ? `<p class="heat-updated">Updated ${esc(updated)}</p>` : ""}
    <div class="heat-carousel">
      <div class="heat-track">
        ${slides}
        <button type="button" class="heat-arrow prev" data-action="heat-prev" aria-label="Previous hot comic">‹</button>
        <button type="button" class="heat-arrow next" data-action="heat-next" aria-label="Next hot comic">›</button>
      </div>
      <div class="heat-dots">${dots}</div>
    </div>
    ${d && d.sourceNote ? `<p class="heat-source">${esc(d.sourceNote)}</p>` : ""}
  </section>`;
}
function showHeatSlide(i) {
  document.querySelectorAll(".heat-carousel").forEach((root) => {
    root.querySelectorAll(".heat-slide").forEach((s, k) => s.classList.toggle("active", k === i));
    root.querySelectorAll(".heat-dot").forEach((s, k) => s.classList.toggle("active", k === i));
  });
}
function heatStep(dir) {
  const n = heatItems().length;
  if (!n) return;
  heatIndex = (((heatIndex + dir) % n) + n) % n;
  showHeatSlide(heatIndex);
}
function wireHeat() {
  if (heatTimer) { clearInterval(heatTimer); heatTimer = null; }
  const root = document.querySelector(".heat-carousel");
  if (!root) return;
  showHeatSlide(heatIndex);
  root.addEventListener("mouseenter", () => { heatPaused = true; });
  root.addEventListener("mouseleave", () => { heatPaused = false; });
  root.addEventListener("touchstart", () => { heatPaused = true; }, { passive: true });
  root.addEventListener("touchend", () => { setTimeout(() => { heatPaused = false; }, 2500); }, { passive: true });
  heatTimer = setInterval(() => {
    if (heatPaused || document.hidden) return;
    heatStep(1);
  }, 4000);
}

/* ---------------- hot up & coming ----------------
   "🚀 COMING SOON TO THE FLOOR — COMICS TO WATCH" (Hot Up &
   Coming, in the convention redesign's con language): a Top 10
   carousel of upcoming comics most likely to be hot, shown DIRECTLY
   UNDER the Exclusives Board on the gallery and on every collector
   profile, and — like the Exclusives Board — visible to everyone,
   signed in or not.
   Data is the curated static list in upcoming.js
   (window.MCC_UPCOMING): real release dates (or FOC dates, labeled
   as such) from publisher solicitations, Previews listings and
   comic news, each with a source link. Informational only — no
   prices, no buying or selling, no member data. No database step.
   If upcoming.js is missing or empty the section renders nothing at
   all; a missing/failed cover falls back to the placeholder tile.
   It runs on its own index/timer/pause state, fully separate from
   the Heat Monitor's, and advances by updating DOM classes in
   place (never a full render), so neither carousel steals focus. */
function upcItems() {
  const d = window.MCC_UPCOMING;
  if (!d || !Array.isArray(d.items)) return [];
  return d.items
    .filter((it) => it && it.title)
    .slice()
    .sort((a, b) => (a.rank || 99) - (b.rank || 99))
    .slice(0, 10);
}
function upcomingCarouselHtml() {
  const items = upcItems();
  if (!items.length) return "";
  if (upcIndex >= items.length) upcIndex = 0;
  const d = window.MCC_UPCOMING;
  let updated = "";
  if (d && d.updatedAt) {
    const dt = new Date(d.updatedAt);
    if (!isNaN(dt)) {
      updated = dt.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
    }
  }
  const slides = items.map((it, i) => {
    const name = `${it.title || ""} ${it.issue || ""}`.trim();
    const cover = it.coverUrl
      ? `<img class="upc-img" src="${esc(it.coverUrl)}" alt="${esc(name)} cover" loading="lazy" onerror="this.remove()" />`
      : "";
    return `<a class="upc-slide${i === upcIndex ? " active" : ""}" href="${esc(it.link || "#")}" target="_blank" rel="noopener">
      <span class="upc-cover">
        <span class="upc-ph"><span class="upc-ph-title">${esc(it.title || "")}</span><span class="upc-ph-issue">${esc(it.issue || "")}</span></span>
        ${cover}
        <span class="upc-badge">${it.rank === 1 ? "#1 MOST WANTED" : "#" + esc(String(it.rank || i + 1))}</span>
      </span>
      <span class="upc-info">
        <span class="upc-name">${esc(name)}</span>
        ${it.dateLabel ? `<span class="upc-date">📅 ${esc(it.dateLabel)}</span>` : ""}
        <span class="upc-why">${esc(it.whyHot || "")}</span>
        ${it.publisher ? `<span class="upc-pub">${esc(it.publisher)}</span>` : ""}
      </span>
    </a>`;
  }).join("");
  const dots = items.map((it, i) =>
    `<button type="button" class="upc-dot${i === upcIndex ? " active" : ""}" data-action="upc-goto" data-idx="${i}" aria-label="Show upcoming comic ${i + 1}"></button>`).join("");
  return `<section class="upc" id="sec-upcoming">
    <h2 class="upc-title">🚀 COMING SOON TO THE FLOOR — COMICS TO WATCH</h2>
    ${updated ? `<p class="upc-updated">Updated ${esc(updated)}</p>` : ""}
    <div class="upc-carousel">
      <div class="upc-track">
        ${slides}
        <button type="button" class="upc-arrow prev" data-action="upc-prev" aria-label="Previous upcoming comic">‹</button>
        <button type="button" class="upc-arrow next" data-action="upc-next" aria-label="Next upcoming comic">›</button>
      </div>
      <div class="upc-dots">${dots}</div>
    </div>
    ${d && d.sourceNote ? `<p class="upc-source">${esc(d.sourceNote)}</p>` : ""}
  </section>`;
}
function showUpcomingSlide(i) {
  document.querySelectorAll(".upc-carousel").forEach((root) => {
    root.querySelectorAll(".upc-slide").forEach((s, k) => s.classList.toggle("active", k === i));
    root.querySelectorAll(".upc-dot").forEach((s, k) => s.classList.toggle("active", k === i));
  });
}
function upcStep(dir) {
  const n = upcItems().length;
  if (!n) return;
  upcIndex = (((upcIndex + dir) % n) + n) % n;
  showUpcomingSlide(upcIndex);
}
function wireUpcoming() {
  if (upcTimer) { clearInterval(upcTimer); upcTimer = null; }
  const root = document.querySelector(".upc-carousel");
  if (!root) return;
  showUpcomingSlide(upcIndex);
  root.addEventListener("mouseenter", () => { upcPaused = true; });
  root.addEventListener("mouseleave", () => { upcPaused = false; });
  root.addEventListener("touchstart", () => { upcPaused = true; }, { passive: true });
  root.addEventListener("touchend", () => { setTimeout(() => { upcPaused = false; }, 2500); }, { passive: true });
  upcTimer = setInterval(() => {
    if (upcPaused || document.hidden) return;
    upcStep(1);
  }, 4000);
}

/* ---------------- the key vault ----------------
   THE KEY VAULT (2026-12-12): the hobby's landmark issues — first
   appearances, origins, iconic covers, first solo titles and major
   events — as a clean, searchable vault in the site's con style.
   The catalogue is a static dataset (web/keys.js, window.MCC_KEYS)
   compiled from public comics facts, every line written in this
   site's own words; there are NO prices in it anywhere (it is a
   knowledge feature, not a price guide), and covers stay the styled
   placeholder tile until an exact-issue cover is verified — never a
   wrong cover. The vault is a view of its own, reached from the
   floor map and the Exhibit Hall entry sign (no ninth nav tab),
   with a back button to the Exhibit Hall.

   Matching: a book matches a key on the same normalised title +
   issue the Want List matcher uses (wantTitleKey / wantIssueKey).
   Matches drive three things, all computed on the visitor's own
   device from data already loaded: the 🗝️ KEY badge on book cards
   (badgesHtml), the "WHAT'S IN THIS BOOK" key-notes panel on a
   book's detail page (renderDetailModal), and — for the signed-in
   member only, against their OWN shelf — "YOU OWN THIS KEY" and
   the WANT IT button that files the key on their existing Want
   List (a wishlist book, exactly like Add a Book with status
   Wishlist). Ownership is only ever checked against the member's
   own books for their own eyes; the public surfaces learn nothing
   but "this book is a key issue", which is a public fact. */
const KEY_TYPE_LABELS = { first: "First Appearance", origin: "Origin", cover: "Iconic Cover", solo: "First Solo Title", event: "Major Event" };
const KEY_ERA_LABELS = { golden: "Golden Age", silver: "Silver Age", bronze: "Bronze Age", modern: "Modern Age" };
function keyItems() {
  const d = window.MCC_KEYS;
  return d && Array.isArray(d.items) ? d.items : [];
}
function keyEraOf(year) {
  if (year <= 1955) return "golden";
  if (year <= 1969) return "silver";
  if (year <= 1984) return "bronze";
  return "modern";
}
function keyById(id) {
  return keyItems().find((k) => k.id === id) || null;
}
// A key's wing: keys say so in keys.js (category); comic keys
// predate the field and read as comics.
function keyCategoryOf(k) { return k && Object.prototype.hasOwnProperty.call(WINGS, k.category) ? k.category : "comic"; }
function keyTypeLabel(k) { return k.typeLabel || KEY_TYPE_LABELS[k.type] || k.type; }
/* The one matcher for every wing: a key matches an item only in
   its own wing, on the same normalised title the Want List matcher
   uses, on the wing's line where both sides carry one (a card's
   set, a game's platform — containment, so "Base Set" matches a
   member's "Base Set (Shadowless)" and the other way round), and
   on the issue number. Comic and manga keys keep the original
   strict rule — both sides must carry a number and the numbers
   must agree — so comic matching behaves exactly as it always
   has; the newer wings' landmarks often carry no number at all
   (a figure, a game), so there a number only has to agree when
   both sides have one. */
function keyMatchesItem(k, c) {
  if (!k || !c) return false;
  if (keyCategoryOf(k) !== categoryOf(c)) return false;
  const kt = wantTitleKey(k.title);
  if (!kt || kt !== wantTitleKey(c.title)) return false;
  const lineTokens = (s) => String(s || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const kToks = lineTokens(k.line);
  const cToks = lineTokens(c.line);
  if (kToks.length && cToks.length) {
    // Whole-word containment, either way round: "Base Set" matches
    // a member's "Base Set (Shadowless)", but "NES" never matches
    // "Genesis" just because the letters happen to sit inside it.
    const kSet = new Set(kToks);
    const cSet = new Set(cToks);
    const subset = (a, b) => [...a].every((t) => b.has(t));
    if (!subset(kSet, cSet) && !subset(cSet, kSet)) return false;
  }
  const ki = wantIssueKey(k.issue);
  const ci = wantIssueKey(c.issue);
  const cat = keyCategoryOf(k);
  if (cat === "comic" || cat === "manga") return !!ki && !!ci && ki === ci;
  return !ki || !ci || ki === ci;
}
function keyMatchFor(book) {
  if (!book) return null;
  return keyItems().find((k) => keyMatchesItem(k, book)) || null;
}
function myOwnedCopyOf(key) {
  if (!myProfile || !key) return null;
  return myComics.find((c) => c.status !== "wishlist" && c.status !== "sold"
    && keyMatchesItem(key, c)) || null;
}
function myWantOf(key) {
  if (!key) return null;
  return myWantList().find((w) => categoryOf(w) === keyCategoryOf(key) && wantBooksMatch(w, key)) || null;
}
/* A vault entry dressed as a book so the site's own cover renderer
   draws its tile (or its verified cover, the day one exists). */
function keyCoverComic(k, large = false) {
  const idx = Math.max(0, keyItems().indexOf(k));
  return {
    title: k.title, issue: k.issue, publisher: k.publisher, variant: k.line || "",
    cover_url: k.coverUrl || null,
    cover_color: COVER_COLORS[idx % COVER_COLORS.length],
  };
}
/* The key-notes panel: the heart of the vault. The same framed
   panel rides the vault's own detail and — via keyNotesSectionHtml
   — the detail page of ANY book that matches a key, so a member
   browsing the Exhibit Hall learns what makes the book in front of
   them matter. Facts only, in our own words; never a price. */
function keyPanelHtml(k, withVaultLink) {
  const notes = Array.isArray(k?.keyNotes) ? k.keyNotes.filter(Boolean) : [];
  if (!k || !notes.length) return "";
  // Every wing speaks its own noun — same panel, same gold frame,
  // wording fitted to the wing (a volume, a card, a figure, a game).
  const cat = keyCategoryOf(k);
  const W = WINGS[cat];
  return `<div class="key-notes">
    <p class="key-notes-head">🗝️ WHAT'S IN THIS ${W.panelNoun}</p>
    <p class="key-notes-meta"><span class="badge key">🗝️ KEY ${W.badgeNoun}</span><span class="key-type ${esc(k.type)}">${esc(keyTypeLabel(k))}</span><span class="key-notes-era">${esc(String(k.year))} • ${cat === "comic" ? esc(KEY_ERA_LABELS[keyEraOf(k.year)]) : esc(W.name)}</span></p>
    <ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
    ${withVaultLink ? `<button type="button" class="btn btn-ghost btn-sm" data-action="open-key" data-key="${esc(k.id)}">SEE IT IN THE KEY VAULT →</button>` : ""}
  </div>`;
}
function keyNotesSectionHtml(c) {
  const k = keyMatchFor(c);
  return k ? keyPanelHtml(k, true) : "";
}
function filteredKeys() {
  const q = vaultSearch.trim().toLowerCase();
  return keyItems().filter((k) => {
    // The vault shows the wing the visitor is standing in — the
    // wing tab bar at its top is the same one as everywhere else.
    if (keyCategoryOf(k) !== wingScope) return false;
    if (wingScope === "comic" && vaultFilter !== "all") {
      // The type and era chips are the comics vault's own.
      if (vaultFilter === "first" || vaultFilter === "origin" || vaultFilter === "cover" || vaultFilter === "solo" || vaultFilter === "event") {
        if (k.type !== vaultFilter) return false;
      } else if (keyEraOf(k.year) !== vaultFilter) return false;
    }
    if (!q) return true;
    return (k.title || "").toLowerCase().includes(q)
      || (k.characters || "").toLowerCase().includes(q)
      || (k.issue || "").toLowerCase().includes(q)
      || (k.line || "").toLowerCase().includes(q);
  });
}
function vaultCardHtml(k) {
  const owned = myOwnedCopyOf(k);
  const cat = keyCategoryOf(k);
  const W = WINGS[cat];
  return `<article class="card key-card">
    <button type="button" class="cover-btn" data-action="open-key" data-key="${esc(k.id)}" aria-label="Open the vault file on ${esc(k.title)} ${esc(k.issue)}">${coverHtml(keyCoverComic(k))}</button>
    <div class="card-body">
      <p class="title">${esc(k.title)} ${esc(k.issue)}</p>
      <p class="key-meta">${esc(String(k.year))} • ${cat === "comic" ? esc(KEY_ERA_LABELS[keyEraOf(k.year)]) : esc(W.name)}</p>
      <span class="key-type ${esc(k.type)}">${esc(keyTypeLabel(k))}</span>
      ${cat !== "comic" ? `<span class="key-type ${cat}">${esc(W.name)}</span>` : ""}
      ${owned ? `<p class="key-own">🗝️ YOU OWN THIS KEY</p>` : ""}
    </div>
  </article>`;
}
function vaultEntryHtml() {
  const keys = keyItems().filter((k) => keyCategoryOf(k) === "comic");
  if (!keys.length) return "";
  const mine = myProfile ? keys.filter((k) => myOwnedCopyOf(k)).length : 0;
  return `<section class="heat vault-entry">
    <div class="vault-entry-flex">
      <div class="grow">
        <h2 class="heat-title">🗝️ THE KEY VAULT</h2>
        <p class="view-sub">${keys.length} landmark issues — first appearances, origins and iconic covers — catalogued in the vault.${myProfile
          ? ` Books that match a key wear a 🗝️ KEY badge, and ${mine} of the vault's keys ${mine === 1 ? "is" : "are"} already on your shelf.`
          : " Join the Hub to see which keys are already on your shelf — and hunt the rest."}</p>
        <div class="row-actions"><button type="button" class="btn btn-pink" data-action="goto-vault">ENTER THE VAULT →</button></div>
      </div>
      <img class="vault-host-img" src="${window.MCC_FOUNDER_PORTRAIT || ""}" alt="The Founder" loading="lazy" />
    </div>
  </section>`;
}
function viewVaultHtml() {
  const W = WINGS[wingScope];
  const filtered = filteredKeys();
  const comicKeys = keyItems().filter((k) => keyCategoryOf(k) === "comic");
  const chips = [
    ["all", `All Keys (${comicKeys.length})`],
    ["first", "First Appearances"],
    ["origin", "Origins"],
    ["cover", "Iconic Covers"],
    ["solo", "First Solo Titles"],
    ["event", "Major Events"],
    ["golden", "Golden Age"],
    ["silver", "Silver Age"],
    ["bronze", "Bronze Age"],
    ["modern", "Modern Age"],
  ];
  return `<section class="block vault">
    <button type="button" class="btn btn-ghost btn-sm" data-action="vault-back">← BACK TO THE EXHIBIT HALL</button>
    ${wingTabBarHtml(wingCountsOf(keyItems()))}
    <h2 class="heat-title vault-title">🗝️ ${esc(W.vaultTitle)}</h2>
    <p class="view-sub">The hobby's crown jewels — the landmark issues, volumes, cards, figures and games every collector should know. The vault shows the wing you're standing in; switch wings with the tabs above. Open a key to read what's inside it, check which keys are already on your shelf, and file the rest on your Want List.</p>
    <div class="toolbar">
      <label class="sr-only" for="vault-search" style="position:absolute;left:-9999px">Search the Key Vault</label>
      <input id="vault-search" class="input grow" type="search" placeholder="Search titles or characters — try “Wolverine”…" value="${esc(vaultSearch)}" />
    </div>
    ${wingScope === "cosplay" ? `<p class="empty">The Cosplay Corner keeps no key list — a costume isn't a landmark to catalogue, it's a build to show. Head to the Cosplay Corner on the floor to see what members are making.</p>
    <div class="row-actions"><button type="button" class="btn btn-pink" data-action="floor-nav" data-target="wing-cosplay">TO THE COSPLAY CORNER →</button></div>`
    : `${wingScope === "comic" ? `<div class="filter-row" role="group" aria-label="Filter the vault">
      ${chips.map(([k2, label]) => `<button type="button" class="chip" data-action="vault-filter" data-filter="${k2}" aria-pressed="${vaultFilter === k2}">${esc(label)}</button>`).join("")}
    </div>` : ""}
    ${filtered.length
      ? `<div class="grid">${filtered.map(vaultCardHtml).join("")}</div>`
      : `<p class="empty">No keys match that search. Try another hero, or clear the filters.</p>`}
    <p class="vault-note">Key facts are public record — first appearances, origins and landmark items, compiled from publisher and hobby-history sources and written in our own words. Which keys you own is matched on your own device against your own shelf; nothing about your collection is shared, and the vault never shows prices.</p>`}
  </section>`;
}
function openKeyDetail(keyId) {
  const k = keyById(keyId);
  if (!k) return;
  vaultKeyId = keyId;
  renderKeyModal(k);
}
function renderKeyModal(k) {
  const owned = myOwnedCopyOf(k);
  const want = myProfile ? myWantOf(k) : null;
  let actionHtml;
  if (!user) {
    actionHtml = `<p class="form-note">Join the Hub to track which keys sit on your own shelf — and to hunt the rest on your Want List.</p>
      <div class="row-actions"><button type="button" class="btn btn-pink" data-action="open-auth" data-mode="join">GRAB YOUR BADGE — JOIN FREE</button></div>`;
  } else if (!myProfile) {
    actionHtml = `<p class="form-note">Create your collector profile to track your keys and build your Want List.</p>
      <div class="row-actions"><button type="button" class="btn btn-pink" data-action="create-profile">CREATE PROFILE</button></div>`;
  } else if (owned) {
    actionHtml = `<div class="key-own-banner">🗝️ YOU OWN THIS KEY</div>
      <div class="row-actions"><button type="button" class="btn btn-pink" data-action="open-detail" data-id="${owned.id}">VIEW MY COPY →</button></div>`;
  } else if (want) {
    actionHtml = `<p class="key-onwant">🎯 Already on your Want List — the hunt is on. When another member shelves a copy, it shows up in your Want List panel and your Notifications.</p>`;
  } else {
    actionHtml = `<div class="row-actions"><button type="button" class="btn btn-pink" data-action="key-want" data-key="${esc(k.id)}">🎯 WANT IT — ADD TO MY WANT LIST</button></div>`;
  }
  openModal(`
    ${modalHead(`${k.title} ${k.issue}`)}
    <div class="detail-grid">
      <div>${coverHtml(keyCoverComic(k, true), true)}</div>
      <div class="detail-meta">
        <p><span class="k">Publisher</span>${esc(k.publisher)}</p>
        <p><span class="k">Year</span>${esc(String(k.year))}</p>
        ${keyCategoryOf(k) !== "comic"
          ? `<p><span class="k">Wing</span>${WINGS[keyCategoryOf(k)].emoji} ${esc(WINGS[keyCategoryOf(k)].name)}</p>`
          : `<p><span class="k">Era</span>${esc(KEY_ERA_LABELS[keyEraOf(k.year)])}</p>`}
        ${k.line ? `<p><span class="k">${esc(WINGS[keyCategoryOf(k)].lineLabel || "Line")}</span>${esc(k.line)}</p>` : ""}
        <p><span class="k">Key type</span>${esc(keyTypeLabel(k))}</p>
        <p><span class="k">Featuring</span>${esc(k.characters)}</p>
        <p class="key-desc">${esc(k.desc)}</p>
        ${actionHtml}
      </div>
    </div>
    ${keyPanelHtml(k, false)}`, true);
}
/* WANT IT files the key on the member's existing Want List — the
   same wishlist book Add a Book makes (status "wishlist"), so the
   Want List panel, its member-match notes and the want-list
   Notifications all pick it up with no new plumbing. */
async function addKeyToWantList(keyId) {
  const k = keyById(keyId);
  if (!k || busy) return;
  if (!user) { openAuth("join"); return; }
  if (!myProfile) { openProfileForm(); return; }
  if (myOwnedCopyOf(k)) { setNotice("You already own this key — check your shelf."); return; }
  if (myWantOf(k)) { setNotice("That key is already on your Want List."); return; }
  busy = true;
  try {
    const payload = {
      title: k.title, issue: k.issue, publisher: k.publisher,
      variant: "", grade: "", is_signed: false,
      status: "wishlist", asking_price_cents: null,
      cover_color: pickTileColor(),
      // A key files a want in its own wing, so it lands on the
      // right shelf (a manga key in the Manga Wing, a game key in
      // the Game Vault), carrying the key's line — a card's set, a
      // game's platform — with it.
      category: keyCategoryOf(k), format: "", edition: "", line: k.line || "",
    };
    const { data, error } = await sb.from("comics").insert({ ...payload, collector_id: myProfile.id }).select("id").single();
    if (error) throw error;
    myComics.unshift({
      ...payload, id: data.id, collector_id: myProfile.id,
      cover_url: null, created_at: new Date().toISOString(),
    });
    setNotice(`🎯 ${k.title} ${k.issue} is on your Want List — track the hunt from your badge (My Shelf).`);
    render();
    if (vaultKeyId === keyId) renderKeyModal(k);
  } catch (ex) {
    setNotice(ex.message || "That didn't save — try again.");
  } finally {
    busy = false;
  }
}

/* ---------------- The Founder's welcome video ----------------
   The hero panel's greeting (index.html) ships without a src: the
   video itself rides in founder-video.js, which is injected only
   when a visitor taps the play overlay — the tap is the gesture
   that lets it play WITH sound, and the landing never downloads
   the ~3 MB greeting for visitors who don't ask for it. Once the
   data URI is on the element, the native controls take over. */
let founderVideoLoading = false;
let founderVideoScriptPromise = null;
/* The one loader for the greeting's payload, shared by the hero
   panel and the entry pre-show: founder-video.js is injected at
   most once per page, however many doors ask for it. The promise
   resets on failure so a later tap can retry. */
function ensureFounderVideo() {
  if (window.MCC_FOUNDER_VIDEO) return Promise.resolve();
  if (founderVideoScriptPromise) return founderVideoScriptPromise;
  founderVideoScriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "./founder-video.js";
    s.onload = () => resolve();
    s.onerror = () => { founderVideoScriptPromise = null; reject(new Error("The Founder's welcome failed to load")); };
    document.head.appendChild(s);
  });
  return founderVideoScriptPromise;
}
function playFounderVideo() {
  const v = document.getElementById("founder-video");
  if (!v) return;
  const btn = document.querySelector(".founder-play");
  const start = () => {
    if (window.MCC_FOUNDER_VIDEO && !v.getAttribute("src")) v.src = window.MCC_FOUNDER_VIDEO;
    if (btn) btn.hidden = true;
    v.play().catch(() => { if (btn) btn.hidden = false; });
  };
  if (window.MCC_FOUNDER_VIDEO) { start(); return; }
  if (founderVideoLoading) return;
  founderVideoLoading = true;
  if (btn) btn.classList.add("loading");
  ensureFounderVideo().then(() => {
    founderVideoLoading = false;
    if (btn) btn.classList.remove("loading");
    start();
  }).catch(() => {
    founderVideoLoading = false;
    if (btn) btn.classList.remove("loading");
    setNotice("The Founder's welcome wouldn't load — check your connection and tap again.");
  });
}

/* ---------------- The Pre-Show: the entry intro ----------------
   The Founder's welcome as the first thing a visitor sees — the
   opening panel of the comic, a theme park ride pre-show
   (index.html #site-intro). Rules of the room:
   - POSTER-FIRST (Joshua's design call, 2026-12-12, replacing the
     muted-autoplay version shipped earlier the same day): the
     pre-show opens on The Founder's portrait with the big
     ▶ HEAR THE FOUNDER'S WELCOME button. NO autoplay at all, and
     the payload isn't even downloaded until the tap — that first
     tap is a sound-allowed gesture, so the greeting starts WITH
     full sound, the way a pre-show starts when the doors close.
     Reduced-motion visitors get exactly the same screen; there is
     no motion until anyone asks for it.
   - Once per visit: a sessionStorage flag is set the moment the
     pre-show opens, so moving around the app or refreshing within
     the visit never replays it; a fresh visit (new session) gets
     it again, members included. No permanent opt-out, no settings.
   - ENTER THE FLOOR is on screen from the first second and the ✕
     sits in the corner — nobody is trapped. When the greeting
     ends, ENTER pulses as the screen's hero.
   - It can never block the floor: the overlay ships hidden, every
     failure path (payload error, video error, a throw anywhere in
     setup) leaves ENTER working, and a password-reset landing
     skips it entirely so the reset form is never stepped in front
     of. The payload is the shared founder-video.js — the intro and
     the hero panel never download a second copy. */
const INTRO_SEEN_KEY = "mcc_intro_seen";
let introActive = false;

function introSeen() {
  try { return window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1"; } catch { return false; }
}
function markIntroSeen() {
  try { window.sessionStorage.setItem(INTRO_SEEN_KEY, "1"); } catch { /* storage refused (private mode): the pre-show may replay on refresh — never an error worth showing */ }
}
function introReducedMotion() {
  try { return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  catch { return false; }
}

function initIntro() {
  const overlay = document.getElementById("site-intro");
  if (!overlay) return;
  try {
    if ((window.location.hash || "").includes("type=recovery")) return;
    if (introSeen()) return;
    const v = document.getElementById("intro-video");
    if (!v) return;
    markIntroSeen();
    introActive = true;
    // Poster-first: the portrait fills the frame and the play
    // button (static markup, already visible) is the only door to
    // motion. Nothing loads and nothing plays until the tap.
    if (window.MCC_FOUNDER_PORTRAIT) v.poster = window.MCC_FOUNDER_PORTRAIT;
    overlay.hidden = false;
    document.body.classList.add("intro-open");
    const enterBtn = overlay.querySelector(".intro-enter");
    const playBtn = overlay.querySelector(".intro-play");
    const note = overlay.querySelector("[data-intro-note]");
    try { if (playBtn) playBtn.focus({ preventScroll: true }); } catch { /* focus is a nicety, never a blocker */ }

    v.addEventListener("error", () => { if (introActive && note) note.hidden = false; });
    v.addEventListener("ended", () => {
      overlay.classList.add("intro-ended");
      const sub = overlay.querySelector(".intro-sub");
      if (sub) sub.textContent = "The floor is yours, collector.";
      if (enterBtn) enterBtn.classList.add("intro-enter-hero");
    });
  } catch {
    // The pre-show must never stand between a visitor and the floor.
    introActive = false;
    overlay.hidden = true;
    document.body.classList.remove("intro-open");
  }
}

function dismissIntro() {
  const overlay = document.getElementById("site-intro");
  if (!overlay || overlay.hidden) return;
  introActive = false;
  const v = document.getElementById("intro-video");
  if (v) { try { v.pause(); } catch { /* ignore */ } }
  overlay.classList.add("intro-leaving");
  document.body.classList.remove("intro-open");
  setTimeout(() => {
    overlay.hidden = true;
    overlay.classList.remove("intro-leaving");
  }, introReducedMotion() ? 40 : 380);
}

/* The one door to motion: ▶ HEAR THE FOUNDER'S WELCOME. The tap
   is a sound-allowed gesture, so the greeting — loaded on this
   tap, never before — starts WITH full sound and gains its
   native controls. A failed load leaves the portrait, the note,
   and ENTER exactly where they were. */
function introPlay() {
  const overlay = document.getElementById("site-intro");
  const v = document.getElementById("intro-video");
  if (!overlay || !v) return;
  const playBtn = overlay.querySelector(".intro-play");
  ensureFounderVideo().then(() => {
    if (window.MCC_FOUNDER_VIDEO && !v.getAttribute("src")) v.src = window.MCC_FOUNDER_VIDEO;
    v.muted = false;
    v.controls = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
    if (playBtn) playBtn.hidden = true;
  }).catch(() => {
    const note = overlay.querySelector("[data-intro-note]");
    if (note) note.hidden = false;
  });
}

/* ---------------- events & init ---------------- */
document.addEventListener("click", (e) => {
  const backdrop = e.target.closest?.("[data-action-backdrop]");
  if (backdrop && e.target === backdrop) { closeModal(); return; }
  const el = e.target.closest?.("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;
  switch (action) {
    case "dismiss-notice": setNotice(""); break;
    case "close-modal": closeModal(); break;
    case "goto-shelf": setView({ kind: "shelf" }); break;
    case "enter-floor": scrollToSel("#floor-map"); break;
    case "play-founder-video": playFounderVideo(); break;
    case "intro-enter": dismissIntro(); break;
    case "intro-play": introPlay(); break;
    case "floor-nav": floorNav(el.dataset.target); break;
    case "goto-page": closeModal(); setView({ kind: el.dataset.page }); break;
    case "forgot-password": openForgotPassword(); break;
    case "contact-again": contactMsg = ""; render(); break;
    case "shop-retry": shopState = { status: "idle", products: [] }; render(); break;
    case "goto-profile": closeModal(); setView({ kind: "profile", collectorId: id }); break;
    case "open-auth": openAuth(el.dataset.mode || "join"); break;
    case "create-profile": closeModal(); openProfileForm(); break;
    case "edit-profile": openProfileForm(); break;
    case "sign-out":
      sb.auth.signOut().then(async () => {
        setNotice("Signed out. See you around the city.");
        await refreshAll();
        setView({ kind: "gallery" });
      });
      break;
    case "gallery-filter": galleryFilter = el.dataset.filter; render(); break;
    case "heat-prev": heatStep(-1); break;
    case "heat-next": heatStep(1); break;
    case "heat-goto": heatIndex = Number(el.dataset.idx) || 0; showHeatSlide(heatIndex); break;
    case "upc-prev": upcStep(-1); break;
    case "upc-next": upcStep(1); break;
    case "upc-goto": upcIndex = Number(el.dataset.idx) || 0; showUpcomingSlide(upcIndex); break;
    case "shelf-filter": shelfFilter = el.dataset.filter; render(); break;
    case "wing-scope": setWingScope(el.dataset.wing); render(); break;
    case "open-detail": openDetail(id); break;
    case "toggle-like": toggleLike(id); break;
    case "toggle-grail": toggleGrail(id); break;
    case "delete-comment": deleteComment(id); break;
    case "detail-photo": {
      const main = $("#detail-photo-main");
      if (main && el.dataset.url) {
        main.src = el.dataset.url;
        el.closest(".photo-thumbs")?.querySelectorAll("[data-action='detail-photo']").forEach((b) => b.setAttribute("aria-pressed", String(b === el)));
      }
      break;
    }
    case "buy": confirmBuy(id); break;
    case "complete-order": completeOrder(id); break;
    case "ship-order": advanceOrder(id, "shipped"); break;
    case "receive-order": advanceOrder(id, "received"); break;
    case "stripe-onboard": stripeOnboard(); break;
    case "stripe-status": stripeStatus(true); break;
    case "pay-trade-cash": payTradeCash(id); break;
    case "propose-trade": proposeTrade(id); break;
    case "trade-target": selectTradeTarget(id); break;
    case "send-offer": sendOffer(); break;
    case "offer-accept": respondOffer(id, "accepted"); break;
    case "offer-decline": respondOffer(id, "declined"); break;
    case "offer-withdraw": respondOffer(id, "withdrawn"); break;
    case "offer-counter": startCounter(id); break;
    case "cancel-counter": resetTradeBuilder(); render(); break;
    case "admin-feature-book": setFeatured("book", id, true); break;
    case "admin-unfeature-book": setFeatured("book", id, false); break;
    case "admin-feature-member": setFeatured("member", id, true); break;
    case "admin-unfeature-member": setFeatured("member", id, false); break;
    case "report-resolve": resolveReport(id, "resolved"); break;
    case "poll-vote": castPollVote(id); break;
    case "battle-vote": castBattleVote(el.dataset.choice); break;
    case "poll-create": createPoll(); break;
    case "poll-toggle": togglePoll(id); break;
    case "report-dismiss": resolveReport(id, "dismissed"); break;
    case "report-book": openReportModal("book", id, "this book"); break;
    case "report-member": { const rp = profileById(id); openReportModal("member", id, rp ? `@${rp.handle}` : "this member"); break; }
    case "follow-toggle": toggleFollow(id); break;
    case "friend-add": sendFriendRequest(id); break;
    case "friend-accept": acceptFriendship(id); break;
    case "friend-remove": removeFriendship(id); break;
    case "msg-open": openMessageThread(id); break;
    case "msg-back": msgThreadWith = null; msgDraft = ""; render(); break;
    case "msg-new": msgPickerOpen = !msgPickerOpen; render(); break;
    case "radar-artist-pick": pickRadarArtist(el.dataset.name || ""); break;
    case "radar-clear-artist": radarArtist = ""; { const inp = $("#radar-artist"); if (inp) inp.value = ""; } refreshRadarResults(); break;
    case "toggle-values": toggleValues(); break;
    case "export-shelf": exportShelfCsv(); break;
    case "import-pick": { const f = $("#import-file"); if (f) f.click(); break; }
    case "import-paste-go": buildPastePreview(); break;
    case "import-remove": removeImportRow(Number(el.dataset.idx)); break;
    case "import-confirm": runImport(); break;
    case "import-cancel": importRows = null; importMsg = ""; importNote = ""; importResult = ""; render(); break;
    case "notifications-seen": markNotificationsSeen(); break;
    case "copy-collection-link": copyCollectionLink(); break;
    case "goto-shop": setView({ kind: "shop" }); break;
    case "goto-vault": closeModal(); setView({ kind: "vault" }); break;
    case "vault-back": setView({ kind: "gallery" }); break;
    case "vault-filter": vaultFilter = el.dataset.filter; render(); break;
    case "open-key": openKeyDetail(el.dataset.key); break;
    case "key-want": addKeyToWantList(el.dataset.key); break;
    case "shirt-request-submit": submitShirtRequest(); break;
    case "add-book": openAddChooser(); break;
    case "add-category": openComicForm(null, null, el.dataset.category); break;
    case "edit-book": openComicForm(id); break;
    case "delete-book": deleteBook(id); break;
  }
});
document.querySelectorAll("#main-nav .nav-btn").forEach((b) => {
  b.addEventListener("click", () => {
    // The MESSAGES tab always lands on the inbox, never a stale thread.
    if (b.dataset.view === "messages") { msgThreadWith = null; msgDraft = ""; msgPickerOpen = false; }
    setView({ kind: b.dataset.view });
  });
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (introActive) dismissIntro(); else closeModal(); } });
// Cover photos: if an image fails to load for any visitor (bad URL,
// missing file), swap its card back to the colour tile rendered beneath
// it rather than leaving a broken-image icon. Capture phase, because
// resource error events do not bubble.
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!img || img.tagName !== "IMG" || !img.classList.contains("photo")) return;
  const wrap = img.closest(".cover");
  img.remove();
  if (!wrap) return;
  wrap.querySelector(".photo-badges")?.remove();
  wrap.classList.remove("has-photo");
  wrap.classList.add("tile");
  if (wrap.dataset.large === "1") wrap.classList.add("large");
}, true);

/* ---------------- branding: final logo, backdrop, label fit ----------------
   The final comic-cover logo ships in logo.js as window.MCC_LOGO. Set it
   as the hero logo and the faded page backdrop, and measure the masthead
   and tab labels on screen, shrinking each until it fits inside its
   box — the same guarantee the Collector's Hub rebuild uses, so no word
   clips, splits mid-word, or spills at any phone width. */
(function initBranding() {
  if (window.MCC_LOGO) {
    const backdrop = $("#site-backdrop");
    if (backdrop) backdrop.style.backgroundImage = `url(${window.MCC_LOGO})`;
    document.querySelectorAll("img[data-mcc-logo]").forEach((img) => { img.src = window.MCC_LOGO; });
  }
  // The Founder's welcome wears his portrait until it plays: the
  // hero <video> is static markup (index.html), so its poster is
  // set here from founder.js, the same data-URI pattern as the logo.
  if (window.MCC_FOUNDER_PORTRAIT) {
    const fv = document.querySelector("video[data-founder-video]");
    if (fv) fv.poster = window.MCC_FOUNDER_PORTRAIT;
  }
  function fitText(el, maxPx, minPx) {
    if (!el) return;
    let size = maxPx;
    el.style.fontSize = `${size}px`;
    while (size > minPx && el.scrollWidth > el.clientWidth + 1) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
  }
  function fitBranding() {
    fitText($(".masthead"), 58, 16);
    document.querySelectorAll("#main-nav .nav-btn").forEach((b) => fitText(b, 13, 7.5));
  }
  // renderHeader() calls this after every render, so the labels are
  // re-fitted whenever the tab row changes (sign-in, sign-out).
  window.__mccFitBranding = fitBranding;
  fitBranding();
  if (document.fonts?.ready) document.fonts.ready.then(fitBranding);
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitBranding, 120);
  });
})();

/* ---------------- Stripe return landings ----------------
   Stripe sends members back to the site root with a marker in the URL:
   ?payment=success&kind=buy|trade after a checkout, ?payment=cancelled
   when they back out, ?stripe=return / ?stripe=refresh around payout
   onboarding. Show the right notice, sync payout state, and clean the
   URL so a reload doesn't replay it. */
async function handleReturnParams() {
  let q;
  try { q = new URLSearchParams(window.location.search); } catch { return; }
  const payment = q.get("payment");
  const stripe = q.get("stripe");
  if (!payment && !stripe) return;
  try { window.history.replaceState({}, "", window.location.pathname); } catch { /* ignore */ }
  if (payment === "success") {
    setNotice(q.get("kind") === "trade"
      ? "Cash sent! The trade in your Trade tab will show it as paid in a few seconds."
      : "Payment sent! Your order appears under YOUR ORDERS in the Market as soon as Stripe confirms it — usually a few seconds.");
    // The webhook writes the order a beat after the redirect lands.
    setTimeout(async () => { try { await refreshAll(); render(); } catch { /* keep current data */ } }, 4000);
  } else if (payment === "cancelled") {
    setNotice("Checkout cancelled — nothing was charged.");
  }
  if (stripe === "return") {
    if (user && myProfile) setView({ kind: "shelf" });
    await stripeStatus(false);
    setNotice(myProfile?.stripe_payouts_enabled
      ? "Welcome back — your payouts are ready. Buyers can pay you by card now."
      : "Welcome back. If Stripe still shows steps to finish, tap FINISH SETUP on your shelf.");
  } else if (stripe === "refresh") {
    // Stripe's onboarding link expired mid-flow — mint a fresh one.
    stripeOnboard();
  }
}

async function boot() {
  // A password-reset email lands back here carrying its marker in
  // the URL hash (#…&type=recovery). Note it now, before anything can
  // clear the hash; once the session below is in, the set-a-new-
  // password form opens (the PASSWORD_RECOVERY auth event is the
  // second net). An expired or broken link carries an error in the
  // hash instead — say so plainly and clean the URL so a reload
  // doesn't replay it.
  let authLinkError = "";
  try {
    const hash = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
    if (hash.get("type") === "recovery") recoveryPending = true;
    if (hash.get("error")) {
      authLinkError = /otp_expired|access_denied/i.test(`${hash.get("error_code") || ""} ${hash.get("error") || ""}`)
        ? "That email link has expired — reset links don't last long. Sign in and tap “Forgot password?” for a fresh one."
        : "That email link didn't work — sign in and tap “Forgot password?” for a fresh one.";
      window.history.replaceState({}, "", window.location.pathname + window.location.search);
    }
  } catch { /* ignore */ }
  try {
    const { data } = await sb.auth.getSession();
    user = data.session?.user || null;
  } catch { user = null; }
  try {
    await refreshAll();
  } catch (e) {
    $("#app").innerHTML = `<div class="center-note">
      <p class="big">THE COMMUNITY DIDN'T LOAD</p>
      <p>${esc(e.message || "Something went wrong reaching the database.")}</p>
      <button type="button" class="btn btn-pink" onclick="location.reload()">TRY AGAIN</button>
    </div>`;
    renderHeader();
    return;
  }
  // A personal collection link (?collector=<handle>, or the collector
  // id) lands straight on that collector's shelf — it's where a
  // scanned shirt barcode points. An unknown handle simply leaves
  // the gallery as the opening view.
  const deepCollector = collectorFromUrl();
  if (deepCollector) view = { kind: "profile", collectorId: deepCollector.id };
  render();
  if (authLinkError) setNotice(authLinkError);
  if (recoveryPending) {
    if (user) openResetPassword();
    else {
      recoveryPending = false;
      setNotice("That reset link didn't sign you in — request a fresh one with “Forgot password?” on the sign-in box.");
    }
  }
  // Payments switch themselves on when the Stripe functions + keys
  // exist; until then this resolves to "off" and nothing changes.
  loadStripeConfig().then(async (on) => {
    if (on) {
      render();
      await maybeSyncPayouts();
    }
    handleReturnParams();
  });
}
sb.auth.onAuthStateChange(async (_event, session) => {
  // A password-reset link signs the member in with a recovery
  // session: put the set-a-new-password form in front of them over
  // whatever they're looking at. (boot() catches the same landing
  // from the URL hash, in case this event fired before the listener
  // settled — opening the form twice is harmless, it just redraws.)
  if (_event === "PASSWORD_RECOVERY") {
    recoveryPending = true;
    if (session?.user) {
      user = session.user;
      openResetPassword();
    }
  }
  const nextUser = session?.user || null;
  if ((nextUser?.id || null) !== (user?.id || null)) {
    user = nextUser;
    try { await refreshAll(); } catch { /* keep current data */ }
    render();
  }
});
initIntro();
boot();

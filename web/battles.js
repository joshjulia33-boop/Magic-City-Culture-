/* Magic City Culture — COVER BATTLE data (static file, no database
   step for the PAIRING). One battle at a time: two landmark keys
   from THE KEY VAULT (web/keys.js) face off, members vote, and the
   percentages run live off the cover_battle_votes table (see
   ../supabase/add-cover-battles.sql — until that runs, the front
   end treats the table as missing and the battle panel stays
   hidden; the pairing below is inert data until then).

   WEEKLY ROTATION (the founder's one-minute job, by hand):
   1. Move the WINNER of the finished battle into `champion`
      (its key id) — the reigning-champion line then names it.
   2. Give `current` a fresh id (the week stamp works: "2026-w52")
      and two new key ids for a and b. Votes are stored per battle
      id, so a new id starts the tally at zero — old battles' votes
      stay in the table as the record.
   3. Push this one file.

   a / b / champion are KEY IDS from keys.js — never invent an id;
   an id that doesn't resolve hides the battle rather than showing
   a wrong book. Covers are the vault's styled tiles (the vault
   ships no cover photos until one is verified exact-issue), which
   is deliberate: a battle of tiles can never show a wrong cover. */
window.MCC_BATTLE = {
  updatedAt: "2026-12-18",
  current: {
    id: "2026-w52",
    question: "The two most famous first appearances in Marvel history. Only one hangs higher.",
    a: "amazing-fantasy-15",
    b: "incredible-hulk-181",
  },
  /* No champion yet — the first battle crowns the first one. Set
     { keyId: "<winner's key id>" } here when rotating (see above)
     and the reigning-champion line appears under the battle. */
  champion: null,
};

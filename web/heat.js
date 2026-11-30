/* Magic City Culture — HEAT MONITOR data (static file, no database step).
   The hottest comics right now, ranked by REAL SALES HEAT — copies
   actually selling and at what prices — across eBay sold listings,
   Whatnot, GoCollect / CovrPrice / Key Collector movers and comic
   news. This is public market data about comics in general; it never
   contains any member's private values.

   REFRESH (see BUILD_NOTES.md, "Heat Monitor" section): replace the
   items array and updatedAt below with fresh research, keep the exact
   field shape, verify every coverUrl returns an image before using it
   (coverUrl: null renders the site's placeholder tile), then push
   this single file. */
window.MCC_HEAT = {
  updatedAt: "2026-11-30T14:27:12Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Star Trek",
      issue: "#2 — Photo Cover B (IDW, 2026)",
      note: "CovrPrice's #1 for the week ending Nov 29 — 25 copies sold at a 7-day growth trend of 268% as fans hunt the Patrick Stewart photo cover.",
      priceSignal: "25 copies sold, high sale $20 raw NM, FMV $16 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/star-trek-2026-2-1221907/star-trek-2026-2-1185527-197yx5o-cover_md.webp",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 2,
      title: "Chainkata",
      issue: "#1 — Ito Virgin Foil, Davis Rider Comics, Limited 444 (Image, 2026)",
      note: "CovrPrice's #2 for the week ending Nov 29 — 27 copies sold, up 119% in 7 days; only 444 copies of the Ito virgin foil exist.",
      priceSignal: "High sale $195 raw NM, FMV $164 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://itoscaresme.shop/cdn/shop/files/ito-cover-chainkata-1-davis-rider-comics-excl-foil-virgin.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+ito+virgin+foil&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 3,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson regular cover (Image, 2026)",
      note: "CovrPrice's #5 by rank but the volume king of the week ending Nov 29 — 381 copies sold, up 38%, after the 250K+ first print sold out.",
      priceSignal: "381 copies sold, high sale $100 graded 9.8, raw NM FMV $13 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-5698084.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 4,
      title: "Absolute Batman",
      issue: "#1 — Cover A (DC, 2024)",
      note: "Still posting huge sales — a $9,760 CGC 9.9 sale led the week, and Nov 29 news that Snyder is breaking the animated series' first-season story keeps demand climbing.",
      priceSignal: "High sale $9,760 CGC 9.9; 19 copies sold, high $350 raw NM, FMV $341 — CovrPrice Top 20, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202407-0000462165.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=absolute+batman+%231&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 5,
      title: "Absolute Batman",
      issue: "#25 — Clay Mann & Nick Dragotta Foil (DC, 2026)",
      note: "New to the Top 10 on pure velocity — 98 copies sold in the CovrPrice week ending Nov 29, up 11%, the second-highest copy count in the Top 20.",
      priceSignal: "98 copies sold, high sale $75 raw NM, FMV $43 — CovrPrice runners-up, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000543309.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=absolute+batman+%2325+foil&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 6,
      title: "Inanna: The Name She Lost",
      issue: "#1 — Serena Bell 1:20 variant (Vault, 2026)",
      note: "CovrPrice's #3 for the week ending Nov 29 — the Serena Bell 1:20 incentive sold 6 copies, up 118% in 7 days.",
      priceSignal: "High sale $106 raw NM, FMV $29 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://www.comixzone.com/media/catalog/product/S/E/SEP268218_HN7Z4ZAWDK629Ie8.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=inanna+the+name+she+lost+%231+serena+bell&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 7,
      title: "Afterlife With Archie",
      issue: "#1 — Francesco Francavilla Cover A (Archie, 2013)",
      note: "CovrPrice's #4 for the week ending Nov 29 — 8 copies sold, up 75%, after Disney+ cast Archie, Veronica, Betty, Jughead and Sabrina for the Halloween 2027 series.",
      priceSignal: "High sale $34 raw NM, FMV $29 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/d/dd/AfterlifewithArchieIssue1cover.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=afterlife+with+archie+%231+francavilla&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 8,
      title: "Chainkata",
      issue: "#2 — Ito Gotham Central Comics Virgin, Limited 500 (Image, 2026)",
      note: "New entry and already CovrPrice's #7 — 7 copies sold a full month before release as the Ito exclusive formula repeats for issue #2.",
      priceSignal: "High sale $119 raw NM, FMV $110 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://www.gothamcentralcomics.com/cdn/shop/files/Chainkata_02_CoverZF_Front.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%232+ito+gotham+central&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 9,
      title: "Marvel Super-Heroes Secret Wars",
      issue: "#8 — Newsstand (Marvel, 1984)",
      note: "A Key Collector Hot 10 staple (Nov 17 edition) — the first black suit keeps posting big graded sales, led by a $2,495 CGC 9.8 Newsstand copy in the Nov 29 ComicTom countdown.",
      priceSignal: "Top sale $2,495 CGC 9.8 Newsstand — Key Collector Hot 10 / ComicTom weekly countdown, Nov 29, 2026",
      trend: "up",
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/4/42/Secret_Wars_8.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=secret+wars+%238+newsstand&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 10,
      title: "Legion of Super-Heroes",
      issue: "#Ashcan — 2026 SDCC Preview (DC, 2026)",
      note: "New entry at CovrPrice #9 — 11 copies sold after collectors discovered the wraparound back cover is the first cover appearance of Bat-Lad.",
      priceSignal: "11 copies sold, high sale $32 raw NM, FMV $24 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://i.ebayimg.com/images/g/cb4AAeSwLBFqhZcd/s-l1600.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=legion+of+super-heroes+ashcan+sdcc&LH_Sold=1&LH_Complete=1"
    }
  ]
};

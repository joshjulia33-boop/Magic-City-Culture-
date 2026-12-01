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
  updatedAt: "2026-12-01T05:03:29Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson regular cover (Image, 2026)",
      note: "Volume king of CovrPrice's week ending Nov 29 — 381 copies sold, up 38%, after the 250K+ first print sold out; no other book came close on copies moved.",
      priceSignal: "381 copies sold, high sale $100 graded 9.8, raw NM FMV $13 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-5698084.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 2,
      title: "Star Trek",
      issue: "#2 — Photo Cover B (IDW, 2026)",
      note: "CovrPrice's #1 mover for the week ending Nov 29 — 25 copies sold at a 7-day growth trend of 268% as fans hunt the Patrick Stewart photo cover.",
      priceSignal: "25 copies sold, high sale $20 raw NM, FMV $16 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/star-trek-2026-2-1221907/star-trek-2026-2-1185527-197yx5o-cover_md.webp",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 3,
      title: "Chainkata",
      issue: "#1 — Ito Virgin Foil, Davis Rider Comics, Limited 444 (Image, 2026)",
      note: "CovrPrice's #2 for the week ending Nov 29 — 27 copies sold, up 119% in 7 days; only 444 copies of the Ito virgin foil exist.",
      priceSignal: "27 copies sold, high sale $195 raw NM, FMV $164 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://itoscaresme.shop/cdn/shop/files/ito-cover-chainkata-1-davis-rider-comics-excl-foil-virgin.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+ito+virgin+foil&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 4,
      title: "Absolute Batman",
      issue: "#25 — Clay Mann & Nick Dragotta Foil (DC, 2026)",
      note: "New to our Top 10 from CovrPrice's runners-up — 98 copies sold, the second-highest volume in the whole Top 20, up 11% in 7 days.",
      priceSignal: "98 copies sold, high sale $75 raw NM, FMV $43 — CovrPrice Top 20 runners-up, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/8716780.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=absolute+batman+%2325+foil&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 5,
      title: "Inanna: The Name She Lost",
      issue: "#1 — Serena Bell 1:20 variant (Vault, 2026)",
      note: "CovrPrice's #3 for the week ending Nov 29 — the Serena Bell 1:20 incentive sold 6 copies, up 118% in 7 days on cover demand.",
      priceSignal: "6 copies sold, high sale $106 raw NM, FMV $29 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://www.comixzone.com/media/catalog/product/S/E/SEP268218_HN7Z4ZAWDK629Ie8.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=inanna+the+name+she+lost+%231+serena+bell&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 6,
      title: "Afterlife With Archie",
      issue: "#1 — Francesco Francavilla Cover A (Archie, 2013)",
      note: "CovrPrice's #4 for the week ending Nov 29 — 8 copies sold, up 75%, after Disney+ cast Archie, Veronica, Betty, Jughead and Sabrina for the Halloween 2027 series.",
      priceSignal: "8 copies sold, high sale $34 raw NM, FMV $29 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/d/dd/AfterlifewithArchieIssue1cover.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=afterlife+with+archie+%231+francavilla&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 7,
      title: "Chainkata",
      issue: "#1 — Nick Dragotta Felix Comic Art exclusive, Limited 1000 (Image, 2026)",
      note: "CovrPrice's #6 for the week ending Nov 29 — 11 copies sold, up 30%; Absolute Batman artist Nick Dragotta's Felix exclusive, limited to 1,000.",
      priceSignal: "11 copies sold, high sale $200 raw NM, FMV $157 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-chainkata-1-nick-dragotta-felix-comic-art-exclusive-release-date-12-30-2026-te-0926im0263-dragotta-felix-1266916378.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+dragotta+felix&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 8,
      title: "X-Men",
      issue: "#266 — Andy Kubert Direct (Marvel, 1990)",
      note: "New to our Top 10 from CovrPrice's runners-up — 13 copies sold, up 9%; the first Gambit key keeps moving at graded prices near $600.",
      priceSignal: "13 copies sold, high sale $590 graded 9.8, raw NM FMV $150 — CovrPrice Top 20 runners-up, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/795299.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=x-men+%23266&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 9,
      title: "Spawn",
      issue: "#9 — Todd McFarlane Direct (Image, 1993)",
      note: "New to our Top 10 from CovrPrice's runners-up — 19 copies sold, up 8%; the first Angela book never leaves the movers list for long.",
      priceSignal: "19 copies sold, high sale $86 graded 9.8, raw NM FMV $11 — CovrPrice Top 20 runners-up, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/725809.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=spawn+%239&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 10,
      title: "Absolute Batman",
      issue: "#1 — Nick Dragotta Regular (DC, 2024)",
      note: "New to our Top 10 from CovrPrice's runners-up — 19 copies sold, up 6%, with raw copies still clearing above $300 two years after launch.",
      priceSignal: "19 copies sold, high sale $350 raw NM, FMV $341 — CovrPrice Top 20 runners-up, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/7694879.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=absolute+batman+%231+dragotta&LH_Sold=1&LH_Complete=1"
    }
  ]
};

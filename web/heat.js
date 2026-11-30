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
  updatedAt: "2026-11-30T21:13:44Z",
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
      priceSignal: "27 copies sold, high sale $195 raw NM, FMV $164 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://itoscaresme.shop/cdn/shop/files/ito-cover-chainkata-1-davis-rider-comics-excl-foil-virgin.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+ito+virgin+foil&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 3,
      title: "Inanna: The Name She Lost",
      issue: "#1 — Serena Bell 1:20 variant (Vault, 2026)",
      note: "CovrPrice's #3 for the week ending Nov 29 — the Serena Bell 1:20 incentive sold 6 copies, up 118% in 7 days on cover demand.",
      priceSignal: "6 copies sold, high sale $106 raw NM, FMV $29 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://www.comixzone.com/media/catalog/product/S/E/SEP268218_HN7Z4ZAWDK629Ie8.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=inanna+the+name+she+lost+%231+serena+bell&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 4,
      title: "Afterlife With Archie",
      issue: "#1 — Francesco Francavilla Cover A (Archie, 2013)",
      note: "CovrPrice's #4 for the week ending Nov 29 — 8 copies sold, up 75%, after Disney+ cast Archie, Veronica, Betty, Jughead and Sabrina for the Halloween 2027 series.",
      priceSignal: "8 copies sold, high sale $34 raw NM, FMV $29 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/d/dd/AfterlifewithArchieIssue1cover.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=afterlife+with+archie+%231+francavilla&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 5,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson regular cover (Image, 2026)",
      note: "CovrPrice's #5 but the volume king of the week ending Nov 29 — 381 copies sold, up 38%, after the 250K+ first print sold out.",
      priceSignal: "381 copies sold, high sale $100 graded 9.8, raw NM FMV $13 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-5698084.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 6,
      title: "Chainkata",
      issue: "#1 — Nick Dragotta Felix Comic Art exclusive, Limited 1000 (Image, 2026)",
      note: "New to our Top 10 at CovrPrice #6 — 11 copies sold, up 30%; Absolute Batman artist Nick Dragotta's Felix exclusive, limited to 1,000.",
      priceSignal: "11 copies sold, high sale $200 raw NM, FMV $157 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-chainkata-1-nick-dragotta-felix-comic-art-exclusive-release-date-12-30-2026-te-0926im0263-dragotta-felix-1266916378.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+dragotta+felix&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 7,
      title: "Chainkata",
      issue: "#2 — Ito Gotham Central Comics Virgin, Limited 500 (Image, 2026)",
      note: "CovrPrice's #7 — 7 copies sold a full month before release as the Ito exclusive formula repeats for issue #2.",
      priceSignal: "7 copies sold, high sale $119 raw NM, FMV $110 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "heating",
      coverUrl: "https://www.gothamcentralcomics.com/cdn/shop/files/Chainkata_02_CoverZF_Front.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%232+ito+gotham+central&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 8,
      title: "Chainkata",
      issue: "#Ashcan — Daniel Warren Johnson Retailer Preview (Image, 2026)",
      note: "New to our Top 10 at CovrPrice #8 — 9 copies sold, up 14%; the July retailer-preview ashcan was the first look at the series now dominating the chart.",
      priceSignal: "9 copies sold, high sale $300 raw NM+, FMV $189 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://i.ebayimg.com/images/g/vRUAAeSwKfxqx-5x/s-l500.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+ashcan+retailer+preview&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 9,
      title: "Legion of Super-Heroes",
      issue: "#Ashcan — 2026 SDCC Preview (DC, 2026)",
      note: "CovrPrice's #9 — 11 copies sold after collectors discovered the wraparound back cover is the first cover appearance of Bat-Lad.",
      priceSignal: "11 copies sold, high sale $32 raw NM, FMV $24 — CovrPrice Top 10, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://i.ebayimg.com/images/g/cb4AAeSwLBFqhZcd/s-l1600.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=legion+of+super-heroes+ashcan+sdcc&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 10,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson Felix Comic Art Wraparound, Limited 1000 (Image, 2026)",
      note: "New to our Top 10 at CovrPrice #10 — Johnson's own wraparound Felix exclusive, limited to 1,000, posted the highest raw price of any Chainkata edition this week.",
      priceSignal: "High sale $305 raw NM, FMV $273 — CovrPrice Top 10 via Bleeding Cool, week ending Nov 29, 2026",
      trend: "up",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-chainkata-1-daniel-warren-johnson-felix-comic-art-exclusive-release-date-12-30-2026-te-0926im0263-dwj-felix-1266916376.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+felix+wraparound&LH_Sold=1&LH_Complete=1"
    }
  ]
};

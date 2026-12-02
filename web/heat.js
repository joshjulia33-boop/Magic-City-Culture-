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
  updatedAt: "2026-12-02T05:02:45Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson Regular (Image, 2026)",
      note: "The volume king: CovrPrice tracked 381 copies sold in 7 days (+38%) — by far the most copies of any book on either CovrPrice list this week.",
      priceSignal: "381 copies sold, high sale $100 for a Graded 9.8, FMV $13 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1125884/chainkata-1_da0683b52f.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 2,
      title: "Star Trek",
      issue: "#2 — Photo Cover B (IDW, 2026)",
      note: "CovrPrice's growth leader this week: the Patrick Stewart photo cover spiked to the top of its list as fans hunted covers of the actor.",
      priceSignal: "25 copies sold, 7-day growth +268%, high sale $20 raw NM, FMV $16 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/star-trek-2026-2-1221907/star-trek-2026-2-1185527-197yx5o-cover_md.webp",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 3,
      title: "Chainkata",
      issue: "#1 — Ito Davis Rider Comics Virgin Foil, Limited 444 (Image, 2026)",
      note: "The limited-444 Ito virgin foil is the priciest Chainkata chase: 27 copies sold in 7 days at a +119% growth trend.",
      priceSignal: "27 copies sold, high sale $195 raw NM, FMV $164 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "heating",
      coverUrl: "https://itoscaresme.shop/cdn/shop/files/ito-cover-chainkata-1-davis-rider-comics-excl-foil-virgin.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 4,
      title: "Capes",
      issue: "#13 — Nate Bellegarde & Annalisa Leoni Business Baby Variant, Cover G (Image, 2026)",
      note: "Still #1 on CovrPrice's second weekly list (week ending Nov 30) — first in-comic appearance of Business Baby from the Invincible animated series.",
      priceSignal: "High sale $40 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "heating",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202610-0000543453.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 5,
      title: "Absolute Batman",
      issue: "#25 — Clay Mann & Nick Dragotta Foil (DC, 2026)",
      note: "Quiet volume monster: 98 copies sold in 7 days on CovrPrice's runners-up list — second only to Chainkata #1 Regular in copies moved.",
      priceSignal: "98 copies sold, high sale $75 raw NM, FMV $43 raw NM — CovrPrice Runners-Up, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/8716780.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-runners-up-for-week-ending-11-29-26/"
    },
    {
      rank: 6,
      title: "Inanna: The Name She Lost",
      issue: "#1 — Serena Bell 1:20 Variant (2026)",
      note: "CovrPrice's #3 this week: Serena Bell's 1:20 retailer incentive kept climbing at +118% growth on strong cover-art demand.",
      priceSignal: "6 copies sold, 7-day growth +118%, high sale $106 raw NM, FMV $29 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "heating",
      coverUrl: "https://www.comixzone.com/media/catalog/product/S/E/SEP268218_HN7Z4ZAWDK629Ie8.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 7,
      title: "Afterlife With Archie",
      issue: "#1 — Francesco Francavilla Cover A (Archie, 2013)",
      note: "Back on the move: the Disney+ series (due Halloween 2027) announced its Archie, Veronica, Betty, Jughead and Sabrina cast this past week and copies started selling again.",
      priceSignal: "8 copies sold, 7-day growth +75%, high sale $34 raw NM, FMV $29 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "heating",
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/d/dd/AfterlifewithArchieIssue1cover.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 8,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "Holds from last edition: #2 on CovrPrice's Nov 30 list — Titmouse announced a Fireborn animated series, and this issue holds Fireborn's first look.",
      priceSignal: "High sale $70 raw NM, FMV $55 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 9,
      title: "Chainkata",
      issue: "#1 — Nick Dragotta Felix Comic Art, Limited 1000 (Image, 2026)",
      note: "Dragotta's Absolute Batman fame plus a 1,000-copy limit keeps this Felix exclusive chasing: 11 copies sold at a +30% trend.",
      priceSignal: "11 copies sold, high sale $200 raw NM, FMV $157 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "up",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-chainkata-1-nick-dragotta-felix-comic-art-exclusive-release-date-12-30-2026-te-0926im0263-dragotta-felix-1266916378.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 10,
      title: "Legion of Super-Heroes",
      issue: "#Ashcan — 2026 SDCC Preview (DC, 2026)",
      note: "The SDCC ashcan was re-discovered as the first cover appearance of Bat Lad (back-cover wraparound) and took off on the aftermarket.",
      priceSignal: "11 copies sold, 7-day growth +12%, high sale $32 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Comics Heating Up)",
      trend: "up",
      coverUrl: "https://i.ebayimg.com/images/g/cb4AAeSwLBFqhZcd/s-l1600.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    }
  ]
};

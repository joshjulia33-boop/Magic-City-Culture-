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
  updatedAt: "2026-12-04T05:04:00Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Chainkata",
      issue: "#1 — Ito Davis Rider Comics Virgin Foil Variant, Limited 444 (Image, 2026)",
      note: "New #1: the limited-444 Ito virgin foil is the priciest Chainkata edition still moving — 27 copies sold at +119% 7-day growth on CovrPrice's sales tracking.",
      priceSignal: "High sale $195 raw NM, FMV $164 raw NM, 27 copies sold — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://itoscaresme.shop/cdn/shop/files/ito-cover-chainkata-1-davis-rider-comics-excl-foil-virgin.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 2,
      title: "Capes",
      issue: "#13 — Nate Bellegarde & Annalisa Leoni Business Baby Variant, Cover G (Image, 2026)",
      note: "Last edition's #1 holds near the top: first in-comic appearance of Business Baby from the Invincible animated series — Key Collector's Key of the Week, late-added and underprinted.",
      priceSignal: "High sale $40 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/series/1129782/Capes13G_Cover_RGB-2_4169095a03399189183b0dc9e9cfb5d4.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 3,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson Regular Cover A (Image, 2026)",
      note: "The volume king: 381 copies sold in CovrPrice's tracking — by far the most copies of any book on either CovrPrice list — as the regular cover keeps churning.",
      priceSignal: "381 copies sold, high sale $100 graded 9.8, FMV $13 raw NM — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1125884/chainkata-1_da0683b52f.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 4,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "Titmouse's Fireborn animated-series announcement still drives this issue, which holds Fireborn's first look and the highest raw high sale on the latest CovrPrice list.",
      priceSignal: "High sale $70 raw NM, FMV $55 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 5,
      title: "Chainkata",
      issue: "#1 — Nick Dragotta Felix Comic Art Variant, Limited 1000 (Image, 2026)",
      note: "Dragotta's Absolute Batman fame crossed over: his limited-1000 Felix Comic Art Chainkata cover posted the highest raw high sale on its CovrPrice list.",
      priceSignal: "High sale $200 raw NM, FMV $157 raw NM, 11 copies sold — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-chainkata-1-nick-dragotta-felix-comic-art-exclusive-release-date-12-30-2026-te-0926im0263-dragotta-felix-1266916378.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 6,
      title: "Absolute Batman",
      issue: "#1 — Nick Dragotta 4th Print Inks/Foil Variant (DC, 2024)",
      note: "Black Friday market promos plus the Absolute Batman animated series moving forward keep #1 the top collector want in the Absolute line.",
      priceSignal: "High sale $39 raw VF, FMV $44 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "up",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202411-0000479132.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 7,
      title: "Star Trek",
      issue: "#2 — Photo Variant, Cover B (IDW, 2026)",
      note: "The fastest grower on its CovrPrice list: the Patrick Stewart photo cover jumped +268% in 7 days as fans hunted the tribute cover, topping that week's chart.",
      priceSignal: "High sale $20 raw NM, FMV $16 raw NM, 25 copies sold, +268% 7-day growth — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/star-trek-2026-2-1221907/star-trek-2026-2-1185527-197yx5o-cover_md.webp",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 8,
      title: "Chainkata",
      issue: "Ashcan — Daniel Warren Johnson Retailer Preview (Image, 2026)",
      note: "The book that started the wave: the retailer-preview ashcan — the first look at Chainkata — keeps commanding the highest FMV of any Chainkata edition tracked.",
      priceSignal: "High sale $300 raw NM+, FMV $189 raw NM, 9 copies sold — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "up",
      coverUrl: "https://i.ebayimg.com/images/g/vRUAAeSwKfxqx-5x/s-l500.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 9,
      title: "Inanna: The Name She Lost",
      issue: "#1 — Serena Bell Variant, 1:20 (2026)",
      note: "Serena Bell's 1:20 incentive cover was a mega-hit at release and is still moving — +118% 7-day growth with a triple-digit high sale on CovrPrice's tracking.",
      priceSignal: "High sale $106 raw NM, FMV $29 raw NM, 6 copies sold, +118% 7-day growth — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://www.comixzone.com/media/catalog/product/S/E/SEP268218_HN7Z4ZAWDK629Ie8.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 10,
      title: "Afterlife With Archie",
      issue: "#1 — Francesco Francavilla Regular Cover A (Archie Comics, 2013)",
      note: "Adaptation heat returns: the Disney+ Afterlife With Archie series (due Halloween 2027) announced its Archie, Veronica, Betty, Jughead and Sabrina cast, and copies of #1 started moving again.",
      priceSignal: "High sale $34 raw NM, FMV $29 raw NM, 8 copies sold, +75% 7-day growth — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/d/dd/AfterlifewithArchieIssue1cover.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    }
  ]
};

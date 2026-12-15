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
  updatedAt: "2026-12-15T13:51:47Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Thought Bubble Anthology 2019",
      issue: "#NN — Helen Mingjue Chen Cover (Image, 2019)",
      note: "STILL #1: this festival anthology holds the FIRST prototype appearance of Chainkata — Luma shows up as 'Silver' years before her solo series — and the chase is not cooling: 11 copies sold in a week, up 4,100%.",
      priceSignal: "High sale $225 raw VF, FMV $258 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/thought-bubble-anthology-164810-2019-489386/thought-bubble-anthology-164810-2019-489386-902rro-cover_md.webp",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 2,
      title: "Fireborn",
      issue: "#1 — Patrick Mulholland Regular Cover A (Image, 2026)",
      note: "Titmouse is developing Fireborn as an animated series, and the first-appearance book keeps climbing — 31 copies sold this week, up another 216%.",
      priceSignal: "High sale $24 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1107661/fireborn-1_d7497c5758.jpg",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 3,
      title: "Star Wars: Legacy",
      issue: "#1 — Adam Hughes Regular Cover A (Dark Horse, 2006)",
      note: "The Star Wars: Starfighter trailer named Ryan Gosling's character Kade Auberon — close enough to Cade Skywalker for speculators, who grabbed 18 copies of his first-appearance book, up 119%.",
      priceSignal: "High sale $41 raw NM, FMV $33 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_ii/600/7022281.jpg",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 4,
      title: "Marvel Super-Heroes Secret Wars",
      issue: "#10 — Mike Zeck Cover (Marvel, 1985)",
      note: "Avengers: Doomsday opens THIS week, and Zeck's shattered-Doom cover is leading the run's charge — 38 copies sold, up 109%.",
      priceSignal: "High sale $140 raw NM+, FMV $40 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_ii/600/7839350.jpg",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 5,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "The Fireborn animated-series halo keeps pulling buyers into its sister book — 12 copies sold, up 60%, with the second-biggest raw high sale on the list.",
      priceSignal: "High sale $60 raw NM+, FMV $55 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 6,
      title: "Absolute Batman",
      issue: "#17 — Nick Dragotta Regular Cover A (DC, 2026)",
      note: "First full Absolute Poison Ivy — plus Snyder reassuring fans the Absolute Batman animated project is on track — and buyers came right back: 11 copies sold, up 54%.",
      priceSignal: "High sale $15 raw NM, FMV $14 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "heating",
      coverUrl: "https://waltscomicshop.com/cdn/shop/files/absolute-batman-17-cover-a-nick-dragotta-4440033.jpg?v=1771605269&width=651",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 7,
      title: "Black Panther",
      issue: "#3 — Alex Ross Regular Cover A (Marvel, 2022)",
      note: "Black Panther 3 casting rumors say Marvel is hunting an actor for Tosin Oduye — his first appearance under an Alex Ross cover moved 21 copies, up 33%.",
      priceSignal: "High sale $17 raw NM, FMV $13 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "up",
      coverUrl: "https://d2pd4uvlyc8xm2.cloudfront.net/us/blackpanther/blackpanther-8-003.jpg",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 8,
      title: "Marvel Super-Heroes Secret Wars",
      issue: "#6 (Marvel, 1984)",
      note: "Riding the same Doomsday wave as #10 — the all-villains Bob Layton cover classic moved 9 copies, up 38%, the week the movie lands.",
      priceSignal: "High sale $24 raw VF, FMV $20 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_ii/originalimage/8298691.jpg",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 9,
      title: "Nova",
      issue: "#1 (Marvel, 1976)",
      note: "The first Nova (Richard Rider) — MCU cosmic-future rumors sent a graded 9.8 to $765, raw copies followed it up, and 11 copies sold, up 36%.",
      priceSignal: "High sale $765 graded 9.8, FMV $71 raw NM — CovrPrice Top 10, week ending Dec 13, 2026 (via Comics Heating Up, Dec 13)",
      trend: "up",
      coverUrl: "https://comicbookaddiction.com/cdn/shop/files/303077_20front.jpg?v=1761500319&width=1200",
      link: "https://comicsheatingup.net/2026/12/13/covrprice-com-top-ten-for-week-ending-12-13-26/"
    },
    {
      rank: 10,
      title: "Absolute Batman",
      issue: "#25 — Cover L, Clay Mann & Nick Dragotta Foil Variant (DC, 2026)",
      note: "PROMOTED from the runners-up bench: the Shonen Jump-style foil that leapt from $8.99 to $60 in a day at launch is STILL moving — 66 copies sold this week, more volume than most of the Top 10.",
      priceSignal: "High sale $60 raw NM, FMV $38 raw NM — CovrPrice Top 10 Runners-Up, week ending Dec 13, 2026 (via Comics Heating Up, Dec 14)",
      trend: "up",
      coverUrl: "https://cdn.shopify.com/s/files/1/0625/4975/4108/files/dc-comics-comic-books-absolute-batman-25-cvr-l-clay-mann-foil-var-release-date-10-28-2026-76194138584602592-0826dc8926-1260029972.jpg?v=1790383450",
      link: "https://comicsheatingup.net/2026/12/14/covrprice-com-top-ten-runners-up-for-week-ending-12-13-26/"
    }
  ]
};

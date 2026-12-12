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
  updatedAt: "2026-12-12T20:10:00Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Thought Bubble Anthology 2019",
      issue: "#NN — Helen Mingjue Chen Cover (Image, 2019)",
      note: "NEW #1: this festival anthology holds the FIRST prototype appearance of Chainkata — Luma shows up as 'Silver' years before her solo series — and the Chainkata explosion just made it the most chased book in the hobby.",
      priceSignal: "High sale $225 raw VF, FMV $258 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/thought-bubble-anthology-164810-2019-489386/thought-bubble-anthology-164810-2019-489386-902rro-cover_md.webp",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 2,
      title: "Creature Corps",
      issue: "#1 — JOK Booster Bundle, Recalled Edition (Image, 2026)",
      note: "NEW: the comic-plus-trading-card bundle was RECALLED — the cards inside were printed oversized by mistake — so sealed bundles got scarce overnight. The bundle's own pack art could not be verified, so no cover is shown rather than a wrong one.",
      priceSignal: "High sale $45 raw NM+, FMV $34 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: null,
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 3,
      title: "Fireborn",
      issue: "#1 — Patrick Mulholland Regular Cover A (Image, 2026)",
      note: "Titmouse is developing Fireborn as an animated series, and the first-appearance book keeps climbing week after week.",
      priceSignal: "High sale $24 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1107661/fireborn-1_d7497c5758.jpg",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 4,
      title: "Star Wars: Legacy",
      issue: "#1 — Adam Hughes Regular Cover A (Dark Horse, 2006)",
      note: "NEW: the Star Wars: Starfighter trailer has fans betting Ryan Gosling's character ties to Cade Skywalker — and running for his first-appearance book, with Darth Krayt and Darth Talon on the Hughes cover.",
      priceSignal: "High sale $41 raw NM, FMV $33 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_ii/600/7022281.jpg",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 5,
      title: "Marvel Super-Heroes Secret Wars",
      issue: "#10 — Mike Zeck Cover (Marvel, 1985)",
      note: "NEW: Avengers: Doomsday hype is officially here, and Zeck's shattered-Doom cover is the Secret Wars issue everyone wants before the movie lands.",
      priceSignal: "High sale $140 raw NM+, FMV $40 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_ii/600/7839350.jpg",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 6,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "Still hot: the Fireborn animated-series halo keeps pulling new readers into Lost Fantasy, and this issue's raw high sale is the second-biggest on the list.",
      priceSignal: "High sale $60 raw NM+, FMV $55 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 7,
      title: "Absolute Batman",
      issue: "#17 — Nick Dragotta Regular Cover A (DC, 2026)",
      note: "First full Absolute Poison Ivy — plus Snyder reassuring fans the Absolute Batman animated project is moving, and buyers came right back to this key.",
      priceSignal: "High sale $15 raw NM, FMV $14 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://waltscomicshop.com/cdn/shop/files/absolute-batman-17-cover-a-nick-dragotta-4440033.jpg?v=1771605269&width=651",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 8,
      title: "Black Panther",
      issue: "#3 — Alex Ross Regular Cover A (Marvel, 2022)",
      note: "NEW: first appearance of Tosin Oduye — Black Panther 3 casting rumors lit the fuse under this Alex Ross cover.",
      priceSignal: "High sale $17 raw NM, FMV $13 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "heating",
      coverUrl: "https://d2pd4uvlyc8xm2.cloudfront.net/us/blackpanther/blackpanther-8-003.jpg",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 9,
      title: "Marvel Super-Heroes Secret Wars",
      issue: "#6 (Marvel, 1984)",
      note: "NEW: riding the same Doomsday wave as #10 — the all-villains Bob Layton cover classic is moving again.",
      priceSignal: "High sale $24 raw VF, FMV $20 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_ii/originalimage/8298691.jpg",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    },
    {
      rank: 10,
      title: "Nova",
      issue: "#1 (Marvel, 1976)",
      note: "NEW: the first Nova (Richard Rider) — MCU cosmic-future speculation sent a graded 9.8 to $765, and raw copies are following it up.",
      priceSignal: "High sale $765 graded 9.8, FMV $71 raw NM — CovrPrice Top 10, week ending Dec 6, 2026 (via Bleeding Cool, Dec 9)",
      trend: "up",
      coverUrl: "https://comicbookaddiction.com/cdn/shop/files/303077_20front.jpg?v=1761500319&width=1200",
      link: "https://bleedingcool.com/comics/chainkata-and-thought-bubble-lead-the-top-10-hottest-comics-last-week/"
    }
  ]
};

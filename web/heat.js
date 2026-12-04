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
  updatedAt: "2026-12-04T13:04:00Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Capes",
      issue: "#13 — Nate Bellegarde & Annalisa Leoni Business Baby Variant, Cover G (Image, 2026)",
      note: "CovrPrice's #1 this week: first in-comic appearance of Business Baby from the Invincible animated series — Key Collector's Key of the Week, late-added and underprinted.",
      priceSignal: "High sale $40 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/series/1129782/Capes13G_Cover_RGB-2_4169095a03399189183b0dc9e9cfb5d4.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 2,
      title: "Chainkata",
      issue: "#1 — Ito Davis Rider Comics Virgin Foil Variant, Limited 444 (Image, 2026)",
      note: "Still the priciest Chainkata edition moving: 27 copies sold at +119% 7-day growth on CovrPrice's sales tracking.",
      priceSignal: "High sale $195 raw NM, FMV $164 raw NM, 27 copies sold — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://itoscaresme.shop/cdn/shop/files/ito-cover-chainkata-1-davis-rider-comics-excl-foil-virgin.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 3,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "Titmouse's Fireborn animated-series announcement drives this issue, which holds Fireborn's first look and the highest raw high sale on the Bleeding Cool CovrPrice list.",
      priceSignal: "High sale $70 raw NM, FMV $55 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 4,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson Regular Cover A (Image, 2026)",
      note: "The volume king: 381 copies sold in CovrPrice's tracking — by far the most copies of any book on either CovrPrice list — as the regular cover keeps churning.",
      priceSignal: "381 copies sold, high sale $100 graded 9.8, FMV $13 raw NM — CovrPrice Top 10 (via Comics Heating Up, Nov 30, 2026)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1125884/chainkata-1_da0683b52f.jpg",
      link: "https://comicsheatingup.net/2026/11/30/covrprice-com-top-ten-for-week-ending-11-29-26/"
    },
    {
      rank: 5,
      title: "Fireborn",
      issue: "#1 — Patrick Mulholland Regular Cover A (Image, 2026)",
      note: "NEW: Titmouse is developing Fireborn as an animated series — CovrPrice puts the first appearance at #4 on its list as buyers grab copies before any teaser drops.",
      priceSignal: "High sale $15 raw NM, FMV $16 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1107661/fireborn-1_d7497c5758.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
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
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson & Mike Spicer Sword & Sorcery Variant, Cover C (Image, 2026)",
      note: "NEW: the only Chainkata cover on Bleeding Cool's CovrPrice list this week — collectors hunting the specific editions they want as the launch's dozens of covers sort out.",
      priceSignal: "High sale $17 raw NM, FMV $12 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1125884/chainkata-1_da0683b52f.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 8,
      title: "Absolute Batman",
      issue: "#17 — Nick Dragotta Regular Cover A (DC, 2026)",
      note: "NEW: first full Absolute Poison Ivy — Snyder's newsletter reassuring fans the animated series is moving forward sent buyers hunting this key issue again.",
      priceSignal: "High sale $15 raw NM, FMV $11 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/76194138584601711",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 9,
      title: "Spawn",
      issue: "#1 — Todd McFarlane Direct Edition (Image, 1992)",
      note: "NEW: Black Friday wishlist buying plus McFarlane teasing an I Saw Santa film project with Spawn, Sam and Twitch put the 1992 launch back on the CovrPrice Top 10.",
      priceSignal: "High sale $43 raw VF, FMV $27 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_ii/originalimage/8528169.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 10,
      title: "The Horror of Godzilla",
      issue: "#2 — Tristan Jones B&W Virgin Variant, 1:10 (IDW, 2026)",
      note: "NEW: Godzilla Minus Zero's big month carries into comics — this 1:10 black-and-white virgin is still a major aftermarket grab; no verified exact-edition cover found, so no cover is shown rather than a wrong one.",
      priceSignal: "High sale $15 raw NM, FMV $12 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: null,
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    }
  ]
};

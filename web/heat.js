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
  updatedAt: "2026-12-03T13:08:08Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Capes",
      issue: "#13 — Nate Bellegarde & Annalisa Leoni Business Baby Variant, Cover G (Image, 2026)",
      note: "New #1 on CovrPrice's latest list: first in-comic appearance of Business Baby from the Invincible animated series — Key Collector's Key of the Week, late-added and underprinted.",
      priceSignal: "High sale $40 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/series/1129782/Capes13G_Cover_RGB-2_4169095a03399189183b0dc9e9cfb5d4.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 2,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "Titmouse announced a Fireborn animated series and this issue holds Fireborn's first look — it carries the highest raw high sale on this week's CovrPrice list.",
      priceSignal: "High sale $70 raw NM, FMV $55 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 3,
      title: "Absolute Batman",
      issue: "#1 — Nick Dragotta 4th Print Inks/Foil Variant (DC, 2024)",
      note: "Black Friday market promos plus the Absolute Batman animated series moving forward keep #1 the top collector want in the Absolute line.",
      priceSignal: "High sale $39 raw VF, FMV $44 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202411-0000479132.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 4,
      title: "Fireborn",
      issue: "#1 — Patrick Mulholland Regular Cover A (Image, 2026)",
      note: "The same Titmouse Fireborn animated-series announcement lifts Fireborn's own #1 — first appearance of Fireborn in his own series, spun out of Lost Fantasy.",
      priceSignal: "High sale $15 raw NM, FMV $16 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1107661/fireborn-1_bfedefe7f5.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 5,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson Sword & Sorcery Variant, Cover C (Image, 2026)",
      note: "The only Chainkata edition left in the Top 10 — down from six editions last week as buyers settle on the covers they actually want; the wave is consolidating.",
      priceSignal: "High sale $17 raw NM, FMV $12 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "cooling",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1125884/chainkata-1_da0683b52f.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 6,
      title: "Absolute Batman",
      issue: "#17 — Nick Dragotta Regular (DC, 2026)",
      note: "Sustained heat: Snyder's newsletter reassured fans the Absolute Batman animated series is moving forward, and this Absolute Poison Ivy arc issue keeps selling.",
      priceSignal: "High sale $15 raw NM, FMV $11 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/8344053.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 7,
      title: "Spawn",
      issue: "#1 — Todd McFarlane Direct Edition (Image, 1992)",
      note: "A returning classic: Black Friday wishlist buying plus McFarlane teasing an 'I Saw Santa' film project featuring Spawn, Sam & Twitch.",
      priceSignal: "High sale $43 raw VF, FMV $27 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/871499.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 8,
      title: "Absolute Batman: Ark-M Special",
      issue: "#1 — Joshua Hixson Regular (DC, 2026)",
      note: "Buyers are grabbing Absolute key issues ahead of the animated series — this special carries the Absolute Deathstroke material getting attention.",
      priceSignal: "High sale $16 raw NM, FMV $15 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/8293831.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 9,
      title: "Absolute Batman",
      issue: "#16 — Nick Dragotta Regular (DC, 2026)",
      note: "Same animated-series halo: Snyder confirmed Warner Bros. Animation work is going well, and #16 joins three other Absolute Batman books in this week's Top 10.",
      priceSignal: "High sale $30 raw NM, FMV $30 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202510-0000514055.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 10,
      title: "The Horror of Godzilla",
      issue: "#2 — Tristan Jones B&W Virgin Variant, 1:10 (IDW, 2026)",
      note: "The Godzilla Minus Zero film halo a week before this cover hit shelves lifts the 1:10 black-and-white virgin edition of the Kai-Sei era horror series.",
      priceSignal: "High sale $15 raw NM, FMV $12 raw NM — CovrPrice Top 10, week ending Nov 29, 2026 (via Bleeding Cool, Dec 1)",
      trend: "heating",
      coverUrl: null,
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    }
  ]
};

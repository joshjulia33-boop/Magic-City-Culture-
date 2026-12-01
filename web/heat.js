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
  updatedAt: "2026-12-01T21:06:18Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Capes",
      issue: "#13 — Nate Bellegarde & Annalisa Leoni Business Baby Variant, Cover G (Image, 2026)",
      note: "CovrPrice's #1 for the week ending Nov 30 — first in-comic appearance of Business Baby from the Invincible animated series, with Kirkman & Bellegarde's origin backup starting here.",
      priceSignal: "High sale $40 raw NM, FMV $24 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "heating",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202610-0000543453.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 2,
      title: "Lost Fantasy",
      issue: "#5 — Maxi Dallo Regular Cover A (Image, 2025)",
      note: "CovrPrice's #2 for the week ending Nov 30 — Titmouse announced a Fireborn animated series, and this issue holds Fireborn's first look, so buyers are grabbing it early.",
      priceSignal: "High sale $70 raw NM, FMV $55 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1100382/lost-fantasy-5_a25ea8155b.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 3,
      title: "Absolute Batman",
      issue: "#1 — Nick Dragotta 4th Print Inks/Foil Variant (DC, 2024)",
      note: "CovrPrice's #3 for the week ending Nov 30 — Black Friday promotions plus Snyder confirming the Absolute Batman animated series is still moving forward.",
      priceSignal: "High sale $39 raw VF, FMV $44 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "up",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202411-0000479132.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 4,
      title: "Fireborn",
      issue: "#1 — Patrick Mulholland Regular Cover A (Image, 2026)",
      note: "CovrPrice's #4 for the week ending Nov 30 — first issue and first appearance of Fireborn, spiking on the Titmouse animated-series announcement.",
      priceSignal: "High sale $15 raw NM, FMV $16 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "heating",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1107661/fireborn-1_bfedefe7f5.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 5,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson Sword & Sorcery Variant, Cover C (Image, 2026)",
      note: "CovrPrice's #5 for the week ending Nov 30 — the ONLY Chainkata cover left in the Top 10 after six last week, as buyers narrow to the covers they actually want.",
      priceSignal: "High sale $17 raw NM, FMV $12 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "cooling",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1125884/chainkata-1_da0683b52f.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 6,
      title: "Absolute Batman",
      issue: "#17 — Nick Dragotta Regular (DC, 2026)",
      note: "CovrPrice's #6 for the week ending Nov 30 — first full Absolute Poison Ivy, reheated by Snyder's newsletter reassurance that the animated series is moving forward with Warner Bros. Animation.",
      priceSignal: "High sale $15 raw NM, FMV $11 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/8344053.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 7,
      title: "Spawn",
      issue: "#1 — Todd McFarlane Direct Edition (Image, 1992)",
      note: "CovrPrice's #7 for the week ending Nov 30 — Black Friday wishlist buying, plus McFarlane teasing active talks on an I Saw Santa film with Spawn, Sam and Twitch.",
      priceSignal: "High sale $43 raw VF, FMV $27 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/871499.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 8,
      title: "Absolute Batman Ark-M Special",
      issue: "#1 — Joshua Hixson Regular (DC, 2026)",
      note: "CovrPrice's #8 for the week ending Nov 30 — animated-series momentum has buyers picking up key Ark-M issues, including this Jack Grimm (Joker) origin one-shot.",
      priceSignal: "High sale $16 raw NM, FMV $15 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_iv/600/8293831.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 9,
      title: "Absolute Batman",
      issue: "#16 — Nick Dragotta Regular (DC, 2026)",
      note: "CovrPrice's #9 for the week ending Nov 30 — same animated-series driver: Snyder says they are breaking down season one with Warner Bros. Animation and it is going well.",
      priceSignal: "High sale $30 raw NM, FMV $30 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "up",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202510-0000514055.jpg",
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    },
    {
      rank: 10,
      title: "The Horror of Godzilla",
      issue: "#2 — Tristan Jones B&W Virgin Variant, 1:10 (IDW, 2026)",
      note: "CovrPrice's #10 for the week ending Nov 30 — riding Godzilla's big month, with the Godzilla Minus Zero film landing a week after this cover hit shelves.",
      priceSignal: "High sale $15 raw NM, FMV $12 raw NM — CovrPrice Top 10, week ending Nov 30, 2026 (via Bleeding Cool)",
      trend: "up",
      coverUrl: null,
      link: "https://bleedingcool.com/comics/business-baby-fireborn-absolute-batman-the-top-10-hottest-comics/"
    }
  ]
};

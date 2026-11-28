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
  updatedAt: "2026-11-28T21:02:57Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "Star Trek",
      issue: "#2 — Photo Cover B (IDW, 2026)",
      note: "Still CovrPrice's #1 for the week ending Nov 22 — the Patrick Stewart photo cover stayed on top in the Nov 26 weekly breakdown, with Chainkata taking six of the other Top 10 spots.",
      priceSignal: "High sale $20 raw NM, fair market value $16 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "heating",
      coverUrl: "https://media.versedb.com/uploads/issues/star-trek-2026-2-1221907/star-trek-2026-2-1185527-197yx5o-cover_md.webp",
      link: "https://bleedingcool.com/comics/patrick-stewart-and-chainkata-in-the-top-ten-hottest-comics-this-week/"
    },
    {
      rank: 2,
      title: "Chainkata",
      issue: "#1 — Ito Virgin Foil, Davis Rider Comics, Limited 444 (Image, 2026)",
      note: "CovrPrice's #2 for the week ending Nov 22 — the 444-copy Ito virgin foil is still the chase cover of the year's biggest launch.",
      priceSignal: "High sale $195 raw NM, fair market value $164 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "up",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+ito+virgin+foil&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 3,
      title: "Inanna: The Name She Lost",
      issue: "#1 — Serena Bell 1:20 variant (Vault, 2026)",
      note: "CovrPrice's #3 for the week ending Nov 22 — the Serena Bell 1:20 incentive was a mega-hit on release and demand is still spiking its price.",
      priceSignal: "High sale $106 raw NM, fair market value $29 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "up",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=inanna+the+name+she+lost+%231+serena+bell&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 4,
      title: "Afterlife With Archie",
      issue: "#1 — Francesco Francavilla Cover A (Archie, 2013)",
      note: "CovrPrice's #4 book — Disney+ cast its Archie, Veronica, Betty, Jughead and Sabrina for the Halloween 2027 series, and copies started moving again; the Nov 26 breakdown flagged it again.",
      priceSignal: "High sale $34 raw NM, fair market value $29 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "up",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=afterlife+with+archie+%231+francavilla&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 5,
      title: "Chainkata",
      issue: "#1 — Daniel Warren Johnson regular cover (Image, 2026)",
      note: "CovrPrice's #5 book — the regular cover keeps selling in massive numbers after its 250K+ first print sold out at the distributor.",
      priceSignal: "Graded 9.8 high sale $100, raw NM fair market value $13 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "heating",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-5698084.jpg",
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 6,
      title: "Chainkata",
      issue: "#1 — Nick Dragotta Felix Comic Art, Limited 1,000 (Image, 2026)",
      note: "CovrPrice's #6 book — Dragotta of Absolute Batman fame on a 1,000-copy Felix Comic Art exclusive, and buyers are chasing it.",
      priceSignal: "High sale $200 raw NM, fair market value $157 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "up",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%231+dragotta+felix&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 7,
      title: "Chainkata",
      issue: "#2 — Ito Gotham Central Comics Virgin, Limited 500 (Image, 2026)",
      note: "CovrPrice's #7 book — a December issue already selling at key prices a month before release on the strength of the Ito exclusive.",
      priceSignal: "High sale $119 raw NM, fair market value $110 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "heating",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+%232+ito+gotham+central&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 8,
      title: "Chainkata",
      issue: "#Ashcan — Daniel Warren Johnson Retailer Preview (Image, 2026)",
      note: "CovrPrice's #8 book — the July retailer-preview ashcan that started the Chainkata frenzy is now selling at key-issue prices.",
      priceSignal: "High sale $300 raw NM+, fair market value $189 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "up",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=chainkata+ashcan&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 9,
      title: "Legion of Super-Heroes",
      issue: "#Ashcan — 2026 SDCC Preview (DC, 2026)",
      note: "CovrPrice's #9 book — collectors discovered Bat-Lad hidden on this wraparound preview's back cover, its first cover appearance; copies sold jumped 475% per Bronze and Modern Gods.",
      priceSignal: "High sale $32 raw NM, fair market value $24 — CovrPrice (weekly Top 10, week ending Nov 22, 2026)",
      trend: "up",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=legion+of+super-heroes+ashcan+sdcc+bat-lad&LH_Sold=1&LH_Complete=1"
    },
    {
      rank: 10,
      title: "Absolute Batman",
      issue: "#1 — Nick Dragotta regular cover, 1st printing (DC, 2024)",
      note: "New entry: GoCollect's #1 hottest comic by eBay sales volume (data valid Nov 7) and a CGC 9.9 copy sold for $9,760 at Heritage's Nov 19-21 auction — sustained volume plus a headline sale.",
      priceSignal: "CGC 9.9 sold $9,760 — Heritage Auctions (Nov 19-21, 2026); raw NM FMV $346 — CovrPrice via Comic Market Pulse (Nov 8, 2026)",
      trend: "heating",
      coverUrl: null,
      link: "https://www.ebay.com/sch/i.html?_nkw=absolute+batman+%231&LH_Sold=1&LH_Complete=1"
    }
  ]
};

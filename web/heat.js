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
  updatedAt: "2026-12-19T02:36:01Z",
  sourceNote: "Ranked from actual sales across eBay sold, Whatnot, price guides and comic news.",
  items: [
    {
      rank: 1,
      title: "John Carter, Warlord of Mars",
      issue: "#18 (Marvel, 1978)",
      note: "Frank Miller's FIRST published work for Marvel — his interior pencils on 'The Master Assassin of Mars' (cover by John Byrne & Rudy Nebres) — became the week's most-chased book as collectors honored Miller's life and work.",
      priceSignal: "High sale $40 raw VF, FMV $11 raw FN — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "heating",
      coverUrl: "https://img.gocollect.com/eyJidWNrZXQiOiJnb2NvbGxlY3QuaW1hZ2VzLnB1YiIsImtleSI6IjAyOTFlOGU1LWYxYWUtNGQwZi1hM2ZlLTk4NjUzZTJjNWEzMy5qcGciLCJlZGl0cyI6eyJyZXNpemUiOnsid2lkdGgiOjMwMH19fQ==",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 2,
      title: "Green Lantern Corps",
      issue: "#23 — Cover C, Kris Anka Card Stock Variant (DC, 2026)",
      note: "Anka's design-sheet cover fronts the first cover appearance of Alexandra DeWitt as the new Black Hand — the week's hottest brand-new book.",
      priceSignal: "High sale $30 raw NM, FMV $25 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "heating",
      coverUrl: "https://media.lunardistribution.com/images/covers/large/1026DC0144.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 3,
      title: "Teen Titans",
      issue: "#4 — Cover D, Eddy Barrows Card Stock Variant (DC, 2026)",
      note: "Barrows' Red Hood cover — Jason Todd looming over the Titans — is the variant everybody walked out of the shop with.",
      priceSignal: "High sale $25 raw NM, FMV $20 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "heating",
      coverUrl: "https://media.lunardistribution.com/images/covers/large/1026DC0012.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 4,
      title: "Legion of Super-Heroes",
      issue: "#4 — Cover D, V Ken Marion Card Stock Variant (DC, 2026)",
      note: "First appearance of Bat-Lad — the Marion variant puts the shadow-monster newcomer front and center, and the market noticed.",
      priceSignal: "High sale $25 raw NM, FMV $11 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "heating",
      coverUrl: "https://media.lunardistribution.com/images/covers/large/1026DC0004.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 5,
      title: "Batman: The Dark Knight Returns",
      issue: "#4 — Direct Edition (DC, 1986)",
      note: "Batman vs. Superman, Miller-style — the finale of the Dark Knight saga, climbing as collectors rebuild their Miller shelves.",
      priceSignal: "High sale $30 raw FN, FMV $9 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "heating",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-5123728.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 6,
      title: "Daredevil",
      issue: "#181 — Direct Edition (Marvel, 1982)",
      note: "Bullseye vs. Elektra — the death of Elektra, one of the most famous single issues of Miller's Daredevil run.",
      priceSignal: "High sale $105 graded 9.4, FMV $34 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "heating",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-4871231.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 7,
      title: "Star Wars: Legacy",
      issue: "#1 — Adam Hughes Cover A (Dark Horse, 2006)",
      note: "BACK on the list and climbing: the Starfighter-trailer spec wave pushed the Hughes cover well past last week's numbers ($41 high / $33 FMV then — $74 / $47 now).",
      priceSignal: "High sale $74 graded 9.4, FMV $47 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "up",
      coverUrl: "https://media.mycomicshop.com/n_ii/600/7022281.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 8,
      title: "Sin City: A Dame to Kill For",
      issue: "#1 (Dark Horse, 1993)",
      note: "Miller writing and drawing his own noir world — the premiere Sin City series issue spiked on a $345 graded 9.8 sale.",
      priceSignal: "High sale $345 graded 9.8, FMV $5 raw FN — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "up",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-1945437.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 9,
      title: "Batman: The Dark Knight Returns",
      issue: "#1 (DC, 1986)",
      note: "The lightning-bolt cover that changed Batman forever — and the first appearance of Carrie Kelley, the first female Robin.",
      priceSignal: "High sale $211 raw VF, FMV $80 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "up",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-2052487.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    },
    {
      rank: 10,
      title: "Wolverine",
      issue: "#1 (Marvel, 1982)",
      note: "Logan's first solo series — Miller's grinning Wolverine cover closes the list carrying the week's biggest raw fair-market value.",
      priceSignal: "High sale $185 raw NM, FMV $175 raw NM — CovrPrice Top 10, week of Dec 14, 2026 (via Bleeding Cool, Dec 16)",
      trend: "up",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-4733652.jpg",
      link: "https://bleedingcool.com/comics/frank-millers-work-dominates-the-top-10-hottest-comics-this-week/"
    }
  ]
};

/* Magic City Culture — HOT UP & COMING data (static file, no database step).
   The upcoming comics most likely to be hot — new #1s, key first
   appearances, event launches, notable variant programs — each with a
   REAL release date (or FOC date, labeled as such) taken from an actual
   source: publisher solicitations and announcements (DC, Marvel, Image,
   IDW), Previews / Penguin Random House listings, Key Collector and
   comic news. Informational only — nothing here is for sale and no
   member's private values are involved.

   REFRESH (see BUILD_NOTES.md, "Hot Up & Coming" section): replace the
   items array and updatedAt below with fresh research, keep the exact
   field shape, never invent a date, a first appearance or a cover,
   verify every coverUrl returns an image before using it
   (coverUrl: null renders the site's placeholder tile), then push
   this single file. */
window.MCC_UPCOMING = {
  updatedAt: "2026-12-12T20:10:00Z",
  sourceNote: "Release dates and details from publisher solicitations and announcements (DC, Marvel, Image, IDW), Previews listings and comic news. Dates can shift — each slide links to its source.",
  items: [
    {
      rank: 1,
      title: "Chainkata",
      issue: "#2 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Still #1 on hard numbers: #1 sold out its 250K+ run, #2 orders passed 100,000 and were projected to 150,000 — 500,000+ combined for the first two issues (Image / Bleeding Cool); a limited Ito Gotham Central variant of #2 is already selling ahead of release.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1132776/chainkata-2_71eba6563c.jpg",
      link: "https://bleedingcool.com/comics/daniel-warren-johnsons-chainkata-tops-half-a-million-with-two-issues/"
    },
    {
      rank: 2,
      title: "Avengers",
      issue: "#2 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-16",
      dateLabel: "Releases Dec 16, 2026",
      whyHot: "NEW: Zdarsky & Checchetto's relaunched Avengers is Marvel's flagship — and the official preview for #2 goes straight at the story nobody thought Marvel would touch: Spider-Man confesses the deal with Mephisto he can't even remember, made to save Aunt May — and now May is in danger again.",
      coverUrl: "https://bleedingcool.com/wp-content/uploads/2026/09/AVEN2026002-Cover.jpg",
      link: "https://bleedingcool.com/comics/the-avengers-2-preview-spider-mans-forgotten-devil-deal/"
    },
    {
      rank: 3,
      title: "Absolute Batman: Beyond Ark-M",
      issue: "#1 — One-shot (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-16",
      dateLabel: "Releases Dec 16, 2026",
      whyHot: "Snyder & Tieri with Francavilla art — Snyder calls it 'a pretty crucial issue' feeding the main Absolute Batman series, with the Absolute Professor Pyg origin; date re-confirmed Dec 16 after two delays.",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-absolute-batman-beyond-ark-m-1-one-shot-cvr-a-francesco-francavilla-release-date-12-16-2026-76194140129400111-0926dc0047-1267676840.jpg",
      link: "https://atlcomicscards.com/blogs/news/absolute-batman-beyond-ark-m-1-delayed-again-new-release-date-cover-guide"
    },
    {
      rank: 4,
      title: "Jessica Jones: Alias",
      issue: "#1 (of 5) (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Bendis & Gaydos reunite for Jessica's 25th anniversary with David Mack painted covers — and Marvel just recategorized #1 to Explicit Content, dropping its digital code.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621746500111",
      link: "https://www.marvel.com/articles/comics/jessica-jones-alias-25th-anniversary-series-brian-michael-bendis-michael-gaydos-december-2026"
    },
    {
      rank: 5,
      title: "Maximum X-Men",
      issue: "#2 (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "Yost & Tony S. Daniel — 'a brand-new mutant picks the worst time to make her stunning debut' plus the arrival of Retribution, per Marvel's January solicitation; #1 launched Dec 2 with a 1:100 virgin, and #2 is on FOC Dec 7 with a 1:25 Siqueira variant.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621728100211",
      link: "https://goldenapplecomics.com/products/75960621728100211"
    },
    {
      rank: 6,
      title: "Black Cat",
      issue: "#18 (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "The direct follow-up to #17's mutant reveal — Felicia earns the X-Men's trust with her new mutant powers and reactivates a dormant mutant-killing Sentinel, per Marvel's solicitation; on FOC Dec 7 with a 1:25 incentive variant.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621252101811",
      link: "https://goldenapplecomics.com/products/75960621252101811"
    },
    {
      rank: 7,
      title: "Star Wars | Marvel: Hope Assembles",
      issue: "#1 (of 6) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "The first-ever Marvel × Star Wars crossover, for Star Wars' 50th anniversary — Kevin Smith & David Marquez retell A New Hope on Earth-616, with an Alex Ross variant and a Kaare Andrews virgin 1:100.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621652900111",
      link: "https://www.theforce.net/story/literature/marvel_comics_january_2027_star_wars_solicitations_191934.asp"
    },
    {
      rank: 8,
      title: "Absolute Black Canary",
      issue: "#1 — One-shot (DC, 2027)",
      publisher: "DC",
      releaseDate: "2027-01-20",
      dateLabel: "Releases Jan 20, 2027",
      whyHot: "NEW: Dinah Lance heads to Bangkok hunting answers about her mother — and lands in the crosshairs of the NEW Absolute Wildcat in his first appearance. By Pornsak Pichetshote & Belén Ortega, spinning out of Absolute Green Arrow; final cover art isn't out yet, so no cover is shown rather than a wrong one.",
      coverUrl: null,
      link: "https://comicpreviews.com/series/absolute-black-canary-2026"
    },
    {
      rank: 9,
      title: "Hulk War: Infernal Rage",
      issue: "#1 (of 5) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-02-03",
      dateLabel: "Releases Feb 3, 2027",
      whyHot: "Johnson & Klein's five-issue Infernal Hulk finale — Marvel is previewing the Infernal Avengers now, the Dec 2 Infernal Hulk vs. Avengers #1 is its direct lead-in, and #1 is on FOC Dec 7 with a 1:100 Klein virgin variant.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621493800111",
      link: "https://www.marvel.com/articles/comics/hulk-war-infernal-rage-event-series-february-2027"
    },
    {
      rank: 10,
      title: "Magneto: End of Days",
      issue: "#1 (of 8) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-02-03",
      dateLabel: "Releases Feb 3, 2027",
      whyHot: "Bendis & Sorrentino (Old Man Logan) reunite for an 8-issue prestige Magneto series — Marvel dropped a lettered preview Dec 1, with Maleev, Opeña and a Sorrentino foil in the variant program; FOC Dec 7, 2026 per Marvel's issue page.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621610900111",
      link: "https://www.comicsbeat.com/preview-magneto-end-of-days-miniseries/"
    }
  ]
};

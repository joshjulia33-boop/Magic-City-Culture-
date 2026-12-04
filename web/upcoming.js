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
  updatedAt: "2026-12-03T21:03:00Z",
  sourceNote: "Release dates and details from publisher solicitations and announcements (DC, Marvel, Image, IDW), Previews listings and comic news. Dates can shift — each slide links to its source.",
  items: [
    {
      rank: 1,
      title: "Chainkata",
      issue: "#2 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Still #1 on hard numbers: #1 sold out its 250K+ run, #2 orders passed 100,000 and were projected to 150,000 — 500,000+ combined for the first two issues (Image / Bleeding Cool).",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1132776/chainkata-2_71eba6563c.jpg",
      link: "https://bleedingcool.com/comics/daniel-warren-johnsons-chainkata-tops-half-a-million-with-two-issues/"
    },
    {
      rank: 2,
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
      rank: 3,
      title: "Magneto: End of Days",
      issue: "#1 (of 8) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-02-03",
      dateLabel: "Releases Feb 3, 2027",
      whyHot: "NEW: Bendis & Sorrentino (Old Man Logan) reunite for an 8-issue prestige Magneto series — Marvel dropped a lettered preview Dec 1, with Maleev, Opeña and a Sorrentino foil in the variant program; FOC Dec 7, 2026 per Marvel's issue page.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621610900111",
      link: "https://www.comicsbeat.com/preview-magneto-end-of-days-miniseries/"
    },
    {
      rank: 4,
      title: "The Princess Murders",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "Seeley & Fleecs (Stray Dogs, Hack/Slash) launch a stylized princess slasher — 40 pages with Jenny Frison variants and an Army of Darkness homage cover in the program; out next Wednesday.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1127170/the-princess-murders-1_b0fa4e6122.jpg",
      link: "https://imagecomics.com/solicitations/solicitations-for-dec-2026"
    },
    {
      rank: 5,
      title: "Legion of Super-Heroes",
      issue: "#4 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "DC's solicitation says 'INTRODUCING... BAT LAD?!' — and the SDCC ashcan with Bat Lad's first cover appearance just hit CovrPrice's Top 10 on real sales.",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/large-5853245.jpg",
      link: "https://leagueofcomicgeeks.com/solicitations/14812/dc-comics-december-2026"
    },
    {
      rank: 6,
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
      rank: 7,
      title: "Fugitive X-Force",
      issue: "#1 (of 5) (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "NEW: Seeley & Fabbio — Cable's mind is compromised and Boom-Boom leads X-Force for the first time, framed and on the run; Canete Cover A also comes as a 1:100 virgin variant.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621722900111",
      link: "https://aiptcomics.com/2026/09/03/fugitive-x-force-1/"
    },
    {
      rank: 8,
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
      rank: 9,
      title: "Absolute Batman",
      issue: "#26 (DC, 2027)",
      publisher: "DC",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "Snyder & Cliff Chiang's Barbara Gordon issue — Snyder calls it 'almost like a Barbara Gordon: Year One,' with DC promising a jaw-dropping reveal about her future in the final pages.",
      coverUrl: "https://www.montrealcomicbookclub.com/wp-content/uploads/2026/11/1126DC0048-1-600x922.jpg",
      link: "https://www.comicsbeat.com/dc-comics-january-2027-solicitations/"
    },
    {
      rank: 10,
      title: "Fantastic Four: Incursions",
      issue: "#1 — One-shot (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "NEW: Parker, Sheridan & Medina's Secret Wars lead-in one-shot — a gamma-powered Fantastic Four vs. a cosmic-powered Bruce Banner, with a Paco Medina Mirror variant; lands days after Avengers: Doomsday.",
      coverUrl: "https://mutation.store/cdn/shop/files/75960621768700111.jpg",
      link: "https://geektherapy.org/marvel-revisits-secret-wars-with-five-incursions-one-shots/"
    }
  ]
};

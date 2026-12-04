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
  updatedAt: "2026-12-04T05:04:00Z",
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
      title: "Black Cat",
      issue: "#17 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "NEW: Marvel's solicitation — 'MEET THE NEWEST MUTANT… FELICIA HARDY?!' — Felicia joins the X-Men after her encounter with Emma Frost, a first in her 47-year history; a Dec 3 preview shows her dropping in on the Alaskan X-Men.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621252101711",
      link: "https://comicsxf.com/2026/12/03/black-cat-17-drops-in-on-the-alaskan-x-men-preview/"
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
      title: "The Forgotten Five",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-16",
      dateLabel: "Releases Dec 16, 2026",
      whyHot: "NEW: Segura & Century with Kennedy & Kotz launch an ongoing series about five powered teens who escaped The Contingency and grew up — series premiere with Villiger, Fiffe and Ordway variants, per Image's December solicitations.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1132428/the-forgotten-five-1_c4828ea10f.jpg",
      link: "https://imagecomics.com/solicitations/solicitations-for-dec-2026"
    },
    {
      rank: 6,
      title: "Hulk War: Infernal Rage",
      issue: "#1 (of 5) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-02-03",
      dateLabel: "Releases Feb 3, 2027",
      whyHot: "NEW: Johnson & Klein's five-issue Infernal Hulk finale — Marvel is previewing the Infernal Avengers now, the Dec 2 Infernal Hulk vs. Avengers #1 is its direct lead-in, and #1 is on FOC Dec 7 with a 1:100 Klein virgin variant.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621493800111",
      link: "https://www.marvel.com/articles/comics/hulk-war-infernal-rage-event-series-february-2027"
    },
    {
      rank: 7,
      title: "Magneto: End of Days",
      issue: "#1 (of 8) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-02-03",
      dateLabel: "Releases Feb 3, 2027",
      whyHot: "Bendis & Sorrentino (Old Man Logan) reunite for an 8-issue prestige Magneto series — Marvel dropped a lettered preview Dec 1, with Maleev, Opeña and a Sorrentino foil in the variant program; FOC Dec 7, 2026 per Marvel's issue page.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621610900111",
      link: "https://www.comicsbeat.com/preview-magneto-end-of-days-miniseries/"
    },
    {
      rank: 8,
      title: "Absolute Black Canary",
      issue: "#1 — One-shot (DC, 2027)",
      publisher: "DC",
      releaseDate: "2027-01-20",
      dateLabel: "Releases Jan 20, 2027",
      whyHot: "NEW: Pichetshote & Ortega spin Dinah Lance out of Absolute Green Arrow — she heads to Bangkok into the crosshairs of the new Absolute Wildcat, tied back to Absolute Evil #1, with Albuquerque variants and a TK foil, per DC's January 2027 solicitations.",
      coverUrl: "https://www.montrealcomicbookclub.com/wp-content/uploads/2026/11/1126DC0054.jpg",
      link: "https://www.comicsbeat.com/dc-comics-january-2027-solicitations/"
    },
    {
      rank: 9,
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
      rank: 10,
      title: "Star Wars | Marvel: Hope Assembles",
      issue: "#1 (of 6) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "The first-ever Marvel × Star Wars crossover, for Star Wars' 50th anniversary — Kevin Smith & David Marquez retell A New Hope on Earth-616, with an Alex Ross variant and a Kaare Andrews virgin 1:100.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621652900111",
      link: "https://www.theforce.net/story/literature/marvel_comics_january_2027_star_wars_solicitations_191934.asp"
    }
  ]
};

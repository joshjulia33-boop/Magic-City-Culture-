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
  updatedAt: "2026-12-02T05:02:45Z",
  sourceNote: "Release dates and details from publisher solicitations and announcements (DC, Marvel, Image, IDW), Previews listings and comic news. Dates can shift — each slide links to its source.",
  items: [
    {
      rank: 1,
      title: "Absolute Batman: Beyond Ark-M",
      issue: "#1 — One-shot (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-16",
      dateLabel: "Releases Dec 16, 2026",
      whyHot: "Still #1: Snyder & Tieri with Francavilla art — Snyder calls it 'a pretty crucial issue' feeding the main Absolute Batman series, with the Absolute Professor Pyg origin.",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-absolute-batman-beyond-ark-m-1-one-shot-cvr-a-francesco-francavilla-release-date-12-16-2026-76194140129400111-0926dc0047-1267676840.jpg",
      link: "https://atlcomicscards.com/blogs/news/absolute-batman-beyond-ark-m-1-delayed-again-new-release-date-cover-guide"
    },
    {
      rank: 2,
      title: "Chainkata",
      issue: "#2 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Orders already passed 100,000 and were projected to 150,000 pre-FOC — and its Ito Gotham Central virgin exclusive is already pre-selling at a $119 high sale a month early (CovrPrice).",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1132776/chainkata-2_71eba6563c.jpg",
      link: "https://bleedingcool.com/comics/daniel-warren-johnsons-chainkata-tops-half-a-million-with-two-issues/"
    },
    {
      rank: 3,
      title: "The Princess Murders",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "New entry: Seeley & Fleecs (Stray Dogs, Hack/Slash) launch a stylized princess slasher — 40 pages with Jenny Frison variants and an Army of Darkness homage cover in the program.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1127170/the-princess-murders-1_b0fa4e6122.jpg",
      link: "https://imagecomics.com/solicitations/solicitations-for-dec-2026"
    },
    {
      rank: 4,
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
      rank: 5,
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
      rank: 6,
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
      rank: 7,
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
      rank: 8,
      title: "Absolute Black Canary",
      issue: "#1 — One-shot (DC, 2027)",
      publisher: "DC",
      releaseDate: "2027-01-20",
      dateLabel: "Releases Jan 20, 2027",
      whyHot: "A brand-new Absolute-line #1 spinning out of Absolute Green Arrow — Pichetshote & Belén Ortega debut the new Absolute Wildcat hunting Dinah; Bleeding Cool led its January 2027 solicits coverage with this book.",
      coverUrl: "https://www.montrealcomicbookclub.com/wp-content/uploads/2026/11/1126DC0054.jpg",
      link: "https://bleedingcool.com/comics/official-dc-comics-january-2027-full-solicits-absolute-black-canary/"
    },
    {
      rank: 9,
      title: "The Forgotten Five",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-16",
      dateLabel: "Releases Dec 16, 2026",
      whyHot: "New entry: Segura & Century with Pat Kennedy launch a new ongoing superhero series — five powered teens who escaped The Contingency, grown up and pulled back in, with Villiger, Fiffe and Ordway covers.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1132428/the-forgotten-five-1_c4828ea10f.jpg",
      link: "https://imagecomics.com/solicitations/solicitations-for-dec-2026"
    },
    {
      rank: 10,
      title: "Vampire on Aisle 6",
      issue: "#1 (of 3) (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "New entry: Zoe Thorogood & Joe Whiteford's three-issue vampire-in-a-superstore premiere — a comic plus an eight-song Harley Poe album streaming the same day, with a Thorogood 1:50 incentive.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1127216/vampire-on-aisle-6-1-of-3_1b75bdf6e5.jpg",
      link: "https://imagecomics.com/solicitations/solicitations-for-dec-2026"
    }
  ]
};

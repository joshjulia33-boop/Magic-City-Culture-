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
  updatedAt: "2026-12-01T21:06:18Z",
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
      title: "Star Wars | Marvel: Hope Assembles",
      issue: "#1 (of 6) (Marvel, 2027)",
      publisher: "Marvel",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "New entry: the first-ever Marvel × Star Wars crossover, for Star Wars' 50th anniversary — Kevin Smith & David Marquez retell A New Hope on Earth-616, with an Alex Ross variant and a Kaare Andrews virgin 1:100.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621652900111",
      link: "https://www.theforce.net/story/literature/marvel_comics_january_2027_star_wars_solicitations_191934.asp"
    },
    {
      rank: 3,
      title: "Batman",
      issue: "#16 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Out tomorrow and #1 on League of Comic Geeks' most-anticipated list for Dec 2: Matt Fraction & Jorge Jiménez — Bruce Wayne is assassinated at Gotham's gala and Batman must solve his own alter ego's murder.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541278.jpg",
      link: "https://bleedingcool.com/comics/batman-and-ben-10-in-the-top-50-anticipated-comics-this-wednesday/"
    },
    {
      rank: 4,
      title: "Chainkata",
      issue: "#2 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "#2 orders already passed 100,000 and were projected to 150,000 pre-FOC — #1 sold out its 250K+ first print, and its second printing lands the same day as #2.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541360.jpg",
      link: "https://bleedingcool.com/comics/daniel-warren-johnsons-chainkata-tops-half-a-million-with-two-issues/"
    },
    {
      rank: 5,
      title: "Absolute Batman",
      issue: "#26 (DC, 2027)",
      publisher: "DC",
      releaseDate: "2027-01-13",
      dateLabel: "Releases Jan 13, 2027",
      whyHot: "New entry: Snyder & Cliff Chiang's Barbara Gordon issue — Snyder calls it 'almost like a Barbara Gordon: Year One,' with DC promising a jaw-dropping reveal about her future in the final pages.",
      coverUrl: "https://www.montrealcomicbookclub.com/wp-content/uploads/2026/11/1126DC0048-1-600x922.jpg",
      link: "https://www.comicsbeat.com/dc-comics-january-2027-solicitations/"
    },
    {
      rank: 6,
      title: "Absolute Superman",
      issue: "#26 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Out tomorrow: #1 on Comic Crusaders' hottest comics for Dec 1–2 and #2 on League of Comic Geeks' Dec 2 anticipated list — a new arc sends a drained Superman to a dying planet wired to a female Brainiac.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541213.jpg",
      link: "https://comiccrusaders.com/comics/hottest-comics-december-1-2-2026/"
    },
    {
      rank: 7,
      title: "Maximum X-Men",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Out tomorrow: Christopher Yost & Tony S. Daniel — with the Avengers gone after Armageddon, Storm and Wolverine assemble Earth's Mightiest Mutants against the Annihilation Wave.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621728100111",
      link: "https://comiccrusaders.com/comics/hottest-comics-december-1-2-2026/"
    },
    {
      rank: 8,
      title: "Jessica Jones: Alias",
      issue: "#1 (of 5) (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Bendis & Gaydos reunite for Jessica's 25th anniversary with David Mack painted covers — and fresh buzz: Marvel just recategorized #1 to Explicit Content, dropping its digital code.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621746500111",
      link: "https://www.marvel.com/articles/comics/jessica-jones-alias-25th-anniversary-series-brian-michael-bendis-michael-gaydos-december-2026"
    },
    {
      rank: 9,
      title: "Legion of Super-Heroes",
      issue: "#4 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "DC's solicitation says 'INTRODUCING... BAT LAD?!' — Williamson & Sherman debut the mysterious new Legionnaire whose first cover appearance on the SDCC ashcan is already a market mover.",
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/large-5853245.jpg",
      link: "https://leagueofcomicgeeks.com/solicitations/14812/dc-comics-december-2026"
    },
    {
      rank: 10,
      title: "Absolute Black Canary",
      issue: "#1 — One-shot (DC, 2027)",
      publisher: "DC",
      releaseDate: "2027-01-20",
      dateLabel: "Releases Jan 20, 2027",
      whyHot: "New entry: a brand-new Absolute-line #1 spinning out of Absolute Green Arrow — Pichetshote & Belén Ortega debut the new Absolute Wildcat hunting Dinah; Bleeding Cool led its January 2027 solicits coverage with this book.",
      coverUrl: "https://www.montrealcomicbookclub.com/wp-content/uploads/2026/11/1126DC0054.jpg",
      link: "https://bleedingcool.com/comics/official-dc-comics-january-2027-full-solicits-absolute-black-canary/"
    }
  ]
};

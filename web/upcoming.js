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
  updatedAt: "2026-11-30T14:27:12Z",
  sourceNote: "Release dates and details from publisher solicitations and announcements (DC, Marvel, Image, IDW), Previews listings and comic news. Dates can shift — each slide links to its source.",
  items: [
    {
      rank: 1,
      title: "Maximum X-Men",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Out this Wednesday: Christopher Yost & Tony S. Daniel — with the Avengers gone after Armageddon, Storm and Wolverine assemble Earth's Mightiest Mutants; highlighted in Nov 28-29 Dec 2 preview roundups as the week's easiest jumping-on point.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621728100111",
      link: "https://www.marvel.com/comics/issue/138421/maximum_x-men_2026_1"
    },
    {
      rank: 2,
      title: "Batman",
      issue: "#16 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "A top pick in every Dec 2 preview roundup — Matt Fraction & Jorge Jiménez: Bruce Wayne is assassinated at Gotham's gala and Batman must solve his own alter ego's murder.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541278.jpg",
      link: "https://aiptcomics.com/2026/11/25/dc-preview-batman-16-2/"
    },
    {
      rank: 3,
      title: "Absolute Superman",
      issue: "#26 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Jason Aaron & Rafa Sandoval start a new arc as Superman abandons Earth for deep space — a top pick in the Nov 29 Dec 2 previews, riding the Absolute line's sales heat.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541213.jpg",
      link: "https://aiptcomics.com/2026/11/25/dc-preview-absolute-superman-26/"
    },
    {
      rank: 4,
      title: "Creature Corps",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Curt Pires & Jok's 64-page premiere with a trading-card game and polybagged secret-cover Booster Bundle — its NYCC ashcan already sold 7 copies at $25 in CovrPrice's week ending Nov 29.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541397.jpg",
      link: "https://investcomics.com/top-5-new-key-comics-12-2-26/"
    },
    {
      rank: 5,
      title: "Venom: P.O.V.",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Ryan Stegman & Carlos Gómez retell Venom's origin from the symbiote's point of view — a five-issue launch with 1:25 and virgin 1:50 variants, featured in Dec 2 preview roundups.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621764900111",
      link: "https://aiptcomics.com/2026/11/27/marvel-preview-venom-pov-1/"
    },
    {
      rank: 6,
      title: "Infernal Hulk vs. Avengers",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "New entry: the one-shot final battle leading into Hulk War, named in multiple Nov 28-29 Dec 2 preview roundups alongside Maximum X-Men and Venom: P.O.V.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621587400111",
      link: "https://comicquest.org/new-comics-releases-dec-2-2026/"
    },
    {
      rank: 7,
      title: "The Princess Murders",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "Tim Seeley & Tony Fleecs' stylized princess slasher launches Dec 9 at 40 pages — named among the most anticipated comics of December 2026.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/series/1126148/the-princess-murders-1-cvr-a-IMG2609A6_086690a9a8d36227a80525f3e0763069.jpg",
      link: "https://bleedingcool.com/comics/image-comics-full-official-december-2026-solicits/"
    },
    {
      rank: 8,
      title: "Poison Ivy",
      issue: "#50 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026 (slipped from Dec 2)",
      whyHot: "Milestone 50th issue and Bad Seeds payoff, with Jim Lee foil and Artgerm variants — an AV Club December pick; date slipped from Dec 2 per Bleeding Cool's Nov 26 late list.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541964.jpg",
      link: "https://bleedingcool.com/comics/late-absolute-green-lantern-slips-one-month-absolute-catwoman-two/"
    },
    {
      rank: 9,
      title: "Chainkata",
      issue: "#2 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Its Ito Gotham Central virgin exclusive (limited 500) is already CovrPrice's #7 hottest book a month early at a $119 high sale — #1 sold out its 250K+ first print and orders for #2 passed 100K pre-FOC.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541360.jpg",
      link: "https://imagecomics.com/press-releases/chainkata-the-biggest-launch-of-the-year-sold-out-ahead-of-this-weeks-launch-rushed-back-to-print"
    },
    {
      rank: 10,
      title: "Jessica Jones: Alias",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Bendis & Gaydos reunite for Jessica's 25th anniversary — David Mack painted covers, an Ito 1:25 and a Mack virgin 1:50.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621746500111",
      link: "https://www.marvel.com/articles/comics/jessica-jones-alias-25th-anniversary-series-brian-michael-bendis-michael-gaydos-december-2026"
    }
  ]
};

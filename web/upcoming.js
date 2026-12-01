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
  updatedAt: "2026-12-01T05:03:29Z",
  sourceNote: "Release dates and details from publisher solicitations and announcements (DC, Marvel, Image, IDW), Previews listings and comic news. Dates can shift — each slide links to its source.",
  items: [
    {
      rank: 1,
      title: "Absolute Batman: Beyond Ark-M",
      issue: "#1 — One-shot (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-16",
      dateLabel: "Releases Dec 16, 2026",
      whyHot: "Still #1: Snyder & Tieri with Francavilla art — Snyder calls it 'a pretty crucial issue' feeding the main Absolute Batman series, with the Absolute Professor Pyg origin; the Ark-M Special is on a fourth printing.",
      coverUrl: "https://shop.thirdeyecomics.com/cdn/shop/files/dc-comics-comic-books-absolute-batman-beyond-ark-m-1-one-shot-cvr-a-francesco-francavilla-release-date-12-16-2026-76194140129400111-0926dc0047-1267676840.jpg",
      link: "https://www.cbr.com/absolute-batman-future-scott-snyder-confirms/"
    },
    {
      rank: 2,
      title: "Maximum X-Men",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Out tomorrow: Christopher Yost & Tony S. Daniel — with the Avengers gone after Armageddon, Storm and Wolverine assemble Earth's Mightiest Mutants; a lead pick in Comics Heating Up's Dec 2 roundup.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621728100111",
      link: "https://comicsheatingup.net/2026/12/01/comic-picks-of-the-week-for-delivery-12-2-26/"
    },
    {
      rank: 3,
      title: "Chainkata",
      issue: "#2 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Its Ito Gotham Central virgin exclusive (limited 500) already sold 7 copies at a $119 high sale a month early in CovrPrice's week ending Nov 29 — #1 sold out its 250K+ first print and #2 orders passed 100K pre-FOC.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541360.jpg",
      link: "https://imagecomics.com/press-releases/chainkata-the-biggest-launch-of-the-year-sold-out-ahead-of-this-weeks-launch-rushed-back-to-print"
    },
    {
      rank: 4,
      title: "Jessica Jones: Alias",
      issue: "#1 (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-23",
      dateLabel: "Releases Dec 23, 2026",
      whyHot: "Bendis & Gaydos reunite for Jessica's 25th anniversary — David Mack painted covers, an Ito 1:25 and a Mack virgin 1:50; on December's most-anticipated lists.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621746500111",
      link: "https://www.marvel.com/articles/comics/jessica-jones-alias-25th-anniversary-series-brian-michael-bendis-michael-gaydos-december-2026"
    },
    {
      rank: 5,
      title: "Creature Corps",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Comics Heating Up's Pick of the Week for Dec 2: Pires & Jok's 64-page premiere with a polybagged secret-cover Booster Bundle — its NYCC ashcan already sold 7 copies at $25, and the Booster Bundle was recalled.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541397.jpg",
      link: "https://comicsheatingup.net/2026/12/01/comic-picks-of-the-week-for-delivery-12-2-26/"
    },
    {
      rank: 6,
      title: "Batman",
      issue: "#16 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "Out tomorrow from Matt Fraction & Jorge Jiménez: Bruce Wayne is assassinated at Gotham's gala and Batman must solve his own alter ego's murder — a top pick in Dec 2 preview roundups.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541278.jpg",
      link: "https://aiptcomics.com/2026/11/25/dc-preview-batman-16-2/"
    },
    {
      rank: 7,
      title: "Merciless",
      issue: "#1 (of 4) (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "New entry, out tomorrow: Mirka Andolfo's long-awaited sequel to the international hit Mercy, 15 years later in Woodsburgh — with a Homare virgin 1:25 and an Andolfo virgin foil 1:100.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/releases/1127151/merciless-1-of-4_456a500917.jpg",
      link: "https://bleedingcool.com/comics/merciless-1-preview-electric-sumac-is-one-hell-of-a-drug/"
    },
    {
      rank: 8,
      title: "Infernal Hulk vs. Avengers",
      issue: "#1 — One-shot (Marvel, 2026)",
      publisher: "Marvel",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "New entry, out tomorrow: Johnson & Magno end the March to Hulk War — Marvel promises one of the most brutal Avengers defeats ever and reveals the corrupted Infernal Avengers; #12 on League of Comic Geeks' Dec 2 anticipated list.",
      coverUrl: "https://images.penguinrandomhouse.com/cover/d/75960621587400111",
      link: "https://aiptcomics.com/2026/11/18/marvel-infernal-avengers-hulk-war/"
    },
    {
      rank: 9,
      title: "Absolute Superman",
      issue: "#26 (DC, 2026)",
      publisher: "DC",
      releaseDate: "2026-12-02",
      dateLabel: "Releases Dec 2, 2026",
      whyHot: "New entry, out tomorrow: a new story arc begins — Aaron & Sandoval send a drained Superman into the Absolute Cosmos to a dying planet wired to a female Brainiac; Comics Heating Up flags Absolute books for first Absolute appearances.",
      coverUrl: "https://geekfetch.s3.ca-central-1.amazonaws.com/product_images/202609-0000541213.jpg",
      link: "https://bleedingcool.com/comics/absolute-superman-26-preview-earth-left-on-read/"
    },
    {
      rank: 10,
      title: "The Princess Murders",
      issue: "#1 (Image, 2026)",
      publisher: "Image",
      releaseDate: "2026-12-09",
      dateLabel: "Releases Dec 9, 2026",
      whyHot: "Tim Seeley & Tony Fleecs' stylized princess slasher launches Dec 9 at 40 pages — named among the most anticipated comics of December 2026.",
      coverUrl: "https://cdn.imagecomics.com/assets/i/series/1126148/the-princess-murders-1-cvr-a-IMG2609A6_086690a9a8d36227a80525f3e0763069.jpg",
      link: "https://imagecomics.com/solicitations/solicitations-for-dec-2026"
    }
  ]
};

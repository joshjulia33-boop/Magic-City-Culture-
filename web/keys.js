/* Magic City Culture — THE KEY VAULT data (static file, no database
   step). The hobby's landmark issues: first appearances, origins,
   iconic covers and major events, compiled from public comics facts
   (publisher records and comics-history sources — first appearances
   and issue contents are facts, and every description and key note
   below is written in this site's own words). No prices anywhere:
   the vault is a knowledge feature, not a price guide. Covers were
   added on Dec 15, 2026: every entry's coverUrl was verified
   against its source page before it was set — a cover is only ever
   set from a verified exact-issue source, and any entry whose
   cover cannot be verified that way keeps coverUrl null and wears
   the site's styled placeholder tile, exactly like a member book
   with no photo yet. Never put a wrong cover here.

   Field shape: id (stable slug), title, issue, year, publisher,
   type (first | origin | cover | solo | event), characters (who the
   issue is known for), desc (one line, our words), keyNotes (1–3
   short factual notes about what's IN the issue, our words),
   coverUrl (verified exact-issue source, else null). Era is
   derived from the year in
   app.js: Golden ≤1955, Silver 1956–1969, Bronze 1970–1984,
   Modern 1985+.

   MANGA KEYS (Phase 1 of the fandom expansion, 2026-12-15) carry
   category: "manga" (comic keys simply have no category field, and
   app.js treats that as "comic"). Same honesty rule: real landmark
   volumes only, every word our own, no prices; manga covers were
   added 2026-12-15 under the same verified-source rule. For a
   manga key, issue is the volume ("Vol. 1") and year is the year
   the volume/series first appeared in Japan. A member's manga
   matches a key on title + volume number, exactly the way a comic
   matches on title + issue.

   KEY CARDS, GRAIL FIGURES and KEY GAMES (the full wing
   restructure, 2026-12-15) carry category "cards", "figures" or
   "games", the wing's set / line / platform in the line field,
   and a typeLabel that names the landmark in the wing's own
   terms (the stock type labels are comics words). Same honesty
   rule throughout: real landmarks only, every word our own, no
   prices; wing covers were added 2026-12-15 under the same
   verified-source rule. Matching is wing-locked in app.js: a
   card key matches a member's card on title + set + number, a
   game key on title + platform, a figure key on title + line. */
window.MCC_KEYS = {
  updatedAt: "2026-12-12T18:30:00Z",
  items: [
    /* ---------------- Golden Age ---------------- */
    {
      id: "action-comics-1", title: "Action Comics", issue: "#1", year: 1938,
      publisher: "DC Comics", type: "first", characters: "Superman",
      desc: "Superman makes his debut lifting a car overhead — the single issue that launched the superhero era.",
      keyNotes: [
        "First appearance of Superman",
        "First appearance of Lois Lane",
        "Superman's origin on a dying Krypton is told for the first time",
      ],
      coverUrl: "https://thumb.wikimedia.org/wikipedia/en/thumb/5/5a/Action_Comics_1.jpg/250px-Action_Comics_1.jpg",
    },
    {
      id: "detective-comics-27", title: "Detective Comics", issue: "#27", year: 1939,
      publisher: "DC Comics", type: "first", characters: "Batman",
      desc: "A caped figure swings over Gotham for the first time as Batman begins his endless night watch.",
      keyNotes: [
        "First appearance of Batman",
        "First appearance of Commissioner Gordon",
        "Batman's first case: a murder tied to a chemical plant",
      ],
      coverUrl: "https://thumb.wikimedia.org/wikipedia/en/thumb/b/bc/Detective_Comics_27_%28May_1939%29.png/250px-Detective_Comics_27_%28May_1939%29.png",
    },
    {
      id: "marvel-comics-1", title: "Marvel Comics", issue: "#1", year: 1939,
      publisher: "Timely Comics", type: "first", characters: "Human Torch · Namor the Sub-Mariner",
      desc: "Two opposite forces — the android Human Torch of fire and Namor of the seas — share one debut issue.",
      keyNotes: [
        "First appearance of the Human Torch, an android who bursts into flame",
        "First appearance of Namor the Sub-Mariner",
        "The jungle hero Ka-Zar debuts in a backup story",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/9/9f/MarvelComics1.jpg",
    },
    {
      id: "whiz-comics-2", title: "Whiz Comics", issue: "#2", year: 1940,
      publisher: "Fawcett Comics", type: "first", characters: "Captain Marvel (Shazam)",
      desc: "Young Billy Batson speaks one magic word and becomes the world's mightiest mortal.",
      keyNotes: [
        "First appearance of Captain Marvel (Billy Batson)",
        "Billy's first meeting with the wizard Shazam is told",
        "First appearance of the villain Sivana",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/WhizComicsNo02.jpg/250px-WhizComicsNo02.jpg",
    },
    {
      id: "flash-comics-1", title: "Flash Comics", issue: "#1", year: 1940,
      publisher: "DC Comics", type: "first", characters: "The Flash (Jay Garrick) · Hawkman",
      desc: "College student Jay Garrick breathes in hard-water vapors and wakes up the fastest man alive.",
      keyNotes: [
        "First appearance of the Flash (Jay Garrick)",
        "First appearance of Hawkman (Carter Hall)",
        "The origin of Jay Garrick's speed is told",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/4/49/Flash_Comics_%28Jan._1940%29-1.jpg/250px-Flash_Comics_%28Jan._1940%29-1.jpg",
    },
    {
      id: "batman-1", title: "Batman", issue: "#1", year: 1940,
      publisher: "DC Comics", type: "first", characters: "The Joker · Catwoman",
      desc: "Batman's first solo title also unleashes the Joker and Catwoman on Gotham in the same issue.",
      keyNotes: [
        "First appearance of the Joker",
        "First appearance of Catwoman, billed only as 'The Cat'",
        "First issue of Batman's own solo title",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/4/4d/BatmanComicIssue1%2C1940.png",
    },
    {
      id: "captain-america-comics-1", title: "Captain America Comics", issue: "#1", year: 1941,
      publisher: "Timely Comics", type: "first", characters: "Captain America",
      desc: "Steve Rogers takes the Super-Soldier serum — and punches Hitler square on the jaw on the cover.",
      keyNotes: [
        "First appearance of Captain America (Steve Rogers)",
        "First appearance of Bucky Barnes",
        "First appearance of the Red Skull",
      ],
      coverUrl: "https://thumb.wikimedia.org/wikipedia/en/thumb/9/9c/Captain_America_Comics-1_%28March_1941_Timely_Comics%29.jpg/250px-Captain_America_Comics-1_%28March_1941_Timely_Comics%29.jpg",
    },
    {
      id: "all-star-comics-8", title: "All Star Comics", issue: "#8", year: 1941,
      publisher: "DC Comics", type: "first", characters: "Wonder Woman",
      desc: "Princess Diana of Themyscira leaves Paradise Island and steps into Man's World.",
      keyNotes: [
        "First appearance of Wonder Woman",
        "First appearance of Steve Trevor",
        "Diana wins the Amazon tournament to escort Trevor home",
      ],
      coverUrl: "https://images.ctfassets.net/t8bripszr2o9/newsimg-cf413df0dd631ab4135e47fbc1c04e27/2c6052de052c6e2f6a86cc2615829ad9/All_Star_Comics_8_9.4_1341502001_OBV20240115094644569.png",
    },

    /* ---------------- Silver Age ---------------- */
    {
      id: "showcase-4", title: "Showcase", issue: "#4", year: 1956,
      publisher: "DC Comics", type: "first", characters: "The Flash (Barry Allen)",
      desc: "Police scientist Barry Allen is struck by lightning and chemicals — and the Silver Age begins at super-speed.",
      keyNotes: [
        "First appearance of the Flash (Barry Allen)",
        "First appearance of Iris West",
        "The issue credited with launching the Silver Age of comics",
      ],
      coverUrl: "https://kapowhq.com/media/covers/66/12554-lg.webp",
    },
    {
      id: "brave-and-the-bold-28", title: "The Brave and the Bold", issue: "#28", year: 1960,
      publisher: "DC Comics", type: "first", characters: "Justice League of America",
      desc: "Seven heroes team up against Starro the Conqueror in the first Justice League adventure.",
      keyNotes: [
        "First appearance of the Justice League of America",
        "First appearance of Starro the Conqueror",
        "First appearance of Snapper Carr, the team's mascot",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/677507.jpg",
    },
    {
      id: "fantastic-four-1", title: "Fantastic Four", issue: "#1", year: 1961,
      publisher: "Marvel", type: "first", characters: "The Fantastic Four",
      desc: "A stolen rocket, cosmic rays, and four changed lives: Marvel's first family is born.",
      keyNotes: [
        "First appearance of the Fantastic Four",
        "The team's cosmic-ray origin is told",
        "First appearance of the Mole Man",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/670553.jpg",
    },
    {
      id: "journey-into-mystery-83", title: "Journey into Mystery", issue: "#83", year: 1962,
      publisher: "Marvel", type: "first", characters: "Thor",
      desc: "Dr. Donald Blake taps a walking stick in a Norwegian cave and becomes the God of Thunder.",
      keyNotes: [
        "First appearance of Thor",
        "Blake finds the hammer Mjolnir disguised as a walking stick",
        "Thor battles the stone men of Saturn, the Kronans",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/674753.jpg",
    },
    {
      id: "incredible-hulk-1", title: "Incredible Hulk", issue: "#1", year: 1962,
      publisher: "Marvel", type: "first", characters: "The Hulk",
      desc: "A gamma bomb test goes wrong and mild Bruce Banner gains a monstrous second self.",
      keyNotes: [
        "First appearance of the Hulk (Bruce Banner)",
        "First appearance of Rick Jones and Betty Ross",
        "The Hulk's gamma-bomb origin is told — and he is grey, not green",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/671019.jpg",
    },
    {
      id: "amazing-fantasy-15", title: "Amazing Fantasy", issue: "#15", year: 1962,
      publisher: "Marvel", type: "first", characters: "Spider-Man",
      desc: "A radioactive spider bites shy Peter Parker, and comics gain their most human hero.",
      keyNotes: [
        "First appearance of Spider-Man (Peter Parker)",
        "First appearance of Aunt May and Uncle Ben",
        "Peter lets a thief escape — and learns the hard way that great power means great responsibility",
      ],
      coverUrl: "https://kapowhq.com/media/covers/3f/16417-lg.webp",
    },
    {
      id: "tales-of-suspense-39", title: "Tales of Suspense", issue: "#39", year: 1963,
      publisher: "Marvel", type: "first", characters: "Iron Man",
      desc: "Wounded inventor Tony Stark builds a powered suit of armor to escape captivity — and a hero is forged.",
      keyNotes: [
        "First appearance of Iron Man (Tony Stark)",
        "Iron Man's origin: the first grey armor is built in a prison workshop",
        "First appearance of Wong-Chu, the warlord holding Stark captive",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/675773.jpg",
    },
    {
      id: "strange-tales-110", title: "Strange Tales", issue: "#110", year: 1963,
      publisher: "Marvel", type: "first", characters: "Doctor Strange",
      desc: "Arrogant surgeon Stephen Strange loses the use of his hands and finds the mystic arts instead.",
      keyNotes: [
        "First appearance of Doctor Strange",
        "First appearance of Nightmare, lord of the Dream Dimension",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/674283.jpg",
    },
    {
      id: "x-men-1-1963", title: "X-Men", issue: "#1", year: 1963,
      publisher: "Marvel", type: "first", characters: "The X-Men · Magneto",
      desc: "Professor X's first class of mutant teenagers faces Magneto in their debut outing.",
      keyNotes: [
        "First appearance of the X-Men: Cyclops, Marvel Girl, Beast, Angel and Iceman",
        "First appearance of Professor X",
        "First appearance of Magneto",
      ],
      coverUrl: "https://kapowhq.com/media/covers/bf/17190-lg.webp",
    },
    {
      id: "avengers-1", title: "Avengers", issue: "#1", year: 1963,
      publisher: "Marvel", type: "first", characters: "The Avengers",
      desc: "Loki's scheming accidentally assembles Earth's mightiest heroes for the very first time.",
      keyNotes: [
        "First appearance of the Avengers as a team",
        "Iron Man, Thor, Hulk, Ant-Man and the Wasp answer Rick Jones's call",
        "Loki's plot to trap Thor brings the heroes together",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/668575.jpg",
    },
    {
      id: "daredevil-1", title: "Daredevil", issue: "#1", year: 1964,
      publisher: "Marvel", type: "first", characters: "Daredevil",
      desc: "Blinded lawyer Matt Murdock's remaining senses sharpen into a hero's radar.",
      keyNotes: [
        "First appearance of Daredevil (Matt Murdock)",
        "Matt's origin: the accident that blinds him and heightens his senses",
        "First appearance of Foggy Nelson and Karen Page",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/671239.jpg",
    },
    {
      id: "amazing-spider-man-14", title: "Amazing Spider-Man", issue: "#14", year: 1964,
      publisher: "Marvel", type: "first", characters: "Green Goblin",
      desc: "A gliding, grinning figure becomes Spider-Man's most personal enemy.",
      keyNotes: [
        "First appearance of the Green Goblin",
        "The Goblin hires the Enforcers to help stage his trap for Spider-Man",
        "The Goblin's true identity is kept hidden — a mystery that ran for years",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/674109.jpg",
    },
    {
      id: "fantastic-four-48", title: "Fantastic Four", issue: "#48", year: 1966,
      publisher: "Marvel", type: "first", characters: "Silver Surfer · Galactus",
      desc: "A silver herald streaks across the sky to announce the coming of Galactus, devourer of worlds.",
      keyNotes: [
        "First appearance of the Silver Surfer",
        "First appearance of Galactus, in a final-page cameo",
        "Opens the three-part 'Coming of Galactus' saga",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/670275.jpg",
    },
    {
      id: "fantastic-four-52", title: "Fantastic Four", issue: "#52", year: 1966,
      publisher: "Marvel", type: "first", characters: "Black Panther",
      desc: "The Fantastic Four travel to Wakanda and meet its king, the Black Panther.",
      keyNotes: [
        "First appearance of the Black Panther (T'Challa)",
        "First appearance of Wakanda",
        "The Panther lures the Four to Wakanda to test himself against them",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/670277.jpg",
    },
    {
      id: "amazing-spider-man-50", title: "Amazing Spider-Man", issue: "#50", year: 1967,
      publisher: "Marvel", type: "cover", characters: "Kingpin",
      desc: "The 'Spider-Man No More!' cover — Peter walks away from the webs while a crime boss debuts inside.",
      keyNotes: [
        "First appearance of the Kingpin (Wilson Fisk)",
        "Peter Parker quits as Spider-Man in the famous 'Spider-Man No More!' story",
        "The cover image is one of the most imitated in comics history",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/730611.jpg",
    },

    /* ---------------- Bronze Age ---------------- */
    {
      id: "green-lantern-76", title: "Green Lantern", issue: "#76", year: 1970,
      publisher: "DC Comics", type: "event", characters: "Green Lantern · Green Arrow",
      desc: "O'Neil and Adams drag the cosmic cop down to street level, opening comics' socially conscious Bronze Age.",
      keyNotes: [
        "Start of the celebrated O'Neil and Adams run",
        "Green Arrow becomes the book's co-star",
        "The series turns to real-world problems: slums, racism and corruption",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/680191.jpg",
    },
    {
      id: "green-lantern-87", title: "Green Lantern", issue: "#87", year: 1971,
      publisher: "DC Comics", type: "first", characters: "John Stewart",
      desc: "Architect John Stewart is chosen as Hal Jordan's backup — a Lantern who will define the Corps for generations.",
      keyNotes: [
        "First appearance of John Stewart",
        "The Guardians name Stewart as Hal Jordan's official backup Lantern",
        "Guy Gardner is badly injured in the same issue",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-8075305.jpg",
    },
    {
      id: "house-of-secrets-92", title: "House of Secrets", issue: "#92", year: 1971,
      publisher: "DC Comics", type: "first", characters: "Swamp Thing",
      desc: "Alec Holland dies in fire and swamp water, and something wearing his memories rises from the muck.",
      keyNotes: [
        "First appearance of Swamp Thing (Alec Holland)",
        "A one-off horror story by Len Wein and Bernie Wrightson",
        "The character proved so popular he won his own series a year later",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-5807235.jpg",
    },
    {
      id: "marvel-spotlight-5", title: "Marvel Spotlight", issue: "#5", year: 1972,
      publisher: "Marvel", type: "first", characters: "Ghost Rider",
      desc: "Stunt rider Johnny Blaze makes a desperate bargain and rides out with a flaming skull.",
      keyNotes: [
        "First appearance of Ghost Rider (Johnny Blaze)",
        "Johnny's bargain to save his adoptive father is told",
        "First appearance of Roxanne Simpson",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-7600619.jpg",
    },
    {
      id: "amazing-spider-man-121", title: "Amazing Spider-Man", issue: "#121", year: 1973,
      publisher: "Marvel", type: "event", characters: "Gwen Stacy · Green Goblin",
      desc: "The night Gwen Stacy died — the story that ended the Silver Age's innocence for good.",
      keyNotes: [
        "Death of Gwen Stacy during Spider-Man's battle with the Green Goblin",
        "The Goblin hurls her from the top of a bridge",
        "The following issue ends with the Goblin's own death",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-8906902.jpg",
    },
    {
      id: "incredible-hulk-181", title: "Incredible Hulk", issue: "#181", year: 1974,
      publisher: "Marvel", type: "first", characters: "Wolverine",
      desc: "After a shadowy cameo the issue before, Wolverine slashes in fully — claws out, attitude first.",
      keyNotes: [
        "First full appearance of Wolverine",
        "Wolverine crashes the Hulk's fight with the Wendigo and joins the brawl",
        "His claws, costume and temper appear in full for the first time",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-4791956.jpg",
    },
    {
      id: "giant-size-x-men-1", title: "Giant-Size X-Men", issue: "#1", year: 1975,
      publisher: "Marvel", type: "first", characters: "Storm · Colossus · Nightcrawler · Thunderbird",
      desc: "A new international team — Storm, Colossus, Nightcrawler and more — rescues the original X-Men from Krakoa.",
      keyNotes: [
        "First appearance of Storm, Colossus, Nightcrawler and Thunderbird",
        "Wolverine joins the X-Men",
        "The new team rescues the originals from Krakoa, the living island",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-1745271.jpg",
    },
    {
      id: "iron-fist-14", title: "Iron Fist", issue: "#14", year: 1977,
      publisher: "Marvel", type: "first", characters: "Sabretooth",
      desc: "A feral mercenary with claws and a grin ambushes Iron Fist in the snow — Sabretooth's first hunt.",
      keyNotes: [
        "First appearance of Sabretooth",
        "Sabretooth attacks Iron Fist and Misty Knight in the Canadian wilderness",
        "He later became Wolverine's defining enemy",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-8026319.jpg",
    },
    {
      id: "daredevil-181", title: "Daredevil", issue: "#181", year: 1982,
      publisher: "Marvel", type: "event", characters: "Elektra · Bullseye",
      desc: "Bullseye murders Elektra with her own sai in one of the most shocking issues Marvel ever printed.",
      keyNotes: [
        "Death of Elektra, murdered by Bullseye",
        "Bullseye turns Elektra's own sai against her",
        "Elektra drags herself to Matt Murdock's doorstep in the final pages",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-4871231.jpg",
    },
    {
      id: "tmnt-1", title: "Teenage Mutant Ninja Turtles", issue: "#1", year: 1984,
      publisher: "Mirage Studios", type: "first", characters: "The Teenage Mutant Ninja Turtles",
      desc: "A black-and-white indie printed on a tax refund introduces four turtles and changes comics forever.",
      keyNotes: [
        "First appearance of the Teenage Mutant Ninja Turtles",
        "First appearance of Splinter and the Shredder",
        "Self-published in black and white with a first printing of only about 3,000 copies",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-2032546.jpg",
    },
    {
      id: "secret-wars-8", title: "Marvel Super-Heroes Secret Wars", issue: "#8", year: 1984,
      publisher: "Marvel", type: "first", characters: "The Black Suit (Symbiote)",
      desc: "Spider-Man's sleek new black costume turns out to be alive — the first appearance of the future Venom.",
      keyNotes: [
        "First appearance of Spider-Man's black suit as a living symbiote",
        "The suit is revealed to be an alien organism, not cloth",
        "Told in flashback during the first Secret Wars event",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-7603337.jpg",
    },

    /* ---------------- Modern Age ---------------- */
    {
      id: "man-of-steel-1", title: "Man of Steel", issue: "#1", year: 1986,
      publisher: "DC Comics", type: "origin", characters: "Superman",
      desc: "John Byrne retells Superman's origin from Krypton's death to Metropolis for the post-Crisis age.",
      keyNotes: [
        "John Byrne's retelling of Superman's origin",
        "First look at the redesigned, cold and sterile Krypton",
        "Baby Kal-El's rocket launches as Krypton explodes",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/1124689.jpg",
    },
    {
      id: "batman-404", title: "Batman", issue: "#404", year: 1987,
      publisher: "DC Comics", type: "origin", characters: "Batman",
      desc: "Batman: Year One begins — Bruce Wayne returns to Gotham and a lieutenant named Gordon arrives.",
      keyNotes: [
        "Batman: Year One begins — part one of Frank Miller's origin retelling",
        "Bruce Wayne returns to Gotham after years training abroad",
        "Lieutenant James Gordon arrives in a corrupt Gotham police force",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/7778416.jpg",
    },
    {
      id: "amazing-spider-man-300", title: "Amazing Spider-Man", issue: "#300", year: 1988,
      publisher: "Marvel", type: "first", characters: "Venom",
      desc: "The black suit returns with a grudge: Eddie Brock bonds with the symbiote and Venom is born.",
      keyNotes: [
        "First full appearance of Venom",
        "Eddie Brock is revealed as the symbiote's host after shadowy cameos",
        "First appearance of Anne Weying, Brock's ex-wife",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/862911.jpg",
    },
    {
      id: "wolverine-1-1988", title: "Wolverine", issue: "#1", year: 1988,
      publisher: "Marvel", type: "solo", characters: "Wolverine",
      desc: "Logan goes undercover in Madripoor as 'Patch' in his first ongoing solo series.",
      keyNotes: [
        "First issue of Wolverine's first ongoing solo title",
        "Logan operates in Madripoor under the alias Patch",
        "Opens the long-running Madripoor chapter of Wolverine's story",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/735571.jpg",
    },
    {
      id: "uncanny-x-men-266", title: "Uncanny X-Men", issue: "#266", year: 1990,
      publisher: "Marvel", type: "first", characters: "Gambit",
      desc: "A de-aged Storm, turned thief in Cairo, falls in with a charming Cajun — Gambit's first appearance.",
      keyNotes: [
        "First appearance of Gambit (Remy LeBeau)",
        "Storm, magically reduced to a child, is working as a Cairo pickpocket",
        "Gambit helps Storm escape her pursuers — and a partnership begins",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/795299.jpg",
    },
    {
      id: "new-mutants-98", title: "New Mutants", issue: "#98", year: 1991,
      publisher: "Marvel", type: "first", characters: "Deadpool",
      desc: "A masked mercenary teleports in hunting Cable — Deadpool arrives mouth-first, naturally.",
      keyNotes: [
        "First appearance of Deadpool (Wade Wilson)",
        "First appearance of Gideon",
        "Copycat makes her debut disguised as Domino",
      ],
      coverUrl: "https://static.wikia.nocookie.net/marveldatabase/images/8/87/New_Mutants_Vol_1_98.jpg",
    },
    {
      id: "x-men-1-1991", title: "X-Men", issue: "#1", year: 1991,
      publisher: "Marvel", type: "cover", characters: "The X-Men",
      desc: "Jim Lee's gatefold cover launches the best-selling single comic issue of all time.",
      keyNotes: [
        "First appearance of the Acolytes, Magneto's followers",
        "The X-Men split into Blue and Gold strike teams",
        "Its interconnecting gatefold cover set the all-time single-issue sales record",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/731709.jpg",
    },
    {
      id: "spawn-1", title: "Spawn", issue: "#1", year: 1992,
      publisher: "Image Comics", type: "first", characters: "Spawn",
      desc: "Murdered agent Al Simmons claws back from Hell as Spawn in the issue that ignited Image Comics.",
      keyNotes: [
        "First appearance of Spawn (Al Simmons)",
        "First appearance of detectives Sam Burke and Twitch Williams",
        "Spawn's hell-born powers come with a ticking countdown",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/871499.jpg",
    },
    {
      id: "superman-75", title: "Superman", issue: "#75", year: 1992,
      publisher: "DC Comics", type: "event", characters: "Superman · Doomsday",
      desc: "The Death of Superman: the Man of Steel falls against Doomsday in a brawl that shook the world.",
      keyNotes: [
        "Superman dies fighting Doomsday",
        "The battle rages across the country and levels downtown Metropolis",
        "The bagged edition packed in a poster and a black mourning armband",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/715739.jpg",
    },
    {
      id: "batman-adventures-12", title: "Batman Adventures", issue: "#12", year: 1993,
      publisher: "DC Comics", type: "first", characters: "Harley Quinn",
      desc: "Harley Quinn jumps from the animated series into comics, mallet swinging.",
      keyNotes: [
        "First appearance of Harley Quinn in comics",
        "Harley had debuted on Batman: The Animated Series a year earlier",
        "Harley breaks the Joker out of Arkham as a birthday surprise",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/635227.jpg",
    },
    {
      id: "ultimate-spider-man-1", title: "Ultimate Spider-Man", issue: "#1", year: 2000,
      publisher: "Marvel", type: "origin", characters: "Spider-Man",
      desc: "Bendis and Bagley retell Peter Parker's origin for a new century — the Ultimate era begins.",
      keyNotes: [
        "The issue that launched Marvel's Ultimate line",
        "A modern retelling of Peter Parker's origin begins",
        "First appearance of the Ultimate universe's Norman Osborn",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/9/96/Ultimate_Spider-Man_%28October_2000%29_-1.jpg",
    },
    {
      id: "walking-dead-1", title: "The Walking Dead", issue: "#1", year: 2003,
      publisher: "Image Comics", type: "first", characters: "Rick Grimes",
      desc: "Officer Rick Grimes wakes in an empty hospital to a world already lost.",
      keyNotes: [
        "First appearance of Rick Grimes",
        "Rick wakes from a coma into the zombie apocalypse",
        "First appearance of Morgan Jones and his son Duane",
      ],
      coverUrl: "https://media.mycomicshop.com/n_iv/120/911643.jpg",
    },
    {
      id: "young-avengers-1", title: "Young Avengers", issue: "#1", year: 2005,
      publisher: "Marvel", type: "first", characters: "Young Avengers · Kate Bishop",
      desc: "Four teenagers with ties to the Avengers assemble in secret — including Kate Bishop's debut.",
      keyNotes: [
        "First appearance of the Young Avengers as a team",
        "First appearance of Kate Bishop, the future Hawkeye",
        "Iron Lad recruits the team behind the Avengers' backs",
      ],
      coverUrl: "https://www.captcancomics.ca/cdn/shop/files/img001_689ceae0-38cf-4aea-9a5d-c936e083cbf2.jpg?v=1769549329&width=900",
    },
    {
      id: "ultimate-fallout-4", title: "Ultimate Fallout", issue: "#4", year: 2011,
      publisher: "Marvel", type: "first", characters: "Miles Morales",
      desc: "In a broken Ultimate universe, 13-year-old Miles Morales first pulls on the mask.",
      keyNotes: [
        "First appearance of Miles Morales",
        "Miles is revealed as the new Spider-Man of the Ultimate universe",
        "The story opens in the aftermath of that world's Peter Parker dying",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-2762493.jpg",
    },
    {
      id: "ms-marvel-1", title: "Ms. Marvel", issue: "#1", year: 2014,
      publisher: "Marvel", type: "solo", characters: "Kamala Khan",
      desc: "Kamala Khan of Jersey City headlines her own series — a fangirl turned hero for a new generation.",
      keyNotes: [
        "First issue of Kamala Khan's first solo title",
        "Kamala takes up the Ms. Marvel name after Carol Danvers becomes Captain Marvel",
        "Kamala sneaks out to a party the night the Terrigen mist rolls over Jersey City",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-6733672.jpg",
    },
    {
      id: "edge-of-spider-verse-2", title: "Edge of Spider-Verse", issue: "#2", year: 2014,
      publisher: "Marvel", type: "first", characters: "Spider-Gwen",
      desc: "On Earth-65 the spider bit Gwen Stacy instead — her first appearance, hood up, drums optional.",
      keyNotes: [
        "First appearance of Spider-Gwen (the Gwen Stacy of Earth-65)",
        "In her world Peter Parker became the Lizard — and died",
        "Her hooded costume design became an instant fan favourite",
      ],
      coverUrl: "https://s3.amazonaws.com/comicgeeks/comics/covers/medium-4606040.jpg",
    },

    /* ---------------- Manga Keys ----------------
       The Manga Wing's landmark volumes (category: "manga").
       Facts only, our own words, no prices — the vault's rule. */
    {
      id: "astro-boy-vol-1", title: "Astro Boy", issue: "Vol. 1", year: 1952,
      publisher: "Kobunsha", type: "first", characters: "Astro Boy · Osamu Tezuka",
      desc: "Osamu Tezuka's robot boy switches on — the stories that set the template for post-war manga.",
      keyNotes: [
        "First appearance of Astro Boy, the robot boy built with a human heart",
        "Tezuka's cinematic panel layouts reshaped how manga stories are told",
        "Astro Boy went on to star in Japan's first major TV anime series",
      ],
      coverUrl: "https://cdn.shopify.com/s/files/1/0758/8829/6229/files/j1248834691_f00.jpg?v=1796118553", category: "manga",
    },
    {
      id: "lone-wolf-and-cub-vol-1", title: "Lone Wolf and Cub", issue: "Vol. 1", year: 1970,
      publisher: "Futabasha", type: "first", characters: "Ogami Ittō · Daigorō",
      desc: "A disgraced executioner walks the assassin's road, his infant son riding in a wooden cart.",
      keyNotes: [
        "First appearance of Ogami Ittō and his son Daigorō",
        "Kazuo Koike and Goseki Kojima's gekiga landmark — manga made for grown-ups",
        "Its storytelling famously influenced Western creators, Frank Miller among them",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/e/ec/Lone_Wolf_manga.jpg/250px-Lone_Wolf_manga.jpg", category: "manga",
    },
    {
      id: "nausicaa-vol-1", title: "Nausicaä of the Valley of the Wind", issue: "Vol. 1", year: 1982,
      publisher: "Tokuma Shoten", type: "first", characters: "Nausicaä · Hayao Miyazaki",
      desc: "A princess of a small valley kingdom glides over a poisoned world in Hayao Miyazaki's own manga epic.",
      keyNotes: [
        "Written and drawn by Hayao Miyazaki himself",
        "Nausicaä's story ran in Animage magazine for more than a decade",
        "The celebrated 1984 film adapts only the manga's opening chapters",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/c/c3/NausicaaCoverTankobon1.png", category: "manga",
    },
    {
      id: "akira-vol-1", title: "Akira", issue: "Vol. 1", year: 1984,
      publisher: "Kodansha", type: "first", characters: "Kaneda · Tetsuo · Katsuhiro Otomo",
      desc: "Neo-Tokyo's biker gangs stumble onto a military secret named Akira — cyberpunk's defining epic begins.",
      keyNotes: [
        "First collected volume of Katsuhiro Otomo's landmark series",
        "Kaneda and Tetsuo's friendship begins its long fall toward Akira",
        "The manga — and the film Otomo drew from it — carried manga to the West",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/7/70/Akira_Volume_1_Cover_Japanese_Version_%28Manga%29.jpg/250px-Akira_Volume_1_Cover_Japanese_Version_%28Manga%29.jpg", category: "manga",
    },
    {
      id: "dragon-ball-vol-1", title: "Dragon Ball", issue: "Vol. 1", year: 1985,
      publisher: "Shueisha", type: "first", characters: "Goku · Bulma · Akira Toriyama",
      desc: "A monkey-tailed boy and a capsule-toting girl set off after seven wish-granting balls.",
      keyNotes: [
        "First appearance of Goku and Bulma",
        "The quest for the Dragon Balls begins — gather all seven and a wish is granted",
        "Akira Toriyama's series became one of the best-selling manga of all time",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/c/c9/DB_Tank%C5%8Dbon.png", category: "manga",
    },
    {
      id: "berserk-vol-1", title: "Berserk", issue: "Vol. 1", year: 1990,
      publisher: "Hakusensha", type: "first", characters: "Guts · Kentaro Miura",
      desc: "A lone swordsman with an iron hand and an impossible blade hunts demons through a broken world.",
      keyNotes: [
        "First collected volume of Kentaro Miura's dark-fantasy landmark",
        "Guts, the Black Swordsman, is introduced in his demon-hunting years",
        "Miura's densely detailed art set a benchmark manga artists still chase",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/4/4a/Berserk_vol01.png/250px-Berserk_vol01.png", category: "manga",
    },
    {
      id: "sailor-moon-vol-1", title: "Sailor Moon", issue: "Vol. 1", year: 1992,
      publisher: "Kodansha", type: "first", characters: "Sailor Moon · Naoko Takeuchi",
      desc: "Clumsy crybaby Usagi Tsukino meets a talking cat and becomes the guardian of love and justice.",
      keyNotes: [
        "First appearance of Sailor Moon and Tuxedo Mask",
        "Naoko Takeuchi's series defined the modern magical-girl team",
        "A cornerstone of the 1990s manga boom in the West",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/e/e5/SMVolume1.jpg", category: "manga",
    },
    {
      id: "one-piece-vol-1", title: "One Piece", issue: "Vol. 1", year: 1997,
      publisher: "Shueisha", type: "first", characters: "Monkey D. Luffy · Eiichiro Oda",
      desc: "A rubber boy in a straw hat sets sail to find the One Piece and become King of the Pirates.",
      keyNotes: [
        "First appearance of Monkey D. Luffy",
        "The volume opens with 'Romance Dawn', the story the series grew from",
        "One Piece went on to become the best-selling manga series in history",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/a/a3/One_Piece%2C_Volume_1.jpg/250px-One_Piece%2C_Volume_1.jpg", category: "manga",
    },
    {
      id: "naruto-vol-1", title: "Naruto", issue: "Vol. 1", year: 2000,
      publisher: "Shueisha", type: "first", characters: "Naruto Uzumaki · Masashi Kishimoto",
      desc: "The village outcast with a fox demon sealed inside him vows to become Hokage.",
      keyNotes: [
        "First appearance of Naruto Uzumaki, Sasuke Uchiha and Sakura Haruno",
        "Naruto's graduation exam opens Masashi Kishimoto's ninja epic",
        "One of the 'Big Three' series that carried shōnen manga worldwide in the 2000s",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/9/94/NarutoCoverTankobon1.jpg/250px-NarutoCoverTankobon1.jpg", category: "manga",
    },
    {
      id: "bleach-vol-1", title: "Bleach", issue: "Vol. 1", year: 2002,
      publisher: "Shueisha", type: "first", characters: "Ichigo Kurosaki · Tite Kubo",
      desc: "A teenager who can see ghosts takes a wounded Soul Reaper's powers — and her job along with them.",
      keyNotes: [
        "First appearance of Ichigo Kurosaki and Rukia Kuchiki",
        "Ichigo becomes a substitute Soul Reaper",
        "Tite Kubo's series stood with Naruto and One Piece in Jump's 'Big Three'",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/3/3f/Bleach_%28manga%29_1.png", category: "manga",
    },
    {
      id: "fullmetal-alchemist-vol-1", title: "Fullmetal Alchemist", issue: "Vol. 1", year: 2002,
      publisher: "Square Enix", type: "first", characters: "Edward & Alphonse Elric · Hiromu Arakawa",
      desc: "Two brothers who paid for forbidden alchemy with their bodies hunt the Philosopher's Stone.",
      keyNotes: [
        "First appearance of Edward and Alphonse Elric",
        "The brothers' search for the Philosopher's Stone opens in the desert city of Liore",
        "Hiromu Arakawa's series is a perennial pick for the greatest manga ever made",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/9/9d/Fullmetal123.jpg/250px-Fullmetal123.jpg", category: "manga",
    },
    {
      id: "death-note-vol-1", title: "Death Note", issue: "Vol. 1", year: 2004,
      publisher: "Shueisha", type: "first", characters: "Light Yagami · L · Tsugumi Ohba & Takeshi Obata",
      desc: "A top student picks up a notebook that kills anyone whose name is written in it.",
      keyNotes: [
        "First appearance of Light Yagami, the shinigami Ryuk and the detective L",
        "Light's first killings draw the world's greatest detective into the game",
        "A cat-and-mouse thriller told almost entirely through talk and deduction",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/6/6f/Death_Note_Vol_1.jpg/250px-Death_Note_Vol_1.jpg", category: "manga",
    },
    {
      id: "attack-on-titan-vol-1", title: "Attack on Titan", issue: "Vol. 1", year: 2010,
      publisher: "Kodansha", type: "first", characters: "Eren Yeager · Hajime Isayama",
      desc: "Humanity hides behind walls from man-eating giants — until the biggest one yet kicks a hole in the gate.",
      keyNotes: [
        "The Colossal Titan breaches Wall Maria in the opening chapters",
        "Eren Yeager swears to wipe out every last Titan",
        "Hajime Isayama's series led manga's global wave in the 2010s",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg", category: "manga",
    },
    {
      id: "my-hero-academia-vol-1", title: "My Hero Academia", issue: "Vol. 1", year: 2014,
      publisher: "Shueisha", type: "first", characters: "Izuku Midoriya · Kohei Horikoshi",
      desc: "In a world where almost everyone has a superpower, one powerless boy inherits the greatest hero's gift.",
      keyNotes: [
        "First appearance of Izuku Midoriya and All Might",
        "All Might passes his power, One For All, to the boy who would be Deku",
        "Kohei Horikoshi built the series as a love letter to American superhero comics",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/5/5a/Boku_no_Hero_Academia_Volume_1.png/250px-Boku_no_Hero_Academia_Volume_1.png", category: "manga",
    },
    {
      id: "demon-slayer-vol-1", title: "Demon Slayer: Kimetsu no Yaiba", issue: "Vol. 1", year: 2016,
      publisher: "Shueisha", type: "first", characters: "Tanjiro Kamado · Nezuko · Koyoharu Gotouge",
      desc: "A kind-hearted charcoal seller comes home to a slaughter — and a sister who is no longer human.",
      keyNotes: [
        "First appearance of Tanjiro and Nezuko Kamado",
        "Tanjiro sets out to join the Demon Slayer Corps and cure his sister",
        "Koyoharu Gotouge's series grew into a record-breaking publishing phenomenon",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/0/09/Demon_Slayer_-_Kimetsu_no_Yaiba%2C_volume_1.jpg/250px-Demon_Slayer_-_Kimetsu_no_Yaiba%2C_volume_1.jpg", category: "manga",
    },

    /* ---------------- Key Cards (the Card Vault) ---------------- */
    {
      id: "charizard-base-set", title: "Charizard", issue: "#4", year: 1999,
      publisher: "Wizards of the Coast", type: "cover", characters: "Charizard",
      desc: "A fire-breathing dragon glares off the card — the single most wanted Pokémon card ever printed.",
      keyNotes: [
        "The fire dragon on the hobby's most chased card — the face of the Pokémon Base Set",
        "Art by Mitsuhiro Arita, the illustrator behind much of the original set",
        "The 1st Edition stamped printing is the famous grail version",
      ],
      coverUrl: "https://images.pokemontcg.io/base1/4_hires.png", category: "cards", line: "Base Set", typeLabel: "Hobby Icon",
    },
    {
      id: "pikachu-red-cheeks-base-set", title: "Pikachu", issue: "#58", year: 1999,
      publisher: "Wizards of the Coast", type: "first", characters: "Pikachu",
      desc: "The first Pikachu card in the English game — and the earliest printings got his cheeks wrong, gloriously.",
      keyNotes: [
        "The first Pikachu card in the English game",
        "Early printings show Pikachu with red cheeks; later ones were corrected to yellow",
        "Art by Ken Sugimori, Pokémon's original character designer",
      ],
      coverUrl: "https://images.pokemontcg.io/base1/58_hires.png", category: "cards", line: "Base Set", typeLabel: "First Printing",
    },
    {
      id: "blastoise-base-set", title: "Blastoise", issue: "#2", year: 1999,
      publisher: "Wizards of the Coast", type: "cover", characters: "Blastoise",
      desc: "Twin water cannons aimed at the reader — the Base Set's water-type headliner.",
      keyNotes: [
        "The final evolution of Squirtle, the Base Set's water-type headliner",
        "One of the set's three starter-evolution holos, hunted as a trio with Charizard and Venusaur",
      ],
      coverUrl: "https://images.pokemontcg.io/base1/2_hires.png", category: "cards", line: "Base Set", typeLabel: "Set Icon",
    },
    {
      id: "pikachu-illustrator", title: "Pikachu Illustrator", issue: "", year: 1998,
      publisher: "Pokémon (Japan)", type: "event", characters: "Pikachu · Atsuko Nishida",
      desc: "Pikachu holding art supplies — a card you could never buy, only win.",
      keyNotes: [
        "Awarded only to winners of a 1997–98 CoroCoro magazine illustration contest",
        "Only a few dozen copies were ever handed out",
        "Art by Atsuko Nishida, Pikachu's original designer",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/enkogkctw4a4cc4b/1600.jpg", category: "cards", line: "CoroCoro Promo", typeLabel: "Contest Prize",
    },
    {
      id: "black-lotus-alpha", title: "Black Lotus", issue: "", year: 1993,
      publisher: "Wizards of the Coast", type: "event", characters: "Black Lotus · Christopher Rush",
      desc: "A simple black flower — and the most famous Magic card ever made.",
      keyNotes: [
        "Adds three mana of any color for free — power nothing since has matched",
        "Part of the Power Nine, the nine early cards that defined Magic's first era",
        "Art by Christopher Rush, Magic's first iconic illustrator",
      ],
      coverUrl: "https://cards.scryfall.io/large/front/b/0/b0faa7f2-b547-42c4-a810-839da50dadfe.jpg?1783948669", category: "cards", line: "Limited Edition Alpha", typeLabel: "Power Nine",
    },
    {
      id: "blue-eyes-white-dragon-lob", title: "Blue-Eyes White Dragon", issue: "LOB-001", year: 2002,
      publisher: "Konami", type: "first", characters: "Blue-Eyes White Dragon · Seto Kaiba",
      desc: "A legendary dragon with 3,000 attack points — Seto Kaiba's pride, and Yu-Gi-Oh!'s first flagship.",
      keyNotes: [
        "The flagship monster of Yu-Gi-Oh!'s first English set, Legend of Blue Eyes White Dragon",
        "Seto Kaiba's signature dragon in the anime",
        "The LOB printing is the one collectors mean by 'the original Blue-Eyes'",
      ],
      coverUrl: "https://product-images.tcgplayer.com/fit-in/437x437/21792.jpg", category: "cards", line: "Legend of Blue Eyes White Dragon", typeLabel: "Set Icon",
    },
    {
      id: "dark-magician-lob", title: "Dark Magician", issue: "LOB-005", year: 2002,
      publisher: "Konami", type: "first", characters: "Dark Magician · Yugi",
      desc: "The purple-robed spellcaster who stood at Yugi's side from the very first duel.",
      keyNotes: [
        "Yugi's signature monster, in the game's first English set",
        "The hero-side face of the franchise from day one",
      ],
      coverUrl: "https://product-images.tcgplayer.com/fit-in/437x437/21876.jpg", category: "cards", line: "Legend of Blue Eyes White Dragon", typeLabel: "Set Icon",
    },
    {
      id: "exodia-lob", title: "Exodia the Forbidden One", issue: "LOB-124", year: 2002,
      publisher: "Konami", type: "event", characters: "Exodia",
      desc: "The head of the forbidden five — hold all five pieces at once and the duel simply ends.",
      keyNotes: [
        "The head of the five-piece Exodia set — assemble all five in hand and you win on the spot",
        "Famous from the anime's first duel, in Yugi's grandfather's deck",
      ],
      coverUrl: "https://product-images.tcgplayer.com/fit-in/437x437/21954.jpg", category: "cards", line: "Legend of Blue Eyes White Dragon", typeLabel: "Instant Win",
    },
    {
      id: "honus-wagner-t206", title: "Honus Wagner", issue: "", year: 1909,
      publisher: "American Tobacco Co.", type: "event", characters: "Honus Wagner",
      desc: "The Flying Dutchman on a cigarette card — the most famous baseball card in the world.",
      keyNotes: [
        "The face of the T206 tobacco set, and the most famous baseball card in the world",
        "Wagner had the card pulled from production early, so only a few dozen survive",
        "Copies have headlined auctions for over a century",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Honus_wagner_t206_baseball_card.jpg", category: "cards", line: "T206", typeLabel: "The Grail",
    },
    {
      id: "mickey-mantle-1952-topps", title: "Mickey Mantle", issue: "#311", year: 1952,
      publisher: "Topps", type: "cover", characters: "Mickey Mantle",
      desc: "The Mick in his Yankees cap, bat on his shoulder — the post-war card the hobby crowned king.",
      keyNotes: [
        "Mantle's most famous card, from Topps' scarce 1952 high-number series",
        "Not his rookie — his 1951 Bowman is — but this is the card the hobby crowned",
        "Unsold high-number stock was famously dumped, making survivors scarcer",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/corrti6cn5ll6nfk6aj6/1600.jpg", category: "cards", line: "Topps", typeLabel: "Post-War Icon",
    },
    {
      id: "michael-jordan-1986-fleer", title: "Michael Jordan", issue: "#57", year: 1986,
      publisher: "Fleer", type: "first", characters: "Michael Jordan",
      desc: "Jordan soaring in Bulls red, white and blue — the basketball card of the hobby.",
      keyNotes: [
        "Jordan's mainstream rookie card — the only nationally distributed one of his rookie year",
        "The red, white and blue design became the basketball card of the hobby",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/g6rm2ocsaugjzeot/1600.jpg", category: "cards", line: "Fleer", typeLabel: "Rookie Card",
    },
    {
      id: "wayne-gretzky-1979-opc", title: "Wayne Gretzky", issue: "#18", year: 1979,
      publisher: "O-Pee-Chee", type: "first", characters: "Wayne Gretzky",
      desc: "The Great One as a teenage Oiler — hockey's most valuable mainstream card.",
      keyNotes: [
        "The Great One's rookie card, and hockey's most valuable mainstream card",
        "The OPC printing's rough-cut edges and blue tones are part of its fame",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/corrtb57kbnycbavgirs/1600.jpg", category: "cards", line: "O-Pee-Chee", typeLabel: "Rookie Card",
    },
    {
      id: "tom-brady-2000-contenders", title: "Tom Brady", issue: "#144", year: 2000,
      publisher: "Playoff", type: "first", characters: "Tom Brady",
      desc: "A sixth-round pick's autographed ticket stub of a card — the modern football grail.",
      keyNotes: [
        "Brady's autographed Championship Ticket rookie — the modern football grail",
        "The Championship Ticket parallel was numbered to just 100 copies",
        "Brady was a sixth-round pick — nobody saw this card coming",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/corru5iqzaiarj2g73sv/1600.jpg", category: "cards", line: "Playoff Contenders", typeLabel: "Rookie Card",
    },
    {
      id: "lebron-james-2003-topps-chrome", title: "LeBron James", issue: "#111", year: 2003,
      publisher: "Topps", type: "first", characters: "LeBron James",
      desc: "The most anticipated rookie in history, on chromium — the flagship card of his class.",
      keyNotes: [
        "LeBron's Topps Chrome rookie — the flagship chromium card of the most anticipated rookie class ever",
        "Its refractor parallels are modern basketball landmarks",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/jsjnkycbdyvvujfi/1600.jpg", category: "cards", line: "Topps Chrome", typeLabel: "Rookie Card",
    },
    {
      id: "luke-skywalker-1977-topps-star-wars", title: "Luke Skywalker", issue: "#1", year: 1977,
      publisher: "Topps", type: "first", characters: "Luke Skywalker",
      desc: "Card #1 of the first Star Wars set — movie cards start here.",
      keyNotes: [
        "Card #1 of the first Star Wars set — the blue-bordered first series",
        "Topps introduced a generation to the film one card at a time",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/5pmpcv5rdm4kqwns/1600.jpg", category: "cards", line: "Star Wars Series 1", typeLabel: "First Movie Card",
    },
    /* ---------------- Grail Figures (the Figure Floor) ---------------- */
    {
      id: "gi-joe-1964", title: "G.I. Joe", issue: "", year: 1964,
      publisher: "Hasbro", type: "first", characters: "G.I. Joe",
      desc: "The 12-inch soldier who started it all — Hasbro coined 'action figure' for him, because 'doll' wouldn't do.",
      keyNotes: [
        "The first action figure — the toy that named the whole category",
        "His painted hair and scarred cheek set the template every action figure follows",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/f/f6/GIJoe_Action_Figure_%28Original%29.jpg", category: "figures", line: "G.I. Joe", typeLabel: "The First Action Figure",
    },
    {
      id: "ponytail-barbie-1959", title: "Barbie", issue: "", year: 1959,
      publisher: "Mattel", type: "first", characters: "Barbie",
      desc: "The #1 Ponytail Barbie in her zebra-stripe swimsuit — the debut of the biggest toy line in history.",
      keyNotes: [
        "The #1 Ponytail Barbie — the doll that launched the biggest toy line in history",
        "She debuted at the 1959 New York Toy Fair in a zebra-stripe swimsuit",
      ],
      coverUrl: "https://www.dollreference.com/wp-content/uploads/barbie-850-number-1-blonde-doll-1959c.jpg", category: "figures", line: "Barbie", typeLabel: "The First Barbie",
    },
    {
      id: "mego-spider-man-1972", title: "Spider-Man", issue: "", year: 1972,
      publisher: "Mego", type: "first", characters: "Spider-Man",
      desc: "Eight inches of cloth-costumed web-slinger — the superhero figure every '70s kid owned.",
      keyNotes: [
        "Mego's 8-inch cloth-costumed Spider-Man defined the superhero figure of the 1970s",
        "The World's Greatest Super Heroes line put Marvel and DC heroes on the same peg for the first time",
      ],
      coverUrl: "https://www.megomuseum.com/galleries/wp-content/uploads/2013/07/CSspidermanfront.jpg", category: "figures", line: "World's Greatest Super Heroes", typeLabel: "Cloth Costume Classic",
    },
    {
      id: "mego-batman-1972", title: "Batman", issue: "", year: 1972,
      publisher: "Mego", type: "first", characters: "Batman",
      desc: "The Caped Crusader in Mego's cloth costume, straight out of the first WGSH wave.",
      keyNotes: [
        "Batman in Mego's 8-inch cloth costume — early heads had the cowl painted right on",
        "First-release Mego heroes came in window boxes that are grails all by themselves",
      ],
      coverUrl: "https://www.megomuseum.com/galleries/wp-content/uploads/2013/07/solidb.jpg", category: "figures", line: "World's Greatest Super Heroes", typeLabel: "Cloth Costume Classic",
    },
    {
      id: "stretch-armstrong-1976", title: "Stretch Armstrong", issue: "", year: 1976,
      publisher: "Kenner", type: "event", characters: "Stretch Armstrong",
      desc: "A gel-filled strongman you could pull to four times his size — and he snapped right back.",
      keyNotes: [
        "Filled with corn syrup gel, he stretched to four times his size and snapped back",
        "Survivors that still stretch without leaking are the rare ones",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/commons/0/09/Stretch_Armstrong_toy.jpg", category: "figures", line: "Stretch Armstrong", typeLabel: "Novelty Icon",
    },
    {
      id: "luke-skywalker-dt-1978", title: "Luke Skywalker (Double-Telescoping Lightsaber)", issue: "", year: 1978,
      publisher: "Kenner", type: "first", characters: "Luke Skywalker",
      desc: "The first Luke figure — with a two-piece saber Kenner simplified away almost immediately.",
      keyNotes: [
        "The very first Luke figures shipped with a two-piece telescoping saber — Kenner simplified it almost immediately",
        "That tiny saber difference makes this one of the most valuable production figures ever",
      ],
      coverUrl: "https://www.rebelscum.com/Kenner/F-Luke/01.jpg", category: "figures", line: "Star Wars", typeLabel: "Variant Grail",
    },
    {
      id: "darth-vader-dt-1978", title: "Darth Vader (Double-Telescoping Lightsaber)", issue: "", year: 1978,
      publisher: "Kenner", type: "first", characters: "Darth Vader",
      desc: "Vader's first figure, carrying the same short-lived two-piece saber as Luke's.",
      keyNotes: [
        "Vader's first figure carried the same short-lived two-piece saber as Luke's",
        "Most were played with hard — a complete, correct DT Vader is a serious hunt",
      ],
      coverUrl: "https://www.rebelscum.com/Kenner/F-DarthVader/01.jpg", category: "figures", line: "Star Wars", typeLabel: "Variant Grail",
    },
    {
      id: "rocket-firing-boba-fett", title: "Boba Fett (Rocket-Firing Prototype)", issue: "", year: 1979,
      publisher: "Kenner", type: "event", characters: "Boba Fett",
      desc: "The mail-away Fett whose rocket never fired — the most famous Star Wars figure that never was.",
      keyNotes: [
        "Kenner's mail-away Fett was designed to fire its backpack rocket — the feature was pulled over safety fears before release",
        "Only a handful of prototypes survive, making this the most famous Star Wars figure that never was",
      ],
      coverUrl: "https://www.antiquesandthearts.com/wp-content/uploads/2019/07/1760_boba_fett_with_rocket-677x1024.jpg", category: "figures", line: "Star Wars", typeLabel: "The Prototype",
    },
    {
      id: "he-man-1982", title: "He-Man", issue: "", year: 1982,
      publisher: "Mattel", type: "first", characters: "He-Man",
      desc: "The most powerful man in the universe — and the figure that launched Masters of the Universe.",
      keyNotes: [
        "The figure that launched MOTU, cross-sell mini-comic packed in",
        "His spring-loaded Power Punch waist defined the line's action features",
      ],
      coverUrl: "https://images.heman.org/toys/mattel-vintage/he-man/vintage-ebay-20260808.webp", category: "figures", line: "Masters of the Universe", typeLabel: "Line Launcher",
    },
    {
      id: "skeletor-1982", title: "Skeletor", issue: "", year: 1982,
      publisher: "Mattel", type: "first", characters: "Skeletor",
      desc: "Eternia's skull-faced villain, sold opposite He-Man from day one.",
      keyNotes: [
        "Eternia's skull-faced villain, on shelves opposite He-Man from day one",
        "The soft-head first release is the version collectors chase",
      ],
      coverUrl: "https://images.heman.org/toys/mattel-vintage/skeletor/fv.webp?v=af411", category: "figures", line: "Masters of the Universe", typeLabel: "Line Launcher",
    },
    {
      id: "snake-eyes-1982", title: "Snake Eyes", issue: "", year: 1982,
      publisher: "Hasbro", type: "first", characters: "Snake Eyes",
      desc: "An all-black commando in a line of green uniforms — the silent standout of the Joe relaunch.",
      keyNotes: [
        "The silent commando of the 3¾-inch Joe relaunch — an all-black figure that stood out from every other toy on the peg",
        "The straight-arm 1982 original predates the swivel-arm redesign",
      ],
      coverUrl: "https://www.3djoes.com/uploads/1/3/3/9/13396852/1982-snake-eyes-moc-500x761_orig.jpg", category: "figures", line: "G.I. Joe: A Real American Hero", typeLabel: "First Release",
    },
    {
      id: "optimus-prime-1984", title: "Optimus Prime", issue: "", year: 1984,
      publisher: "Hasbro", type: "first", characters: "Optimus Prime",
      desc: "A red cab-over truck that unfolds into the Autobot commander, trailer and all.",
      keyNotes: [
        "The first Optimus Prime — truck, trailer, Roller and the commander himself in one box",
        "Adapted from Takara's Diaclone line, he became the face of Transformers worldwide",
      ],
      coverUrl: "https://tfwiki.net/mediawiki/images2/d/d6/G1-toy_OptimusPrime_V1.jpg", category: "figures", line: "Transformers", typeLabel: "Line Launcher",
    },
    {
      id: "megatron-1984", title: "Megatron", issue: "", year: 1984,
      publisher: "Hasbro", type: "first", characters: "Megatron",
      desc: "The Decepticon leader who transforms into a Walther P38 — a toy no modern line could repeat.",
      keyNotes: [
        "Transforms into a Walther P38 — a toy-gun design no modern line could repeat",
        "Complete examples with the stock, barrel extension and scope intact are the hunt",
      ],
      coverUrl: "https://tfwiki.net/mediawiki/images2/d/d7/G1Megatron_toy.jpg", category: "figures", line: "Transformers", typeLabel: "Line Launcher",
    },
    {
      id: "lion-o-1985", title: "Lion-O", issue: "", year: 1985,
      publisher: "LJN", type: "first", characters: "Lion-O",
      desc: "Lord of the ThunderCats, eyes glowing, Sword of Omens in hand.",
      keyNotes: [
        "Lord of the ThunderCats, with light-up eyes powered by the line's battery ring",
        "His Sword of Omens and Claw Shield made him the line's centerpiece",
      ],
      coverUrl: "https://images.thundercats.org/toys/ljn/ljn-lion-o-series-1-orange/fv.webp", category: "figures", line: "ThunderCats", typeLabel: "Line Launcher",
    },
    {
      id: "leonardo-1988", title: "Leonardo", issue: "", year: 1988,
      publisher: "Playmates", type: "first", characters: "Leonardo",
      desc: "The leader of the Turtles from the original 1988 line — the figures that turned an indie comic into a toy empire.",
      keyNotes: [
        "The leader of the Turtles from Playmates' original 1988 line",
        "Soft-head first releases are the collector's version to find",
      ],
      coverUrl: "https://ninjaturtles.tv/assets/toys/playmates-vintage/1988/leonardo-soft-head.jpg", category: "figures", line: "Teenage Mutant Ninja Turtles", typeLabel: "First Release",
    },
    /* ---------------- Key Games (the Game Vault) ---------------- */
    {
      id: "super-mario-bros-nes", title: "Super Mario Bros.", issue: "", year: 1985,
      publisher: "Nintendo", type: "event", characters: "Mario · Luigi",
      desc: "The side-scrolling rescue that revived the home console industry after the crash.",
      keyNotes: [
        "The game that revived the home console industry after the 1983 crash",
        "Most copies rode along in the NES box — the sealed early printings are the grails",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/m3qipe5bhqmddlov/1600.jpg", category: "games", line: "NES", typeLabel: "The Pack-In Icon",
    },
    {
      id: "legend-of-zelda-nes", title: "The Legend of Zelda", issue: "", year: 1987,
      publisher: "Nintendo", type: "first", characters: "Link · Zelda · Ganon",
      desc: "A gold cartridge, a battery save, and a Hyrule you could wander freely for the first time.",
      keyNotes: [
        "Link's first adventure — and the first console game with a battery save, in a gold cartridge",
        "Its open world let players wander off the path, a radical idea in 1987",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/odyc362ud7lyt3p3/1600.jpg", category: "games", line: "NES", typeLabel: "First Adventure",
    },
    {
      id: "super-mario-bros-3", title: "Super Mario Bros. 3", issue: "", year: 1990,
      publisher: "Nintendo", type: "event", characters: "Mario · The Koopalings",
      desc: "The Tanooki Suit, the Koopalings and a world map — Mario's biggest 8-bit adventure.",
      keyNotes: [
        "Mario's biggest 8-bit adventure — the Tanooki Suit, the Koopalings, and a world map to explore",
        "It was teased to the world inside the 1989 film The Wizard",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/rxjoatwu6q4hktn5/1600.jpg", category: "games", line: "NES", typeLabel: "8-Bit Peak",
    },
    {
      id: "tetris-game-boy", title: "Tetris", issue: "", year: 1989,
      publisher: "Nintendo", type: "first", characters: "The Tetrominoes",
      desc: "Falling blocks that became a worldwide language — the pack-in that sold the Game Boy.",
      keyNotes: [
        "The pack-in that sold the Game Boy — falling blocks became a worldwide language",
        "Alexey Pajitnov's Soviet puzzle outlasted every platform it ever touched",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/b147726083fa071e8ab9a36ff82b163aea83d9b146f04ec576b725f85e3e750e/1600.jpg", category: "games", line: "Game Boy", typeLabel: "The Pack-In Icon",
    },
    {
      id: "pokemon-red", title: "Pokémon Red", issue: "", year: 1998,
      publisher: "Nintendo", type: "first", characters: "Pikachu · Charizard · 151 Pokémon",
      desc: "Half of the pair that started Pokémania in the West — 151 creatures and a link cable.",
      keyNotes: [
        "Half of the pair that started Pokémania in the West — 151 creatures and a link cable",
        "Game Freak's monster-collecting RPG became the best-selling RPG series of all time",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/3ox5t3qvv32l6bjh/1600.jpg", category: "games", line: "Game Boy", typeLabel: "First Generation",
    },
    {
      id: "super-mario-64", title: "Super Mario 64", issue: "", year: 1996,
      publisher: "Nintendo", type: "event", characters: "Mario · Princess Peach · Bowser",
      desc: "Mario's leap into 3D — an analog stick, a steerable camera, and a castle full of paintings.",
      keyNotes: [
        "Mario's leap into 3D — the analog stick and a camera players could finally steer",
        "It launched with the Nintendo 64 and taught a generation how 3D games should feel",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/ae4kxgfleqkdugjq/1600.jpg", category: "games", line: "Nintendo 64", typeLabel: "The 3D Leap",
    },
    {
      id: "ocarina-of-time", title: "The Legend of Zelda: Ocarina of Time", issue: "", year: 1998,
      publisher: "Nintendo", type: "first", characters: "Link · Zelda · Ganondorf",
      desc: "Zelda in 3D for the first time — Z-targeting, an ocarina, and two eras of Hyrule.",
      keyNotes: [
        "Zelda in 3D for the first time — Z-targeting, an ocarina, and two eras of Hyrule",
        "Early copies came in a gold cartridge, a nod to the NES original",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/bidbex33joqxpepk/1600.jpg", category: "games", line: "Nintendo 64", typeLabel: "First 3D Quest",
    },
    {
      id: "final-fantasy-vii", title: "Final Fantasy VII", issue: "", year: 1997,
      publisher: "Square", type: "event", characters: "Cloud Strife · Sephiroth · Aerith",
      desc: "Cloud, Sephiroth, and a death nobody saw coming — the RPG that broke out worldwide.",
      keyNotes: [
        "The RPG that broke out worldwide — Cloud, Sephiroth, and a loss nobody saw coming",
        "Its three discs and cinematic cutscenes moved RPGs to CD-ROM for good",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/zynglj4mzo4j64z5/1600.jpg", category: "games", line: "PlayStation", typeLabel: "The Breakout RPG",
    },
    {
      id: "sonic-the-hedgehog-genesis", title: "Sonic the Hedgehog", issue: "", year: 1991,
      publisher: "Sega", type: "first", characters: "Sonic · Dr. Robotnik",
      desc: "Sega's blue blur, built to outrun Mario — speed was the whole point.",
      keyNotes: [
        "Sega's blue blur, built to outrun Mario — speed was the whole point",
        "The Genesis pack-in that turned the console war into a real fight",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/5tz7cytlzfoo6rey/1600.jpg", category: "games", line: "Genesis", typeLabel: "First Run",
    },
    {
      id: "doom-pc", title: "Doom", issue: "", year: 1993,
      publisher: "id Software", type: "event", characters: "The Doom Slayer",
      desc: "The shareware phenomenon that put a shooter on every PC in America.",
      keyNotes: [
        "The shareware phenomenon that put a shooter on every PC in America",
        "Its modding scene and deathmatches shaped PC gaming for decades",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/5/57/Doom_cover_art.jpg", category: "games", line: "PC", typeLabel: "Shareware Phenomenon",
    },
    {
      id: "chrono-trigger", title: "Chrono Trigger", issue: "", year: 1995,
      publisher: "Square", type: "event", characters: "Crono · Marle · Lucca · Frog",
      desc: "A time-travel RPG built by a dream team — with art by the creator of Dragon Ball.",
      keyNotes: [
        "Built by a 'dream team' — the creators of Final Fantasy and Dragon Quest, with art by Akira Toriyama",
        "Time travel, multiple endings, and a New Game+ before that was a standard feature",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/rfif6ydrmbugtrol/1600.jpg", category: "games", line: "Super NES", typeLabel: "The Dream Team RPG",
    },
    {
      id: "symphony-of-the-night", title: "Castlevania: Symphony of the Night", issue: "", year: 1997,
      publisher: "Konami", type: "event", characters: "Alucard · Dracula",
      desc: "Alucard's castle flipped the series into an explorable RPG — half of 'Metroidvania' was born here.",
      keyNotes: [
        "Alucard's castle flipped the series into an explorable RPG — half of 'Metroidvania' was born here",
        "It sold modestly at first and became a legend by word of mouth",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/4dayo4ooyvlepe44/1600.jpg", category: "games", line: "PlayStation", typeLabel: "The Castle Classic",
    },
    {
      id: "stadium-events", title: "Stadium Events", issue: "", year: 1987,
      publisher: "Bandai", type: "event", characters: "The Family Fun Fitness mat",
      desc: "Bandai's fitness-mat game, pulled almost immediately — the NES's most famous rarity.",
      keyNotes: [
        "Bandai's fitness-mat game was pulled almost immediately when Nintendo bought the rights and rebranded it",
        "Only a few hundred copies are believed to survive — the NES's most famous rarity",
      ],
      coverUrl: "https://upload.wikimedia.org/wikipedia/en/7/70/Stadium_Events_cover.jpg", category: "games", line: "NES", typeLabel: "The Rare Grail",
    },
    {
      id: "earthbound", title: "EarthBound", issue: "", year: 1995,
      publisher: "Nintendo", type: "event", characters: "Ness · Paula · Jeff · Poo",
      desc: "Ness's suburban RPG — baseball bats, hamburgers, and a final boss like nothing before it.",
      keyNotes: [
        "Ness's suburban RPG — baseball bats, hamburgers, and a final boss like nothing before it",
        "It flopped on release in a giant novelty box, then became one of the most beloved games ever",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/hf2mz237b5f4r5iz/1600.jpg", category: "games", line: "Super NES", typeLabel: "The Cult Classic",
    },
    {
      id: "halo-combat-evolved", title: "Halo: Combat Evolved", issue: "", year: 2001,
      publisher: "Microsoft Game Studios", type: "first", characters: "Master Chief · Cortana",
      desc: "The Xbox launch title that proved shooters belonged on consoles.",
      keyNotes: [
        "The Xbox launch title that proved shooters belonged on consoles",
        "Master Chief and LAN-party multiplayer carried a whole console generation",
      ],
      coverUrl: "https://storage.googleapis.com/images.pricecharting.com/w7cybcx5kydyr2af/1600.jpg", category: "games", line: "Xbox", typeLabel: "The Console Carrier",
    },
  ],
};

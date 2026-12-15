/* Magic City Culture — THE KEY VAULT data (static file, no database
   step). The hobby's landmark issues: first appearances, origins,
   iconic covers and major events, compiled from public comics facts
   (publisher records and comics-history sources — first appearances
   and issue contents are facts, and every description and key note
   below is written in this site's own words). No prices anywhere:
   the vault is a knowledge feature, not a price guide. coverUrl is
   null for every entry on purpose — a cover is only ever shown when
   it is verifiably the exact issue, and until one is verified the
   vault card wears the site's styled placeholder tile, exactly like
   a member book with no photo yet. Never put a wrong cover here.

   Field shape: id (stable slug), title, issue, year, publisher,
   type (first | origin | cover | solo | event), characters (who the
   issue is known for), desc (one line, our words), keyNotes (1–3
   short factual notes about what's IN the issue, our words),
   coverUrl (null until verified). Era is derived from the year in
   app.js: Golden ≤1955, Silver 1956–1969, Bronze 1970–1984,
   Modern 1985+.

   MANGA KEYS (Phase 1 of the fandom expansion, 2026-12-15) carry
   category: "manga" (comic keys simply have no category field, and
   app.js treats that as "comic"). Same honesty rule: real landmark
   volumes only, every word our own, no prices, coverUrl null. For a
   manga key, issue is the volume ("Vol. 1") and year is the year
   the volume/series first appeared in Japan. A member's manga
   matches a key on title + volume number, exactly the way a comic
   matches on title + issue. */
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
    },
    {
      id: "strange-tales-110", title: "Strange Tales", issue: "#110", year: 1963,
      publisher: "Marvel", type: "first", characters: "Doctor Strange",
      desc: "Arrogant surgeon Stephen Strange loses the use of his hands and finds the mystic arts instead.",
      keyNotes: [
        "First appearance of Doctor Strange",
        "First appearance of Nightmare, lord of the Dream Dimension",
      ],
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null,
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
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
      coverUrl: null, category: "manga",
    },
  ],
};

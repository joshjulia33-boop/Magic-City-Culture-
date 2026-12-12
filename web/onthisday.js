// Magic City Culture — "On This Day in Comics" dataset (static, hand-kept).
//
// Shape:
//   window.MCC_ON_THIS_DAY = {
//     dataUpdated: "YYYY-MM-DD",
//     sourceNote: "...",
//     entries: { "MM-DD": { year, headline, detail }, ... }   // one entry per date
//   }
//
// SOURCING RULES (same honesty bar as signings.js / heat.js):
// - REAL comic history only: famous first appearances, landmark issue
//   releases, publisher events — every date verified on the web
//   (publisher announcements, Wikipedia, on-sale-date records) before
//   it is added. Never invent a date or a fact.
// - Dates are ON-SALE / release dates, not cover dates, when a source
//   gives the day. Golden/Silver Age cover dates ran ~2 months ahead.
// - If a date is only known to the month in sources, it is LEFT OUT —
//   never fake a day. (That is why e.g. Batman: The Killing Joke,
//   March 1988 with no sourced day, is not in this file.)
// - The Gallery strip shows today's entry when one exists, otherwise
//   the nearest date's entry, labelled with its date.
window.MCC_ON_THIS_DAY = {
  dataUpdated: "2026-12-12",
  sourceNote:
    "Hand-researched comic-history dates (publisher announcements, Wikipedia, on-sale records), verified 2026-11-30; Dec 12 and Dec 26 entries added 2026-12-12 (DC.com official on-sale date; Wikipedia / Marvel press coverage). On-sale dates, not cover dates; month-only dates are omitted rather than guessed.",
  entries: {
    "01-22": {
      year: 2003,
      headline: "Invincible #1 hits shelves",
      detail:
        "Robert Kirkman and Cory Walker's Invincible #1 launches at Image Comics — the start of a 144-issue creator-owned superhero run.",
    },
    "01-24": {
      year: 1984,
      headline: "Secret Wars launches the mega-event",
      detail:
        "Marvel Super-Heroes Secret Wars #1 (cover-dated May 1984) goes on sale: Jim Shooter and Mike Zeck strand Marvel's heroes on Battleworld — the best-selling comic of its era, and the template for every crossover event since.",
    },
    "02-04": {
      year: 1964,
      headline: "Daredevil debuts",
      detail:
        "Daredevil #1 by Stan Lee and Bill Everett goes on sale, introducing blind lawyer Matt Murdock — the Man Without Fear.",
    },
    "02-05": {
      year: 2014,
      headline: "Kamala Khan headlines Ms. Marvel #1",
      detail:
        "Ms. Marvel #1 by G. Willow Wilson and Adrian Alphona launches Kamala Khan of Jersey City in her own series — Marvel's first Muslim-American headliner becomes a breakout hit, going back for printing after printing.",
    },
    "03-01": {
      year: 1962,
      headline: "The Hulk debuts",
      detail:
        "The Incredible Hulk #1 (cover-dated May 1962) by Stan Lee and Jack Kirby introduces Bruce Banner and his gray-skinned alter ego — the first run lasted only six issues; the Hulk smashed on regardless.",
    },
    "03-14": {
      year: 2012,
      headline: "Saga begins",
      detail:
        "Saga #1 by Brian K. Vaughan and Fiona Staples arrives from Image Comics — and sells out its first printing.",
    },
    "03-27": {
      year: 2019,
      headline: "Detective Comics #1000",
      detail:
        "DC publishes the 1,000th issue of Detective Comics for Batman's 80th anniversary — the series that introduced him, 80 years on.",
    },
    "03-30": {
      year: 1939,
      headline: "Batman debuts",
      detail:
        "Detective Comics #27 goes on sale (cover-dated May 1939): the first appearance of Batman, by Bob Kane and Bill Finger.",
    },
    "04-12": {
      year: 1977,
      headline: "Star Wars #1",
      detail:
        "Marvel's Star Wars #1 by Roy Thomas and Howard Chaykin reaches newsstands — six weeks before the film even opens.",
    },
    "04-18": {
      year: 1938,
      headline: "Superman debuts in Action Comics #1",
      detail:
        "Action Comics #1 goes on sale and the superhero era begins. Exactly 80 years later, on April 18, 2018, DC published Action Comics #1000.",
    },
    "04-24": {
      year: 1940,
      headline: "Batman #1",
      detail:
        "Batman gets his own title — and the first issue introduces both the Joker and Catwoman (then billed simply as 'the Cat').",
    },
    "05-03": {
      year: 2006,
      headline: "Civil War begins",
      detail:
        "Civil War #1 by Mark Millar and Steve McNiven splits the Marvel Universe over superhero registration — Captain America against Iron Man — in the event that asked readers: whose side are you on?",
    },
    "05-05": {
      year: 1984,
      headline: "Teenage Mutant Ninja Turtles #1",
      detail:
        "Kevin Eastman and Peter Laird self-publish TMNT #1 through Mirage Studios in a tiny black-and-white print run — the Turtles, Splinter and the Shredder all debut.",
    },
    "05-13": {
      year: 1986,
      headline: "Watchmen #1",
      detail:
        "Alan Moore and Dave Gibbons' Watchmen #1 goes on sale (cover-dated September 1986) — Rorschach's journal opens one of the most acclaimed series ever made.",
    },
    "05-18": {
      year: 1939,
      headline: "Superman gets the first solo superhero title",
      detail:
        "Superman #1 goes on sale — the first comic book devoted entirely to a single superhero, expanding Siegel and Shuster's Action Comics origin and naming Ma and Pa Kent for the first time.",
    },
    "06-05": {
      year: 1962,
      headline: "Spider-Man debuts",
      detail:
        "Amazing Fantasy #15 introduces Spider-Man, by Stan Lee and Steve Ditko. Thor (Journey into Mystery #83) and Ant-Man (Tales to Astonish #35) hit newsstands the very same day.",
    },
    "07-02": {
      year: 1963,
      headline: "X-Men #1 and Avengers #1 — the same day",
      detail:
        "Marvel launches two teams at once: the X-Men and the Avengers both debut in #1 issues by Stan Lee and Jack Kirby.",
    },
    "07-03": {
      year: 1956,
      headline: "The Silver Age begins",
      detail:
        "Showcase #4 (cover-dated September–October 1956) introduces Barry Allen as the Flash, by Robert Kanigher, Carmine Infantino and Joe Kubert — the revamp that relaunched the superhero and opened the Silver Age.",
    },
    "07-11": {
      year: 2012,
      headline: "The Walking Dead #100",
      detail:
        "The Walking Dead #100 sells 383,612 copies and sells out on release day — the best-selling comic of its era.",
    },
    "07-24": {
      year: 2019,
      headline: "House of X #1",
      detail:
        "Jonathan Hickman's House of X #1 launches the Krakoan era, rebooting the X-Men around the living island of Krakoa.",
    },
    "08-03": {
      year: 2011,
      headline: "Miles Morales debuts",
      detail:
        "Ultimate Fallout #4 introduces Miles Morales as Spider-Man, by Brian Michael Bendis and Sara Pichelli.",
    },
    "08-08": {
      year: 1961,
      headline: "Fantastic Four #1",
      detail:
        "Fantastic Four #1 by Stan Lee and Jack Kirby goes on sale — the book that launched Marvel's Silver Age.",
    },
    "08-31": {
      year: 2011,
      headline: "The New 52 launches",
      detail:
        "DC restarts its whole line with Justice League #1 by Geoff Johns and Jim Lee — the first of 52 first issues, and DC's first day-and-date digital launch.",
    },
    "09-04": {
      year: 2019,
      headline: "Something Is Killing the Children #1",
      detail:
        "James Tynion IV and Werther Dell'Edera's horror series debuts at BOOM! Studios — support is so strong that BOOM! promotes it from a mini-series to an ongoing.",
    },
    "09-21": {
      year: 2011,
      headline: "Batman #1 (New 52)",
      detail:
        "Scott Snyder and Greg Capullo's Batman #1 hits shelves in the New 52's fourth week — the run that would introduce the Court of Owls.",
    },
    "10-08": {
      year: 2003,
      headline: "The Walking Dead #1",
      detail:
        "Robert Kirkman and Tony Moore's The Walking Dead #1 arrives from Image Comics in a print run of only about 7,000 copies — the series ran for 193 issues.",
    },
    "10-09": {
      year: 2024,
      headline: "Absolute Batman #1",
      detail:
        "Scott Snyder and Nick Dragotta's Absolute Batman #1 goes on sale — it goes on to become the best-selling comic book of 2024.",
    },
    "10-21": {
      year: 1941,
      headline: "Wonder Woman debuts",
      detail:
        "All Star Comics #8 introduces Wonder Woman, created by William Moulton Marston — she headlined her own title within a year.",
    },
    "11-17": {
      year: 1992,
      headline: "The Death of Superman",
      detail:
        "Superman #75 hits the stands: Superman dies at the hands of Doomsday, by Dan Jurgens and Brett Breeding.",
    },
    "11-20": {
      year: 1939,
      headline: "The Flash and Hawkman debut",
      detail:
        "Flash Comics #1 (cover-dated January 1940) hits newsstands: Jay Garrick becomes the Flash in a Gardner Fox and Harry Lampert story, and the same issue introduces Hawkman and Johnny Thunder.",
    },
    "11-29": {
      year: 1988,
      headline: "The Sandman #1",
      detail:
        "Neil Gaiman's The Sandman #1 goes on sale (cover-dated January 1989), with art by Sam Kieth and Mike Dringenberg — Morpheus returns.",
    },
    "11-30": {
      year: 1982,
      headline: "Hobgoblin debuts",
      detail:
        "The Amazing Spider-Man #238 (cover-dated March 1983) goes on sale: the Hobgoblin makes his first appearance, by Roger Stern and John Romita Jr. — a new villain built from the Green Goblin's leftover arsenal, whose secret identity stayed a mystery for years.",
    },
    "12-02": {
      year: 1975,
      headline: "Bullseye debuts",
      detail:
        "Daredevil #131 (cover-dated March 1976) introduces Bullseye, the assassin who never misses, by Marv Wolfman, Bob Brown and Klaus Janson — the start of one of Daredevil's deadliest rivalries.",
    },
    "12-10": {
      year: 1962,
      headline: "Iron Man debuts",
      detail:
        "Tales of Suspense #39 (cover-dated March 1963) introduces Iron Man: wounded inventor Tony Stark builds a gray suit of armor to save his own life, in a story plotted by Stan Lee, scripted by Larry Lieber and drawn by Don Heck.",
    },
    "12-11": {
      year: 1990,
      headline: "Deadpool debuts",
      detail:
        "New Mutants #98 (cover-dated February 1991) introduces Deadpool, created by Rob Liefeld and Fabian Nicieza — hired to take out Cable.",
    },
    "12-12": {
      year: 2018,
      headline: "The Batman Who Laughs gets his own series",
      detail:
        "The Batman Who Laughs #1 by Scott Snyder and Jock goes on sale — the Dark Nights: Metal breakout nightmare, a Joker-poisoned Batman from the Dark Multiverse, headlines his own mini-series.",
    },
    "12-20": {
      year: 1940,
      headline: "Captain America debuts",
      detail:
        "Captain America Comics #1 (cover-dated March 1941) introduces Captain America and Bucky — with Cap punching Hitler on the cover, a full year before Pearl Harbor.",
    },
    "12-26": {
      year: 2012,
      headline: "Peter Parker dies — the Superior Spider-Man begins",
      detail:
        "Amazing Spider-Man #700, the series' final issue, goes on sale: Dan Slott and Humberto Ramos end the 50-year run with Doctor Octopus swapped into Peter Parker's body — Peter dies, and Ock vows to become a 'Superior' Spider-Man.",
    },
    "12-29": {
      year: 1959,
      headline: "The Justice League debuts",
      detail:
        "The Brave and the Bold #28 (cover-dated February–March 1960) assembles the Justice League of America for the first time — Flash, Green Lantern, Wonder Woman, Aquaman and Martian Manhunter against Starro the Conqueror, by Gardner Fox and Mike Sekowsky.",
    },
  },
};

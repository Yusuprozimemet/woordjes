# Day 03 — The maps: topics, groups, and a word with its neighbours

**Phase:** 1 · **Depends on:** Day 2 · **Expected PRs:** 5

## Goal
On the phone, the maintainer picks a group from the list, sees its words as linked pairs, opens a
word, and walks from word to word by tapping.

## In scope
- `app/links.js`: a group's pairs, a word's neighbours, the groups by topic.
- `app/views.js`: the list of maps, the group map, the word map.
- `app/schedule.js`: `go`, what a tap does to the screen shown.
- `app/main.js`: one listener that turns a tap into a call of `go` and draws the view again.
- `index.html`: the classes' colours and lines of "Looks", and the root's language.

**The shapes the tracks share.** `data` is `{ words, groups, links }`, as `readWords`,
`readGroups` and `readLinks` give them (the shape `session` already takes). A screen is
`{ screen: "maps" }`, `{ screen: "group", name }` or `{ screen: "word", dutch }`. An action is
`{ to: "maps" }`, `{ to: "group", name }`, `{ to: "word", dutch }`, `{ to: "back" }` or
`{ to: "next" }`. A button of a view carries its action in `data-to`, and `data-name` or
`data-dutch` when it has one, escaped as the text is; `main.js` reads them back into an action.

## Out of scope
- Practising from a map (the mockup's "Practise these words"): not in `plan.md`.
- The Today and Pairs tabs — Days 4 and 5. The links on a card's back — Day 4.
- Changing a link or a group on the phone: never (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | the maps' data and `go`: C03.1–C03.4 |
| B | | the list and the group map, their buttons, `main.js`'s listener and `index.html`: C03.5, C03.6, C03.8, C03.9, C03.11, C03.12 |
| C | | the word map: C03.7, C03.10 |

## Looks

From the maintainer's mockups, "Version 2: word maps" (Word maps, Group map, Word map). A box's
colours follow `Category`, a line's form follows `Kind`; both are classes, so a test can read them:

| `Category` | Class | Fill, border | | `Kind` | Class | Line |
|---|---|---|---|---|---|---|
| Verb | `verb` | #DBEAFE, #2563EB | | opposite | `opposite` | solid, an arrow at both ends |
| Noun | `noun` | #DCFCE7, #16A34A | | similar | `similar` | solid, no arrow |
| Adjective | `adj` | #FFEDD5, #EA580C | | same root | `same-root` | dotted, no arrow |
| Adverb | `adv` | #F3E8FF, #9333EA | | easy to confuse | `confuse` | dotted, an arrow at both ends |
| Expression, any other | `expr` | #F1F5F9, #64748B | | | | |
| Linking word, Preposition | `link` | #FCE7F3, #DB2777 | | | | |
| Sentence pattern | `sent` | #FEF9C3, #CA8A04 | | | | |

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C03.1 **new** — `topicsOf(groups, words)` gives the topics in the order their first group has in
      the groups file, each with its groups in that order and each group's number of words. A group's
      topic is its first word's `Topic`. Red today: no `topicsOf`.
      Test: `C03.1:`
      Plan: N07 "the list of topics and groups"
- [ ] C03.2 **new** — `groupMap(group, links)` gives `pairs`, every link with both words in the group,
      once, in the links file's order, and `alone`, the group's words in none of them, in the group's
      order. A word with two links in the group is in both pairs; a link to a word outside the group
      is not drawn; a group of one word gives no pair and that word alone. Red today: no `groupMap`.
      Test: `C03.2:`
      Plan: N08 "The group map draws a group as its linked pairs"
- [ ] C03.3 **new** — `neighbours(dutch, links)` gives the other word and the kind of every link that
      names the word, whether in `From` or in `To`, in the links file's order, across groups too;
      an empty list for a word with none. Red today: no `neighbours`.
      Test: `C03.3:`
      Plan: N09 "puts one word in the middle with its linked words around it"
- [ ] C03.4 **new** — `go(state, action, data)` gives the next screen (the shapes are under "In
      scope"). `maps`, `group` and `word` go to the screen they name. `back` goes from a word to the
      word's own group and from a group to the list; from a word in no group, and from the list, to
      the list. `next` goes from a word to its group's next word and from the group's last word to
      its first; for a word in no group, on a group and on the list it changes nothing. A name or a
      `Dutch` cell `data` does not hold leaves the state as it was. Red today: no `go`.
      Test: `C03.4:`
      Plan: N09 "a tap on one moves there"
- [ ] C03.5 **new** — `mapsView(data)` holds each topic's heading once, above its groups, in
      `topicsOf`'s order, and for each group a button with its name and `10 words` (`1 word` for
      one); and the line `<words> words, <groups> groups, <links> links` from the lengths of `data`'s
      lists, checked on a `data` made in the test, so that a new word list changes no test. Red
      today: `app/views.js` has no `mapsView`.
      Test: `C03.5:`
      Replaces: C01.14 — was: the counts on a screen of their own, `countsView`
      Plan: N07 "the list of topics and groups"
- [ ] C03.6 **new** — `groupView(name, data)` draws each pair of `groupMap` as two boxes with the kind
      written between them; each box holds `Dutch`, `English` and the class of its `Category`
      (looked up in `data.words`), each line the class of its `Kind`, and the lines of `opposite` and
      `confuse` hold `↔`, the others none; the words alone follow, each in a box. One pair of each
      kind and a word of each of the 8 categories are checked, and an unknown category gets `expr`.
      Red today: no `groupView`.
      Test: `C03.6:`
      Plan: N08 "Colours follow `Category` and the line follows `Kind`"; N10 "the kind is also written beside the line"
- [ ] C03.7 **new** — `wordView(dutch, data)` holds the word, its `English` and its `Example`; each
      neighbour as a button with its kind, `Dutch` and `English`; a button to the group's next word,
      none for a word in no group; and a `Back` button. A word with no link says `No linked words.`
      and still has the next button; an empty `Example` leaves no empty element. Each cell is
      escaped (a word written `<b>"x"&y` in the test), each Dutch text stands in an element with
      `lang="nl"`, and `go` given the action read back from each button's `data-` attributes gives
      the neighbour's word, the next word and the group. Red today: no `wordView`.
      Test: `C03.7:`
      Plan: N09 "with its linked words around it"; N07 "the word map with a tap to each linked word"
- [ ] C03.8 **new** — In `mapsView` and `groupView` each cell from a file is escaped (a word and a
      group written `<b>"x"&y` in the test), and each Dutch text stands in an element with
      `lang="nl"`. Red today: no such view.
      Test: `C03.8:`
      Plan: P04 "a screen is a function from the state to text"
- [ ] C03.9 **new** — `problemView(problems)` gives the list it is handed under one heading
      `The words could not be read`, each problem once with `<`, `>`, `&` and `"` escaped. Red today:
      it takes one problem and has no heading.
      Test: `C03.9:`
      Plan: P04 "a screen is a function from the state to text"
- [ ] C03.11 **new** — Each group's button in `mapsView`, each box's word in `groupView` and
      `groupView`'s `Back` button carry their action in `data-` attributes (`In scope`), and `go`
      given the action the test reads back from each, unescaped, gives the group, the word and the
      list. Red today: no such view.
      Test: `C03.11:`
      Plan: P04 "a press is a call of a rule"; N07 "the list of topics and groups, the group map"
- [ ] C03.12 **new** — `index.html`'s style gives each category class of "Looks" its fill and its
      border, `same-root` and `confuse` a dotted line and `opposite` and `similar` a solid one, and
      its root says `lang="en"`, so that `lang="nl"` marks the Dutch text alone. Red today: the
      style has none of the classes and the root says `lang="nl"`.
      Test: `C03.12:`
      Plan: N08 "Colours follow `Category` and the line follows `Kind`"
- [ ] C03.10 **hold** — C01.5's and C01.15's tests pass with the new code: no clock, page or storage in
      the views, and no path the site lacks. To break: call `document.` in `wordView`; import a file
      that is not there in `main.js`.
      Plan: P03 "A test holds it"

## By hand
The maintainer, on the phone, after Track C merges; the closing PR's Notes say what was seen.
- "Describing words", the largest group (22 words), can be read by scrolling down only.
- From `toenemen`, a tap on `afnemen` puts it in the middle; the phone's own Back button is not
  used by the page (see Notes).

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 9) 11 12; do grep -rq "C03\.$i:" tests || { echo "no test is titled C03.$i:"; exit 1; }; done
```

## Notes
- **Why "next word" is there.** Of the 636 words, 422 have no link, and 18 of the 70 groups hold no
  link between two of their own words (counted 26 Dec 2026). Walking by links alone would never
  reach them.
- 17 of the 121 links join two groups: the group map does not draw them, the word map does.
- **Differs from the mockup:** the mockup draws `toenemen`, `afnemen`, `stijgen` and `dalen` as one
  square. `plan.md` asks for linked pairs, so they are four pairs and each word is there twice.
- The mockup's topic list shows some topics without groups. Every topic has groups, so all are shown.
- `go` lives in `app/schedule.js` because `plan.md` puts "what a press does" there.
- **For the maintainer:** the phone's own Back button leaves the page. Making it step back through
  the maps needs the page's address to change with each screen; not in the plan, not built.
- C01.14 also held `problemView`; since C03.5 replaces C01.14, C03.9 carries that half on, `>`
  included. Track B deletes `countsView` and C01.14's two tests in `tests/views.test.js`, and
  `main.js` shows `problemView(problems)` once. C01.14 counts as replaced only once C03.5 is ticked
  at the close, so until then CI checks Day 1's three breaks of `app/views.js` on every PR. Track B
  retires "countsView swaps groups and links" (`python tooling/breaks/break.py --retire
  specs/breaks/day-01.json --what "countsView swaps groups and links"`), re-records or retires the
  two escape breaks if their finds change, says which in its PR, and records C03.9's own.
- Track B owns `main.js` and the listener: the list is the page's first screen, so the counts line
  leaves `main.js` with `countsView`. The listener touches the page and has no test of its own;
  C03.7 and C03.11 check that each button carries an action `go` turns into the screen named, and
  the tap itself is checked by hand.
- **Assumed** — a phone's Back button leaves a page whose address does not change: not run; the
  maintainer checks it on the phone, under "By hand", before the close.
- **Defect** D03.1 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · `go`, `mapsView`, `groupView` and `wordView` were given no data, so the word's group, the next word, a box's `English` and the counts had no source, and C03.5's `636` would have tied a test to the word list.
- **Defect** D03.2 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · No track owned `main.js`'s listener and no criterion joined a button to `go`: N09's "a tap on one moves there" was proved by hand alone.
- **Defect** D03.3 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · C03.8, in Track C, checked the escaping of two views Track B ships, so half of it could be green at Track C's start.
- **Defect** D03.4 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · C03.9 dropped C01.14's `>` and put a heading in a view `main.js` calls once per problem, and the spec said nothing of `countsView`'s tests.
- **Defect** D03.5 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · The colours of "Looks" had no file and no check, and the page's root `lang="nl"` made C03.8's `lang="nl"` mark nothing.
- **Defect** D03.6 — found: spec-change PR · at: spec-change PR · cause: spec · made: Day 03 · catchable: spec-change PR · The first fix said Day 1's breaks of `app/views.js` were no longer checked once C03.5 replaced C01.14; they are, until C03.5 is ticked, and Track B's deletion of `countsView` would have failed CI. The recheck found it.

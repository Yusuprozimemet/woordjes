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
- [x] C03.1 **new** — `topicsOf(groups, words)` gives the topics in the order their first group has in
      the groups file, each with its groups in that order and each group's number of words. A group's
      topic is its first word's `Topic`. Red today: no `topicsOf`.
      Test: `C03.1:`
      Plan: N07 "the list of topics and groups"
      Evidence: `grep -c "C03.1:" tests/maps.test.js` (#28); `npm test` (#28); seen red first on `a6af2ed`'s code: AssertionError [ERR_ASSERTION]: no topicsOf (#28).
      broken: a group's topic is its last word's → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
      broken: the topics come in the alphabet's order → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
      broken: every group counts one word → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
- [x] C03.2 **new** — `groupMap(group, links)` gives `pairs`, every link with both words in the group,
      once, in the links file's order, and `alone`, the group's words in none of them, in the group's
      order. A word with two links in the group is in both pairs; a link to a word outside the group
      is not drawn; a group of one word gives no pair and that word alone. Red today: no `groupMap`.
      Test: `C03.2:`
      Plan: N08 "The group map draws a group as its linked pairs"
      Evidence: `grep -c "C03.2:" tests/maps.test.js` (#28); `npm test` (#28); seen red first on `a6af2ed`'s code: AssertionError [ERR_ASSERTION]: no groupMap (#28).
      broken: a link with one word in the group is drawn → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
      broken: a linked word is also alone → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
- [x] C03.3 **new** — `neighbours(dutch, links)` gives the other word and the kind of every link that
      names the word, whether in `From` or in `To`, in the links file's order, across groups too;
      an empty list for a word with none. Red today: no `neighbours`.
      Test: `C03.3:`
      Plan: N09 "puts one word in the middle with its linked words around it"
      Evidence: `grep -c "C03.3:" tests/maps.test.js` (#28); `npm test` (#28); seen red first on `a6af2ed`'s code: AssertionError [ERR_ASSERTION]: no neighbours (#28).
      broken: a word's neighbours are read from From alone → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
      broken: the neighbour is always the link's To → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#28)
- [x] C03.4 **new** — `go(state, action, data)` gives the next screen (the shapes are under "In
      scope"). `maps`, `group` and `word` go to the screen they name. `back` goes from a word to the
      word's own group and from a group to the list; from a word in no group, and from the list, to
      the list. `next` goes from a word to its group's next word and from the group's last word to
      its first; for a word in no group, on a group and on the list it changes nothing. A name or a
      `Dutch` cell `data` does not hold leaves the state as it was. Red today: no `go`.
      Test: `C03.4:`
      Plan: N09 "a tap on one moves there"
      Evidence: `grep -c "C03.4:" tests/maps.test.js` (#28); `npm test` (#28); seen red first on `a6af2ed`'s code: AssertionError [ERR_ASSERTION]: no go (#28).
      broken: next does not go round from the last word → AssertionError [ERR_ASSERTION]: next from c (#28)
      broken: back from a word goes to the list → AssertionError [ERR_ASSERTION]: back from b (#28)
      broken: a group data does not hold is shown → AssertionError [ERR_ASSERTION]: group Nope (#28)
      broken: a word data does not hold is shown → AssertionError [ERR_ASSERTION]: word zz (#28)
- [x] C03.5 **new** — `mapsView(data)` holds each topic's heading once, above its groups, in
      `topicsOf`'s order, and for each group a button with its name and `10 words` (`1 word` for
      one); and the line `<words> words, <groups> groups, <links> links` from the lengths of `data`'s
      lists, checked on a `data` made in the test, so that a new word list changes no test. Red
      today: `app/views.js` has no `mapsView`.
      Test: `C03.5:`
      Replaces: C01.14 — was: the counts on a screen of their own, `countsView`
      Plan: N07 "the list of topics and groups"
      Evidence: `grep -c "C03.5:" tests/views.test.js` (#29); `npm test` (#29); seen red first on `8b76b83`'s code: AssertionError [ERR_ASSERTION]: no mapsView (#29).
      broken: a group of one word says 1 words → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: the words are counted over the groups → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: each group repeats its topic's heading → AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: (#29)
- [x] C03.6 **new** — `groupView(name, data)` draws each pair of `groupMap` as two boxes with the kind
      written between them; each box holds `Dutch`, `English` and the class of its `Category`
      (looked up in `data.words`), each line the class of its `Kind`, and the lines of `opposite` and
      `confuse` hold `↔`, the others none; the words alone follow, each in a box. One pair of each
      kind and a word of each of the 8 categories are checked, and an unknown category gets `expr`.
      Red today: no `groupView`.
      Test: `C03.6:`
      Plan: N08 "Colours follow `Category` and the line follows `Kind`"; N10 "the kind is also written beside the line"
      Evidence: `grep -c "C03.6:" tests/views.test.js` (#29); `npm test` (#29); seen red first on `8b76b83`'s code: AssertionError [ERR_ASSERTION]: no groupView (#29).
      broken: every line carries an arrow → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: same root is drawn as similar → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: a Preposition is coloured as a noun → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: an unknown category is coloured as a noun → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: the words alone are dropped → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: an empty list of words alone is drawn → AssertionError [ERR_ASSERTION]: an empty list of words alone is drawn (#29)
- [x] C03.7 **new** — `wordView(dutch, data)` holds the word, its `English` and its `Example`; each
      neighbour as a button with its kind, `Dutch` and `English`; a button to the group's next word,
      none for a word in no group; and a `Back` button. A word with no link says `No linked words.`
      and still has the next button; an empty `Example` leaves no empty element. Each cell is
      escaped (a word written `<b>"x"&y` in the test), each Dutch text stands in an element with
      `lang="nl"`, and `go` given the action read back from each button's `data-` attributes gives
      the neighbour's word, the next word and the group. Red today: no `wordView`.
      Test: `C03.7:`
      Plan: N09 "with its linked words around it"; N07 "the word map with a tap to each linked word"
      Evidence: `grep -c "C03.7:" tests/views.test.js` (#32); `npm test` (#32); seen red first on `f9fbadf`'s code: AssertionError [ERR_ASSERTION]: no wordView (#32).
      broken: the word's example is not escaped → AssertionError [ERR_ASSERTION]: the example is not escaped (#32)
      broken: an empty example is written → AssertionError [ERR_ASSERTION]: an empty element is written (#32)
      broken: the word's Dutch has no lang → AssertionError [ERR_ASSERTION]: a Dutch text is not lang="nl" (#32)
      broken: the word's box has no category class → AssertionError [ERR_ASSERTION]: the word's box has not its category's class (#32)
      broken: a neighbour's button has no kind → AssertionError [ERR_ASSERTION]: b's button has not its kind (#32)
      broken: a word with no link says nothing → AssertionError [ERR_ASSERTION]: a word with no link does not say so (#32)
      broken: a word in no group has a next button → AssertionError [ERR_ASSERTION]: a word in no group has a next button (#32)
      broken: the next button goes back → AssertionError [ERR_ASSERTION]: a word with no link has no next button (#32)
      broken: the word's Back goes to the list → AssertionError [ERR_ASSERTION]: a word in no group has no Back button (#32)
      broken: the neighbours are read from the word's group alone → AssertionError [ERR_ASSERTION]: f's one neighbour is not b (#32)
- [x] C03.8 **new** — In `mapsView` and `groupView` each cell from a file is escaped (a word and a
      group written `<b>"x"&y` in the test), and each Dutch text stands in an element with
      `lang="nl"`. Red today: no such view.
      Test: `C03.8:`
      Plan: P04 "a screen is a function from the state to text"
      Evidence: `grep -c "C03.8:" tests/views.test.js` (#29); `npm test` (#29); seen red first on `8b76b83`'s code: AssertionError [ERR_ASSERTION]: no mapsView (#29).
      broken: a box's English is not escaped → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: a group's name is not escaped in the list → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#29)
      broken: a box's Dutch has no lang → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
- [x] C03.9 **new** — `problemView(problems)` gives the list it is handed under one heading
      `The words could not be read`, each problem once with `<`, `>`, `&` and `"` escaped. Red today:
      it takes one problem and has no heading.
      Test: `C03.9:`
      Plan: P04 "a screen is a function from the state to text"
      Evidence: `grep -c "C03.9:" tests/views.test.js` (#29); `npm test` (#29); seen red first on `8b76b83`'s code: AssertionError [ERR_ASSERTION]: problemView cannot take a list: problem.replaceAll is not a function (#29).
      broken: problemView has no heading → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
      broken: each problem is shown twice → AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: (#29)
- [x] C03.11 **new** — Each group's button in `mapsView`, each box's word in `groupView` and
      `groupView`'s `Back` button carry their action in `data-` attributes (`In scope`), and `go`
      given the action the test reads back from each, unescaped, gives the group, the word and the
      list. Red today: no such view.
      Test: `C03.11:`
      Plan: P04 "a press is a call of a rule"; N07 "the list of topics and groups, the group map"
      Evidence: `grep -c "C03.11:" tests/views.test.js` (#29); `npm test` (#29); seen red first on `8b76b83`'s code: AssertionError [ERR_ASSERTION]: no mapsView (#29).
      broken: a box carries its English as its word → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#29)
      broken: the group map's Back goes to the next word → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#29)
- [x] C03.12 **new** — `index.html`'s style gives each category class of "Looks" its fill and its
      border, `same-root` and `confuse` a dotted line and `opposite` and `similar` a solid one, and
      its root says `lang="en"`, so that `lang="nl"` marks the Dutch text alone. Red today: the
      style has none of the classes and the root says `lang="nl"`.
      Test: `C03.12:`
      Plan: N08 "Colours follow `Category` and the line follows `Kind`"
      Evidence: `grep -c "C03.12:" tests/looks.test.js` (#29); `npm test` (#29); seen red first on `8b76b83`'s code: AssertionError [ERR_ASSERTION]: no rule for .verb (#29).
      broken: verb has another fill → AssertionError [ERR_ASSERTION]: .verb has not its fill (#29)
      broken: the kinds' dotted lines are dashed → AssertionError [ERR_ASSERTION]: .same-root is not dotted (#29)
      broken: the root says lang=nl → AssertionError [ERR_ASSERTION]: the root is not lang="en" (#29)
- [x] C03.10 **hold** — C01.5's and C01.15's tests pass with the new code: no clock, page or storage in
      the views, and no path the site lacks. To break: call `document.` in `wordView`; import a file
      that is not there in `main.js`.
      Plan: P03 "A test holds it"
      Evidence: `grep -c "C01.5:" tests/words.test.js` (#9); `grep -c "C01.15:" tests/site.test.js` (#16); `npm test` (#32), with `wordView` and the new `main.js` there.
      broken: wordView reads the page → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#32)
      broken: main.js imports a file that is not there → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#32)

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
- **Departure (Track B, #29):** C03.8 says "a word and a group written `<b>"x"&y`". In `groupView`'s
  case the group is `<i>"g"&z`: a group's name is English and stands in the heading without
  `lang="nl"`, so with the word's text the check that every Dutch text is marked would fail on a
  correct view. `mapsView`'s case keeps `<b>"x"&y` for the word, the topic and the group (D03.18).
- **Not tested, said in #29 and #32:** `main.js`'s `actionOf`, its `word:` screen and the removed
  guard in `tap` have no test; C03.7 and C03.11 read the actions back with the test file's own copy
  of `actionOf`. Only the tap on the phone, under "By hand", checks them.
- **C01.14 is replaced** now that C03.5 is ticked: `countsView` left in #29, and its break
  "countsView swaps groups and links" was retired there, pinned at `8b76b83`. Day 1's two escape
  breaks of `app/views.js` still apply on the new code and were neither re-recorded nor retired.
- **By hand: not yet seen.** The maintainer's look on the phone ("Describing words" read by
  scrolling down only; from `toenemen` a tap on `afnemen` puts it in the middle) is not reported in
  this session, which runs unwatched. The page was not opened in a browser by any track.
- **D03.15's `cause:` was `tooling`,** off the `cause:` list (`close-views.py`: "off the cause:
  list"); the close made it `environment`, which `specs/README.md` gives for tooling.
- **Breaks:** 42, all recorded by the tracks with `break.py --record` in `specs/breaks/day-03.json`:
  11 in #28, 19 in #29, 12 in #32. Track B's 19 run the whole test file; each is listed under the
  criterion #29's body named it for.
- **Defect** D03.1 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · `go`, `mapsView`, `groupView` and `wordView` were given no data, so the word's group, the next word, a box's `English` and the counts had no source, and C03.5's `636` would have tied a test to the word list.
- **Defect** D03.2 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · No track owned `main.js`'s listener and no criterion joined a button to `go`: N09's "a tap on one moves there" was proved by hand alone.
- **Defect** D03.3 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · C03.8, in Track C, checked the escaping of two views Track B ships, so half of it could be green at Track C's start.
- **Defect** D03.4 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · C03.9 dropped C01.14's `>` and put a heading in a view `main.js` calls once per problem, and the spec said nothing of `countsView`'s tests.
- **Defect** D03.5 — found: auditor · at: audit · cause: spec · made: Day 03 · catchable: auditor · The colours of "Looks" had no file and no check, and the page's root `lang="nl"` made C03.8's `lang="nl"` mark nothing.
- **Defect** D03.6 — found: spec-change PR · at: spec-change PR · cause: spec · made: Day 03 · catchable: spec-change PR · The first fix said Day 1's breaks of `app/views.js` were no longer checked once C03.5 replaced C01.14; they are, until C03.5 is ticked, and Track B's deletion of `countsView` would have failed CI. The recheck found it.
- **Defect** D03.7 — found: track-reviewer · at: Track A brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.1's fixture listed the `Werk` words before the `Huis` words and gave `G2` a `Huis` majority and last word, so a topic order taken from the words list, or a group's topic from its majority or last word, passed; the words list puts `Huis` first now and `G2` is `Huis` by its first word alone.
- **Defect** D03.8 — found: track-reviewer · at: Track A brief · cause: process · made: Day 03 · catchable: track-reviewer · the brief's regression run left out `tests/words.test.js` and `tests/site.test.js`, which hold C01.5 and C01.15, the checks for "no clock, page or storage" (C03.10); it ran them.
- **Defect** D03.9 — found: track-reviewer · at: Track A brief · cause: process · made: Day 03 · catchable: track-reviewer · the brief did not forbid new code repeating an earlier Day's break `find` in `app/links.js` or `app/schedule.js`, which would have stopped that break applying; it did, and a script counted all 35 finds once each.
- **Defect** D03.10 — found: track-reviewer · at: Track A brief · cause: process · made: Day 03 · catchable: track-reviewer · `seen-red.py --expect` passes when any one failure matches, so one run over the file did not show each of the four tests red for its own name; the seen-red runs are one per criterion now.
- **Defect** D03.11 — found: track-reviewer · at: Track A brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.2's links put the group's pairs in the same order as walking the group's words does, so "the links file's order" was untested; a link of two later words comes first in the file now.
- **Defect** D03.12 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 03 · catchable: track-reviewer · C03.4's unknown-group row started from the list, so a `go` sending an unknown name to the list passed; it starts from a word now.
- **Defect** D03.13 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 03 · catchable: track-reviewer · `back` and `next` also tested `state.screen === "word"`, a branch no row could see since only a word's state names a group; it is gone.
- **Defect** D03.14 — found: track-reviewer · at: Track A diff · cause: process · made: Day 03 · catchable: track-reviewer · the draft said Track C finds the next word by calling `go` with `next`, which cannot tell a word in no group from the only word of a group; the PR says so now and leaves the choice to Track C.
- **Defect** D03.15 — found: review · at: Track A build · cause: environment · made: Day 03 · catchable: review · the implementer's seen-red run over the whole file reported the runner's `# duration_ms` line, a timing; the lines here are from one run per criterion with the spec reporter.
- **Defect** D03.16 — found: track-reviewer · at: Track B brief · cause: process · made: Day 03 · catchable: track-reviewer · the brief put C03.9's test first in `tests/views.test.js` to keep Day 1's escape breaks' report, but `break.py` reports the last assertion line, and C03.11 also fails under those breaks with a deep-equal; C03.9 is last now.
- **Defect** D03.17 — found: track-reviewer · at: Track B brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.8's text-node scan consumed the next tag's `<`, so every other element went unscanned and a `from` box without `lang="nl"` passed; the scan looks ahead and counts two Dutch text nodes.
- **Defect** D03.18 — found: track-reviewer · at: Track B brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.8 gave the group the word's text, so the group's English heading would have failed the `lang="nl"` scan on a correct view; the group is `<i>"g"&z` in `groupView`'s case, a departure from the spec's wording.
- **Defect** D03.19 — found: track-reviewer · at: Track B brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.8 made no English cell hostile, so a box writing its English raw passed; the word's English is `<u>"e"&q`.
- **Defect** D03.20 — found: track-reviewer · at: Track B brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.5's fixture put every word in a group, so a words count summed over the groups also gave 7; one word is in no group now.
- **Defect** D03.21 — found: review · at: Track B build · cause: implementation · made: Day 03 · catchable: review · C03.9's seen-red run on `main` reported a stack frame of the runner, since `problemView` threw on a list and `--expect` matched another line; the call is caught and failed by an assertion naming the error.
- **Defect** D03.22 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 03 · catchable: track-reviewer · dropping the condition on the words alone drew an empty `<div class="alone">` and no test failed; C03.8 checks there is none.
- **Defect** D03.23 — found: track-reviewer · at: Track B diff · cause: process · made: Day 03 · catchable: track-reviewer · the draft said C03.11 reads the actions back the way `main.js` does; it uses its own copy, and `main.js`'s `actionOf` has no test, which "Where to look" says now.
- **Defect** D03.24 — found: track-reviewer · at: Track B diff · cause: process · made: Day 03 · catchable: track-reviewer · the draft did not record `Laden…` becoming `Loading…`, outside the spec's "In scope" for `index.html`, and rounded the tests' 305 lines to 300; the PR recorded the first, and the second is corrected.
- **Defect** D03.25 — found: driver reviewer · at: Track B diff · cause: implementation · made: Day 03 · catchable: track-reviewer · the brief asked for `Laden…` to become `Loading…` in `index.html`, outside the spec's "In scope" (the colours and lines of "Looks" and the root's language), and the PR only recorded it; `Laden…` stays, marked `lang="nl"`, and the three breaks of `index.html` are re-recorded on the new file with the same reports.
- **Defect** D03.26 — found: track-reviewer · at: Track C brief · cause: process · made: Day 03 · catchable: track-reviewer · C03.7 was to sit after C03.11, so under two recorded breaks run on the whole file ("a box's Dutch has no lang", "a box carries its English as its word") its named assertion would have been the last reported, and CI's replay would have failed; it sits after C03.6.
- **Defect** D03.27 — found: track-reviewer · at: Track C brief · cause: process · made: Day 03 · catchable: track-reviewer · the brief's helper `lineOf(kind)` and a copied class and English in `wordView` would have left three recorded finds of `app/views.js` (the arrow, `?? "expr"`, the English's escape) found 0 or 2 times; `lineOf` takes the link and `looks` is shared.
- **Defect** D03.28 — found: track-reviewer · at: Track C brief · cause: process · made: Day 03 · catchable: track-reviewer · every neighbour in C03.7's fixture had plain cells, so a neighbour's Dutch or English written unescaped passed; `b`'s English is hostile and a view from `b` has the hostile word as a neighbour.
- **Defect** D03.29 — found: track-reviewer · at: Track C brief · cause: process · made: Day 03 · catchable: track-reviewer · the brief quoted the line with a trailing space as "as `pairView` writes it"; a space inside `lineOf` would have failed C03.6's exact strings.
- **Defect** D03.30 — found: review · at: Track C build · cause: implementation · made: Day 03 · catchable: review · the implementer left out the brief's part (d), the view from `b`; added by the main session.
- **Defect** D03.31 — found: review · at: Track C build · cause: implementation · made: Day 03 · catchable: review · the implementer's edit put a blank line inside `groupView`'s comment.
- **Defect** D03.32 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 03 · catchable: track-reviewer · C03.7 checked a neighbour's Dutch only in `data-dutch` and a page-wide scan, so a view writing one Dutch in all three buttons passed; each button's inner text is checked for its own Dutch.
- **Defect** D03.33 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 03 · catchable: track-reviewer · the neighbours' `go` deepEqual had no message, giving C03.11's recorded report, and one message named two checks.
- **Defect** D03.34 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 03 · catchable: track-reviewer · C03.7's one test was 145 lines, over the 60 of a function, which no gate measures for JavaScript; it is four tests now, 27, 45, 15 and 43 lines.
- **Defect** D03.35 — found: track-reviewer · at: Track C diff · cause: process · made: Day 03 · catchable: track-reviewer · the draft said the word is drawn in its category's colour and nothing tested it, and "Where to look" did not name `main.js`'s untested `word` view; the class is checked and the lines are named.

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

## Out of scope
- Practising from a map (the mockup's "Practise these words"): not in `plan.md`.
- The Today and Pairs tabs — Days 4 and 5. The links on a card's back — Day 4.
- Changing a link or a group on the phone: never (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | the maps' data and `go`: C03.1–C03.4 |
| B | | the list and the group map: C03.5, C03.6, C03.9 |
| C | | the word map: C03.7, C03.8, C03.10 |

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
- [ ] C03.4 **new** — `go(state, action)` gives the next screen: `maps`, `group` with a name, `word`
      with a `Dutch` cell. `back` goes from a word to the word's own group and from a group to the
      list; from a word in no group, to the list. `next` goes to the group's next word and from its
      last to its first; for a word in no group it changes nothing. A name no file has leaves the state as it was. Red today: no `go`.
      Test: `C03.4:`
      Plan: N09 "a tap on one moves there"
- [ ] C03.5 **new** — `mapsView` holds each topic's heading once, above its groups, and for each group
      a button with its name and `10 words` (`1 word` for one); and the line `636 words, 70 groups,
      121 links` for those counts. Red today: `app/views.js` has no `mapsView`.
      Test: `C03.5:`
      Replaces: C01.14 — was: the counts on a screen of their own, `countsView`
      Plan: N07 "the list of topics and groups"
- [ ] C03.6 **new** — `groupView` draws each pair as two boxes with the kind written between them; each
      box holds `Dutch`, `English` and the class of its `Category`, each line the class of its
      `Kind`; the words alone follow, each in a box. One pair of each kind and a word of each of the 8
      categories are checked, and an unknown category gets `expr`. Red today: no `groupView`.
      Test: `C03.6:`
      Plan: N08 "Colours follow `Category` and the line follows `Kind`"; N10 "the kind is also written beside the line"
- [ ] C03.7 **new** — `wordView` holds the word, its `English` and its `Example`; each neighbour as a
      button with its kind, `Dutch` and `English`; and a button to the group's next word. A word with
      no link says `No linked words.` and still has the button; an empty `Example` leaves no empty
      element. Red today: no `wordView`.
      Test: `C03.7:`
      Plan: N09 "with its linked words around it"
- [ ] C03.8 **new** — In the three views each cell from a file is escaped (a word written `<b>"x"&y` in
      the test), and each Dutch text stands in an element with `lang="nl"`. Red today: no such view.
      Test: `C03.8:`
      Plan: P04 "a screen is a function from the state to text"
- [ ] C03.9 **new** — `problemView` gives the problem it is handed with `<`, `&` and `"` escaped, under
      the heading `The words could not be read`. Red today: it has no heading.
      Test: `C03.9:`
      Plan: P04 "a screen is a function from the state to text"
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
for i in $(seq 1 9); do grep -rq "C03\.$i:" tests || { echo "no test is titled C03.$i:"; exit 1; }; done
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
- C01.14 also held `problemView`; since C03.5 replaces C01.14, C03.9 carries that half on.

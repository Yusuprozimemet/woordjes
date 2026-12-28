# Day 08 — Own pace

**Phase:** 3 · **Depends on:** Day 7 · **Expected PRs:** 11

## Goal
A session gives new words until the user taps Stop, the Pairs and Backup tabs are gone, and progress
lost from the phone can be loaded again from a file the maintainer committed.

## In scope
- `app/schedule.js`: a session without a daily number, what Today counts, the presses `loadOffer` and
  `restart`; the drill's and the Backup screen's rules go.
- `app/views.js`: the card's place line, Today, the examples on the group map, the notes on the back of
  a card, three tabs. The Pairs screens go, and so does `app/backup-view.js`.
- `app/offer-view.js`, new: the offer, and Today when the saved progress cannot be read.
- `app/links.js`: `neighbours` gives each link's note.
- `app/progress.js`: `offerOf`. The saved format does not change ("The saved format").
- `app/main.js`: fetches the committed progress, downloads the unreadable text; the picked file goes.
- `progress/progress.json`, new: the committed progress, at first with no words. `scripts/site.js`
  publishes it. `.prettierignore` gains `progress/`, since the app writes the file on one line.
- `index.html`: the style of what is new; the style only the drill or the Backup screen used goes.
- The tests of every criterion replaced below ("What each track removes").

## Out of scope
- Merging two progresses: a load replaces the phone's, which has no words or cannot be read.
- Loading the committed file over progress that has words: clear the site's data first (Notes).
- The examples and the notes on the word map: `plan.md` asks for them on the group map and the card.
- Taking `Sentence` and `Other` out of `words/links.csv`: `plan.md` keeps them, so C05.1 and C05.2 stay
  in force.
- Committing a real progress file: the maintainer's (H08.1).

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | what must stay true: C08.1–C08.4 |
| — | | an area PR, `tooling/lift-the-test-count`, that takes `test_count` out of `dashboard/config.json` ("The test count") |
| A | | the card's place and Today's numbers: C08.5–C08.7 |
| B | | the session without a number: C08.8–C08.11 |
| C | | the examples and the notes: C08.12, C08.13 |
| D | | the committed file and the rules of loading it: C08.14–C08.16 |
| E | | the offer, the download and the unreadable progress on Today: C08.17–C08.20 |
| F | | three tabs, and the Backup screen gone: C08.21, C08.22 |
| G | | the pair drill gone: C08.23; `test_count` put back |

A comes before B so that no merge publishes "Card 3 of 636" or "636 new words". E comes before F so
that no merge leaves unreadable progress without a way out. G deletes whole test files and will pass
400 changed lines: it carries an `Oversized:` line.

**The test count.** "Frozen files stay unedited" fails a pull request that leaves fewer tests than it
found, and Tracks A, B, F and G each remove more tests of replaced criteria than they add. The rule is
read from `main`, so it is lifted there first, after Track 0 merges, by a pull request that does only
that; Track G puts it back unchanged (`docs/procedure.md`, "Before pushing"). It takes the
maintainer's agreement, asked in this spec's PR. In between no pull request has its tests counted;
`lost-asserts.py` still warns of each test or assert removed, and each track's PR says why.

## The screens, exactly

**A card's place.** `start` puts `due` in the card's state: how many of its cards are words to repeat.
They come first, so the card at `at` (from 0) says, front and back:

| Card | Line |
|---|---|
| `at` < `due` | `Repeating 3 of 12` (`at` + 1 of `due`) |
| any other | `New word 4` (`at` − `due` + 1, counted in this session) |

**Today,** top to bottom, with progress that can be read:

1. the message, when there is one; the offer, when there is one;
2. the topics; on the sign `12 words to repeat`, `5 new words started today` and `Start repeating`;
3. `Next: <group>, 8 words, 3 not started` with `Open its map`;
4. the five boxes, `240 words not started`, the card front;
5. `Your progress is only on this phone.` and `Download my progress`, once a word is started.

`5 new words started today` takes the place of the count of new words to come, which without a daily
number would only repeat "not started". The user sees what they did, not what is left of a quota.

**The offer,** a panel:

> The owner of this site keeps a copy of their own progress here: 312 words, saved 2027-01-02.
>
> Load it only if you are the owner. If you are a visitor, leave it: your own progress is kept on your
> phone.
>
> [I am the owner: load this progress]

**Today, when the saved progress cannot be read,** shows no topic, count or start, but the message and:

| Problem | What it offers |
|---|---|
| `The saved progress cannot be read.` | `Download what is saved`; `Loading a copy or starting again removes what is saved on this phone. Download it first if you want to keep it.`; the offer, when there is one; `Remove it and start again` |
| `This progress was saved by a newer version of the page.` | `Close the page and open it again to get the newer version.` and `Download what is saved`; nothing that would write over it |

`Download what is saved` gives the saved text as it is, in a file `woordjes-unreadable.txt`.

## The committed file

- **One path:** `progress/progress.json`, in the repository and on the site. It holds what
  `Download my progress` gives (C06.5's text). The download keeps its dated name, so the maintainer
  saves it over that path; a test refuses a second file in `progress/`, so a forgotten rename fails CI.
- **At first it has no words,** which is no offer (C08.15). So the path `main.js` fetches is always on
  the site, and C01.15's test holds unedited.
- **Published, not kept offline.** `scripts/site.js` copies it and leaves it out of `sw.js`'s list. From
  the list it would be answered from the phone's cache, and the first opening after a commit would
  offer the older copy; once that is loaded, the page never offers the newer one. It would also be
  stored on every visitor's phone. The price: without a connection there is no offer.
- **When it is fetched:** `main.js` draws Today first, then, only when the progress has no words or
  cannot be read, fetches it with `cache: "no-store"`, puts `offerOf(text)` in `data.offer`, and draws
  again if the screen is still `today`. A fetch that fails gives no offer and no message; it never
  joins the problems of the word files, which stop the page.

## The saved format

It stays version 1, `pairs` and `settings.newPerDay` included. No screen reads the two any more, a new
progress still starts with `pairs` `{}` and `newPerDay` 8, and an answer keeps what they hold. Without
them `readProgress` refuses a text, so leaving them out would take a version 2 and a step that reads
version 1, to save a few bytes. C04.1 to C04.3 stay in force, and a file downloaded before Day 8 loads.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [x] C08.1 **hold** — A text saved before Day 8, written out in the test (version 1, a word in each
      of the five boxes, one pair, `newPerDay` 5, `front` `Dutch`), gives through `firstState` every
      word with its box, day, misses and `started`, and Today's five boxes at 1; after one answer,
      `writeProgress` of the progress `save` was given still holds the pair, `newPerDay` 5 and the other
      four words as they were. To break, one each: `readProgress` refuses a text whose `pairs` is not
      empty; `writeProgress` writes `pairs: {}`.
      Test: `C08.1:`
      Plan: N20 "Progress saved before Day 8 is still read, with every word in its box and on its day."; P18 "progress is never dropped silently"
      Evidence: `grep -c "C08.1:" tests/progress.test.js` (#85); `npm test` → `# pass 110`, `# fail 0` on the close's branch: the test passed on `main` before Track A and after each track to G (#85, #93, #94, #97, #98, #99, #102, #105).
      broken: readProgress refuses a text with pairs (C08.1) → AssertionError [ERR_ASSERTION]: the text saved before Day 8 is read with no problem (#85)
      broken: writeProgress saves no pairs (C08.1) → AssertionError [ERR_ASSERTION]: the saved text still holds the pair as it was (#85)
- [x] C08.2 **hold** — With a row removed from the word file, its word is in no session, no box's count
      and not among those not started, and after the next answer the saved text still holds its progress
      as it was. To break: in `writeProgress`, `{ ...progress, version: 1 }` →
      `{ ...progress, words: {}, version: 1 }`.
      Test: `C08.2:`
      Replaces: C06.2 — was: the same, and the word in no ready pair
      Plan: P25 "in no session and no count, its progress kept"
      Evidence: `grep -c "C08.2:" tests/new-word-file.test.js` (#85); `npm test` → `# pass 110`, `# fail 0` on the close's branch: the test passed on `main` before Track A and after each track to G (#85, #93, #94, #97, #98, #99, #102, #105).
      broken: writeProgress saves no words (C08.2) → AssertionError [ERR_ASSERTION]: een's progress is still saved as it was (#85)
- [x] C08.3 **hold** — A link of kind `easy to confuse` is drawn with its kind on the group map, on the
      word map of each of its two words, and under `Linked words` on the back of each one's card. To
      break, one each: `groupMap` leaves out the links of that kind; `neighbours` gives `kind: ""`.
      Test: `C08.3:`
      Plan: N19 "stay on the maps and on the back of a card"
      Evidence: `grep -c "C08.3:" tests/views.test.js` (#85); `npm test` → `# pass 110`, `# fail 0` on the close's branch: the test passed on `main` before Track A and after each track to G (#85, #93, #94, #97, #98, #99, #102, #105).
      broken: groupMap leaves out easy to confuse (C08.3) → AssertionError [ERR_ASSERTION]: the group map has no easy to confuse (#85)
      broken: neighbours gives no kind (C08.3) → AssertionError [ERR_ASSERTION]: the word map of a does not draw b with the kind (#85)
      broken: a card's linked word has no kind (C08.3) → AssertionError [ERR_ASSERTION]: the link of b on a's card does not hold the kind (#85)
- [x] C08.4 **hold** — On a `today` and on a `maps` state with a `problem`, each of `start`, `turn`,
      `knew`, `didNot` and `stop` gives the state back unchanged and never calls `save`; `today` and
      `maps` give their screen with `progress: null` and the `problem` kept, `today`'s as
      `{ screen: "today", topic: "", message: "", progress: null, problem }`. Without a problem,
      `{ to: "today" }` gives `{ screen: "today", topic: "", message: "", progress }` from any screen,
      Today with a topic included, and `today`, `maps` and `group` give no `problem` key. To break:
      `carry` leaves the `problem` out.
      Test: `C08.4:`
      Replaces: C05.15 — was: the same, with the `pairs` screen among those that keep the problem
      Plan: P18 "progress is never dropped silently"
      Evidence: `grep -c "C08.4:" tests/act.test.js` (#85); `npm test` → `# pass 110`, `# fail 0` on the close's branch: the test passed on `main` before Track A and after each track to G (#85, #93, #94, #97, #98, #99, #102, #105).
      broken: a move drops the problem (C08.4) → AssertionError [ERR_ASSERTION]: today does not keep the problem (#85)
      broken: today keeps the topic (C08.4) → AssertionError [ERR_ASSERTION]: from today with a topic the today press does not open Today with no topic (#85)
- [x] C08.5 **new** — `start` gives a card state whose `due` is the number of its cards that are words
      to repeat, and `cardView` writes the lines of "A card's place" on front and back: with two words
      to repeat and two new, `Repeating 1 of 2`, `Repeating 2 of 2`, `New word 1`, `New word 2`; with
      none to repeat the first card says `New word 1`. No card says `Card`. The front holds the meaning,
      a button `Turn` (`data-to="turn"`) and a button `Stop` (`data-to="stop"`), and not the word, its
      `Example`, `Grammar`, `Notes` or a linked word; `act`, given each button's `data-to`, gives the
      back and the end screen. Red today: the first card says `Card 1 of 4`.
      Test: `C08.5:`
      Replaces: C04.9 — was: the same front, with `Card 4 of 12` as its place
      Plan: P22 "The card shows the meaning first"; P19 "the day's cards one at a time, turn, two buttons"; N15 "No number limits the new words of a day"
      Evidence: `grep -c "C08.5:" tests/cards.test.js` (#93); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #93: AssertionError [ERR_ASSERTION]: the first card says Card 1 of 4 (#93).
      broken: start counts every card as due (C08.5) → AssertionError [ERR_ASSERTION]: the first card says Repeating 1 of 4 (#93)
      broken: the last card to repeat says New word (C08.5) → AssertionError [ERR_ASSERTION]: the front of card 2 says New word 0 (#93)
- [x] C08.6 **new** — `today(data, progress, day, topic)` gives exactly
      `{ due, started, boxes, notStarted, next }`: the words to repeat, the words whose `started` is that
      day, the words in each of the five boxes, those not started, and the first group with a word not
      started as `{ name, size, notStarted }`, `null` when every group is started. A word the file has
      not is in no count, one started that day included. Red today: it gives `fresh` and `ready`, and no
      `started`.
      Test: `C08.6:`
      Replaces: C05.7, C06.13 — was: `today` counts the new words of today's session, the pairs ready and how many of today's new words the next group has; a retired word started that day takes no new word's place in the daily number
      Plan: P23 "how many words are due, how many are new, how many are in each box"; N14 "the next group stays"; P25 "in no session and no count"
      Evidence: `grep -c "C08.6:" tests/today.test.js` (#93); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #93: AssertionError [ERR_ASSERTION]: today with the topic "" counts every topic (#93).
      broken: today counts a word the file has not as started (C08.6) → AssertionError [ERR_ASSERTION]: today counts Huis's words (#93)
      broken: the next group's not started is its size (C08.6) → AssertionError [ERR_ASSERTION]: today counts Werk's words (#93)
- [x] C08.7 **new** — `todayView(state, data, day)` holds every number of C08.6 with its name, 0 in the
      plural: `1 word to repeat` / `2 words to repeat`, `1 new word started today` /
      `2 new words started today`, `Box 1: 3` to `Box 5: 0`, `1 word not started` /
      `2 words not started`, `Next: <name>, 1 word, 1 not started` / `…, 2 words, 2 not started` with a
      button `Open its map` (`data-to="group"`, `data-name`); `Start repeating` (`data-to="start"`), left
      out when nothing is to repeat and nothing is not started; the topics to choose from; the card
      front; the state's `message`. It names no pair and has no `Compare them`. With a `problem` it shows
      the problem's sentence and none of these but the `message`; the test looks for each one's absence,
      so what C08.19 adds does not fail it. Red today: it says `1 new word`, `1 new today` and
      `1 pair ready`.
      Test: `C08.7:`
      Replaces: C05.10 — was: Today with `1 new word`, `1 new today`, `1 pair ready` and `Compare them`
      Plan: P23 "and a topic to narrow the session"; N14 "the ready pairs go from Today"
      Evidence: `grep -c "C08.7:" tests/today-views.test.js` (#93); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #93: AssertionError [ERR_ASSERTION]: fixture B says new today (#93).
      broken: Today says new words started in the plural for one (C08.7) → AssertionError [ERR_ASSERTION]: topic "Huis": no 1 new word started today (#93)
      broken: Start repeating only with words to repeat (C08.7) → AssertionError [ERR_ASSERTION]: no button Start repeating (#93)
      broken: Start repeating with words started today in place of those not started (C08.7) → AssertionError [ERR_ASSERTION]: no button Start repeating (#93)
- [x] C08.8 **new** — `session(data, progress, day, { topic })` gives every word to repeat, then every
      word not started, in C02.7's order, whatever `settings.newPerDay` holds (0 and 8 in the test) and
      however many words were started that day (9 in the test). A word answered that day is not in the
      session asked for again on that day, whatever the answer, and a new word not reached is. With a
      `topic` it holds only that `Topic`'s words; a topic no word has gives an empty session. Red today:
      without `newPerDay` it gives no new word.
      Test: `C08.8:`
      Replaces: C02.6, C02.8 — was: `session` adds new words up to `newPerDay`, less those started that day in any topic
      Plan: N15 "No number limits the new words of a day, and a word not reached stays new."; P14 "is every word due on that day or earlier, the longest overdue first"; P15 "narrows both to that `Topic`"
      Evidence: `grep -c "C08.8:" tests/session.test.js` (#94); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #94: AssertionError [ERR_ASSERTION]: newPerDay 0: every word to repeat, then every word not started (#94).
      broken: a number limits the new words (C08.8) → AssertionError [ERR_ASSERTION]: newPerDay 0: every word to repeat, then every word not started (#94)
      broken: new words not narrowed to the topic (C08.8) → AssertionError [ERR_ASSERTION]: newPerDay 0: topic A (#94)
- [x] C08.9 **new** — With a topic chosen, every number of C08.6 and the session `start` deals from Today
      are that topic's, all its new words included with `newPerDay` 1; choosing `All topics` undoes it.
      The choice is not saved, and with a `problem` `chooseTopic` gives the state back. Red today:
      `start` deals one new word.
      Test: `C08.9:`
      Replaces: C05.8 — was: the topic narrows the due words, the day's new words, the boxes, the next group and the session, and not the pairs ready
      Plan: P15 "A topic chosen on the Today screen narrows both to that `Topic`."
      Evidence: `grep -c "C08.9:" tests/today.test.js` (#94); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #94: AssertionError [ERR_ASSERTION]: start after chooseTopic Werk deals every new word of the topic (#94).
      broken: start ignores the topic of Today (C08.9) → AssertionError [ERR_ASSERTION]: start after chooseTopic Werk deals every new word of the topic (#94)
      broken: a problem lets chooseTopic through (C08.9) → AssertionError [ERR_ASSERTION]: chooseTopic with a problem gives the state back (#94)
      broken: today ignores the topic (C08.9) → AssertionError [ERR_ASSERTION]: today counts Werk's words (#94)
- [x] C08.10 **new** — The 40 days below, played by the test, give each day's session as written here:
      the words answered, then those not reached; an empty one on every other day of the 40; and after
      day 40 the boxes and due days under the table. Red today: day 1's session has no word.
      Test: `C08.10:`
      Replaces: C02.11 — was: 40 days played with `newPerDay` 2
      Plan: P16 "plays 40 days of presses on a word list written in the test"
      Evidence: `grep -c "C08.10:" tests/session.test.js` (#94); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #94: AssertionError [ERR_ASSERTION]: the 40 days' sessions as played (#94).
      broken: new words before the words to repeat (C08.10) → AssertionError [ERR_ASSERTION]: the 40 days' sessions as played (#94)
- [x] C08.11 **new** — `setFront` saves `English` or `Dutch` and gives the state back for any other
      value; a saved setting clears the `message`; one that is not saved leaves the progress as it was,
      with C04.6's message. With a `problem` it gives the state back and never calls `save`.
      `setNewPerDay` gives the state back and never calls `save`, and Today has no `New words a day`.
      Red today: `setNewPerDay` saves.
      Test: `C08.11:`
      Replaces: C05.9 — was: `setNewPerDay` saves a whole number from 0 to 50 and refuses the rest with a message; `setFront` as here
      Plan: P24 "the setting for new words a day goes; the setting that turns the card round stays"
      Evidence: `grep -c "C08.11:" tests/today.test.js` (#94); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #94: AssertionError [ERR_ASSERTION]: Today names no new words a day (#94).
      broken: setFront takes any front (C08.11) → AssertionError [ERR_ASSERTION]: setFront Klingon gives the state back (#94)
      broken: a saved setting keeps the message (C08.11) → AssertionError [ERR_ASSERTION]: setFront Dutch clears the message and keeps the topic (#94)
      broken: a problem lets setFront through (C08.11) → AssertionError [ERR_ASSERTION]: Got unwanted exception: setFront with a problem does not throw (#94)
      broken: setNewPerDay saves (C08.11) → AssertionError [ERR_ASSERTION]: setNewPerDay 5 gives the state back (#94)
      broken: Today names the new words a day (C08.11) → AssertionError [ERR_ASSERTION]: Today names no new words a day (#94)
      broken: a setting holds the progress when the save is refused (C08.11) → AssertionError [ERR_ASSERTION]: setFront not stored gives the message (#94)
- [x] C08.12 **new** — In `groupView` every box, in a pair or alone, holds its word's `Example` under the
      `English`, escaped, in an element with `lang="nl"`; a word drawn in two pairs shows it in both, and
      an empty `Example` leaves no element. (Already true: the boxes round a word on the word map hold
      none.) Red today: no box holds an `Example`.
      Test: `C08.12:`
      Plan: N18 "Each word on the group map shows its example sentence"
      Evidence: `grep -c "C08.12:" tests/views.test.js` (#97); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #97: AssertionError [ERR_ASSERTION]: the box of a does not hold its Example in both pairs (#97).
      broken: the group map's boxes hold no Example (C08.12) → AssertionError [ERR_ASSERTION]: the box of a does not hold its Example in both pairs (#97)
      broken: a word alone holds no Example (C08.12) → AssertionError [ERR_ASSERTION]: the box of d, alone, does not hold its Example (#97)
      broken: a pair's second word holds no Example (C08.12) → AssertionError [ERR_ASSERTION]: the box of b does not hold its Example (#97)
      broken: an empty Example leaves an element (C08.12) → AssertionError [ERR_ASSERTION]: the box of c, with no Example, holds an element after its English (#97)
      broken: the Example in a box is not escaped (C08.12) → AssertionError [ERR_ASSERTION]: the group map holds a's Example unescaped (#97)
      broken: the Example in a box has no lang (C08.12) → AssertionError [ERR_ASSERTION]: an Example on the group map is not marked lang="nl" (#97)
      broken: the word map's boxes hold an Example (C08.12) → AssertionError [ERR_ASSERTION]: the box of b round a holds an Example (#97)
      broken: a word the list does not hold gets an Example (C08.12) → AssertionError [ERR_ASSERTION]: the box of y, which the list does not hold, holds an element after its English (#97)
- [x] C08.13 **new** — `neighbours(dutch, links)` gives the other word, the kind and the `note` of every
      link that names the word, in `From` or in `To`, in the links file's order, across groups too; an
      empty list for a word with none. On the back of a card each linked word with a `note` shows it,
      escaped and as text; an empty one leaves no element. (Already true: the word map shows no note.)
      Red today: `neighbours` gives no `note`, and the back shows none.
      Test: `C08.13:`
      Replaces: C03.3 — was: `neighbours` gives the other word and the kind only
      Plan: N21 "shows the `Note` of a link beside the linked word"; N11 "The back of a card lists the word's links."; N09 "The word map puts one word in the middle with its linked words around it"
      Evidence: `grep -c "C08.13:" tests/maps.test.js`; `grep -c "C08.13:" tests/views.test.js` (#97); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #97: AssertionError [ERR_ASSERTION]: the link of b on a's card does not show its note, escaped (#97).
      broken: neighbours gives no note (C08.13) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#97)
      broken: the back of a card shows no note (C08.13) → AssertionError [ERR_ASSERTION]: the link of b on a's card does not show its note, escaped (#97)
      broken: an empty note leaves an element on the card (C08.13) → AssertionError [ERR_ASSERTION]: the link of c on a's card, with no note, holds a note element (#97)
      broken: the note on a card is not escaped (C08.13) → AssertionError [ERR_ASSERTION]: a's card holds the note unescaped (#97)
- [x] C08.14 **new** — In the repository `progress/` holds `progress.json` and nothing else, and
      `readBackup` accepts its text. `scripts/site.js site --version abc` copies it, and writes a `sw.js`
      whose cache is `woordjes-abc` and whose list is exactly the files it copied but `sw.js` and
      `progress/progress.json`, each with `/`; a file already in the folder before the run is not in it.
      (Already true: `sw.js` calls no `respondWith` for a file not on its list; the test asks for
      `progress/progress.json`.) Without `--version`
      the cache is `woordjes-dev`; the usage line and exit 1 stay as C01.15's test holds them, a
      `--version` with no value takes it, and `dashboard.yml` runs
      `node scripts/site.js site --version "$GITHUB_SHA"`. Red today: there is no `progress/`.
      Test: `C08.14:`
      Replaces: C07.1 — was: the list is exactly the files `site.js` copied but `sw.js`
      Plan: N17 "The maintainer puts a downloaded file back from VS Code, not by picking it on the phone"; P28 "under a cache named by a version the publishing sets"
      Evidence: `grep -c "C08.14:" tests/sw.test.js` (#98); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #98: AssertionError [ERR_ASSERTION]: there is no progress/ in the repository (#98).
      broken: site.js ignores --version (C08.14) → AssertionError [ERR_ASSERTION]: the cache is not woordjes-abc (#98)
      broken: site.js lists one file less than it copied (C08.14) → AssertionError [ERR_ASSERTION]: the list is not the folder's files but the three left out (#98)
      broken: site.js does not copy the committed progress (C08.14) → AssertionError [ERR_ASSERTION]: site.js did not copy progress/progress.json (#98)
      broken: progress.json is not a backup (C08.14) → AssertionError [ERR_ASSERTION]: readBackup refuses progress/progress.json (#98)
      broken: sw.js lists the committed progress (C08.14) → AssertionError [ERR_ASSERTION]: the list is not the folder's files but the three left out (#98)
- [x] C08.15 **new** — `offerOf(text)` gives `{ saved, progress }` for the text `backupOf` gives for
      progress with a word, and `null`, without throwing, for `null` (the fetch failed), for a text
      `readBackup` refuses (one that is not JSON and one of version 2 in the test) and for a file with no
      words. Red today: no `offerOf`.
      Test: `C08.15:`
      Plan: N22 "When the phone has no progress, the page offers to load the file from the site."
      Evidence: `grep -c "C08.15:" tests/offer.test.js` (#98); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #98: AssertionError [ERR_ASSERTION]: no offerOf (#98).
      broken: offerOf offers a file with no words (C08.15) → AssertionError [ERR_ASSERTION]: a file with no words is an offer (#98)
      broken: offerOf drops the saved day (C08.15) → AssertionError [ERR_ASSERTION]: offerOf does not give the saved day and progress of a file with a word (#98)
- [x] C08.16 **new** — `loadOffer` on Today, with `data.offer` and either progress with no words or the
      problem `The saved progress cannot be read.`, calls `save` once with the offer's progress and gives
      `{ screen: "today", topic: "", message: "", progress }` holding it, its settings included and the
      `problem` gone. When it is not saved the state stays as it was, with C04.6's message. With no
      offer, with a word in the progress, on another screen or with the newer version's problem, it gives
      the state back and never calls `save`. Red today: `act` knows no `loadOffer`.
      Test: `C08.16:`
      Replaces: C06.8 — was: `replace` saves the progress of a picked backup file, over progress with words too
      Plan: N17 "The maintainer puts a downloaded file back from VS Code, not by picking it on the phone"; P27 "the maintainer puts a downloaded file back from the repository"
      Evidence: `grep -c "C08.16:" tests/offer.test.js` (#98); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #98: AssertionError [ERR_ASSERTION]: loadOffer over progress with no words did not save once (#98).
      broken: loadOffer on another screen (C08.16) → AssertionError [ERR_ASSERTION]: loadOffer given back another screen changed the state (#98)
      broken: loadOffer over the newer version (C08.16) → AssertionError [ERR_ASSERTION]: loadOffer given back the newer version changed the state (#98)
      broken: loadOffer over words (C08.16) → AssertionError [ERR_ASSERTION]: loadOffer given back a word in the progress saved (#98)
      broken: loadOffer ignores a refused save (C08.16) → AssertionError [ERR_ASSERTION]: a refused save of the offer did not keep Today with the message (#98)
      broken: act knows no loadOffer (C08.16) → AssertionError [ERR_ASSERTION]: loadOffer over progress with no words did not save once (#98)
- [x] C08.17 **new** — With `data.offer` and progress that has no words, Today shows the three texts of
      "The offer", in that order and before `Start repeating`: the number of entries under `words` in the
      offer's progress as `1 word` / `2 words`, its `saved` day, and the button with
      `data-to="loadOffer"`. A setting saved before any word is started leaves the offer there. With a
      word in the progress, or with no offer, Today has none of the three. Red today: no offer is shown.
      Test: `C08.17:`
      Replaces: C06.9 — was: the Backup screen says what a picked file and this phone hold, with `Replace my progress` and `Keep what I have`
      Plan: N22 "When the phone has no progress, the page offers to load the file from the site."; P27 "loading one shows what it holds before it replaces anything"
      Evidence: `grep -c "C08.17:" tests/offer-view.test.js` (#99); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #99: AssertionError [ERR_ASSERTION]: no offer is shown (#99).
      broken: the offer shows over words (C08.17) → AssertionError [ERR_ASSERTION]: with a word, the offer is on Today: the first text (#99)
      broken: the offer counts two words always (C08.17) → AssertionError [ERR_ASSERTION]: the offer of one word does not say so (#99)
      broken: the offer drops its saved day (C08.17) → AssertionError [ERR_ASSERTION]: the offer does not say its two words and its saved day (#99)
      broken: offerView reads the page (C06.12, C01.5) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#102)
      broken: offer-view.js imports by an absolute path (C06.12, C01.15) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#102)
- [x] C08.18 **new** — Today says `Your progress is only on this phone.` and has a button
      `Download my progress` (`data-to="saveBackup"`, which `main.js` answers with C06.5's file) when the
      progress has a word, and neither when it has none or cannot be read. Red today: Today has neither.
      Test: `C08.18:`
      Plan: N16 "A button on the Today screen downloads the progress as one file."; P26 "a button on the Today screen downloads the progress as one file"
      Evidence: `grep -c "C08.18:" tests/offer-view.test.js` (#99); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #99: AssertionError [ERR_ASSERTION]: with a word Today has neither: no Your progress is only on this phone. (#99).
      broken: the download shows with no word (C08.18) → AssertionError [ERR_ASSERTION]: with no word has the sentence (#99)
      broken: Download my progress goes to backup (C08.18) → AssertionError [ERR_ASSERTION]: with a word Today has no Download my progress button (#99)
- [x] C08.19 **new** — With each of the two problems, Today shows the sentence, the `message` and what
      its row of the table under "The screens, exactly" lists, in that order, the warning before every
      button that replaces what is saved, and no `data-to="start"`:
      `Download what is saved` has `data-to="saveUnreadable"`, `Remove it and start again` has
      `data-to="restart"`. `restart` with `The saved progress cannot be read.` calls `save` once with the
      progress `readProgress(null)` gives and opens Today on it, the `problem` gone; when it is not saved
      the state stays, with C04.6's message. With the newer version's problem, or with none, `restart`
      gives the state back and never calls `save`. Red today: Today shows the sentence alone.
      Test: `C08.19:`
      Replaces: C06.10 — was: the Backup screen shows the sentence and the file field, and a picked file can replace the unreadable progress
      Plan: P18 "progress is never dropped silently"
      Evidence: `grep -c "C08.19:" tests/offer-view.test.js` (#99); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #99: AssertionError [ERR_ASSERTION]: Today shows the sentence alone: no Download what is saved (#99).
      broken: restart off Today (C08.19) → AssertionError [ERR_ASSERTION]: restart changed Maps with unreadable progress (#99)
      broken: restart over the newer version (C08.19) → AssertionError [ERR_ASSERTION]: restart changed the newer version (#99)
      broken: restart ignores a refused save (C08.19) → AssertionError [ERR_ASSERTION]: a save that answers false changed the state (#99)
      broken: act knows no restart (C08.19) → AssertionError [ERR_ASSERTION]: restart does not open Today on a new progress (#99)
      broken: the unreadable Today drops the message (C08.19) → AssertionError [ERR_ASSERTION]: no the message (#99)
      broken: the unreadable Today draws an empty message (C08.19) → AssertionError [ERR_ASSERTION]: the unreadable Today draws an empty message (#99)
      broken: the unreadable Today offers no offer (C08.19) → AssertionError [ERR_ASSERTION]: no the first offer text (#99)
      broken: the unreadable Today offers Start (C04.13) → AssertionError [ERR_ASSERTION]: for not json the page offers Start (#99)
- [x] C08.20 **new** — The next group and the offer are each on a white panel. The words to repeat with
      their button, and a card's word on the front in both languages and on the back, are in a sign, blue
      with white text and a white line. `Start repeating`, `Turn` and `Next word` are orange, and no
      other button is. Red today: the offer has no panel.
      Test: `C08.20:`
      Replaces: S-mockup-look.1, S-mockup-look.2, S-mockup-look.6 — was: the same looks, with a pair's sentence on blue, `Next` and `Replace my progress` orange, and the ready pairs and a picked backup on panels
      Plan: none — how the page looks is the mockups', and `plan.md` commits to no colour
      Evidence: `grep -c "C08.20:" tests/mockup-look.test.js` (#99); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #99: AssertionError [ERR_ASSERTION]: the offer has no panel (#99).
      broken: the offer has no panel (C08.20) → AssertionError [ERR_ASSERTION]: the offer has no panel (#99)
      broken: the words to repeat lose their sign (C08.20) → AssertionError [ERR_ASSERTION]: Today has no sign (#99)
      broken: Compare them is orange (C08.20) → AssertionError [ERR_ASSERTION]: more is orange (#99)
      broken: the offer's button is orange (C08.20) → AssertionError [ERR_ASSERTION]: more is orange (#99)
- [x] C08.21 **new** — The tabs are `Today`, `Maps` and `Words`, the open one marked
      `aria-current="page"`: `Today` on `today` and `done`, `Maps` on `maps`, `group` and `word`, `Words`
      on `words`; a card has none. `pageView(state, data, day)` ends with the screen's own view:
      `todayView(state, data, day)` on `today`, with the `day` it was given, `wordsView(state, data, day)`
      on `words`, `doneView` on `done`, and `mapsView`, `groupView` and `wordView` on theirs; on a card it
      is `cardView` alone. The page opens on `Today`. Red today: there are `Pairs` and `Backup` tabs.
      Test: `C08.21:`
      Replaces: C07.11 — was: five tabs, with `Pairs` and `Backup`, and a drill's `pairView` alone
      Plan: P32 "The Words screen"; P26 "the Backup tab goes"; N05 "dropped with the pair drill"
      Evidence: `grep -c "C08.21:" tests/page.test.js` (#102); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #102: AssertionError [ERR_ASSERTION]: the tabs are not Today, Maps and Words (#102).
      broken: a Pairs tab comes back (C08.21) → AssertionError [ERR_ASSERTION]: the tabs are not Today, Maps and Words (#102)
      broken: the Words tab goes to maps (C08.21) → AssertionError [ERR_ASSERTION]: the Words tab does not go to words (#102)
      broken: the Words screen marks no tab (C08.21) → AssertionError [ERR_ASSERTION]: on words aria-current is not on Words alone (#102)
      broken: the Words screen draws the maps (C08.21) → AssertionError [ERR_ASSERTION]: on words the page ends with the maps view (#102)
      broken: the Words screen counts a fixed day (C08.21) → AssertionError [ERR_ASSERTION]: on words the page does not pass the day 2027-01-09 (#102)
      broken: the Maps tab goes to practise (C04.13) → AssertionError [ERR_ASSERTION]: for not json the Maps tab does not go to maps (#102)
      broken: the page has no Words tab (C08.21) → AssertionError [ERR_ASSERTION]: the tabs are not Today, Maps and Words (#102)
- [x] C08.22 **new** — `{ to: "backup" }` gives the state back from Today, with a problem and without, and
      no file of `app/` holds `type="file"`. (Already true off the Backup screen: `pickBackup`, `keep` and
      `replace` give the state back and never call `save`.) Red today: `backup` opens the Backup screen.
      Test: `C08.22:`
      Replaces: C06.7 — was: `backup` opens the Backup screen, `pickBackup` reads a picked file there and `keep` drops it
      Plan: P27 "the field that loads a file goes"
      Evidence: `grep -c "C08.22:" tests/backup.test.js` (#102); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #102: AssertionError [ERR_ASSERTION]: backup does not give the state back from Today (#102).
      broken: backup opens the Backup screen (C08.22) → AssertionError [ERR_ASSERTION]: backup does not give the state back from Today (#102)
      broken: a file field is back in app/ (C08.22) → AssertionError [ERR_ASSERTION]: a file of app/ holds a file field (#102)
- [x] C08.23 **new** — With a pair the drill would have had ready, and with a pair that has no
      `Sentence`, `compare`, `pairs` and `both` give the state back and never call `save`, and
      `app/schedule.js` and `app/views.js` export no `pairKey`, `readyPairs`, `answerPair`, `rightForm`, `pairView`,
      `pairsView` or `bothView`. (Already true off the drill: `choose` and `nextPair` give the state
      back.) Red today: `compare` starts the drill.
      Test: `C08.23:`
      Replaces: C02.9, C02.10, C05.3, C05.4, C05.5, C05.6, C06.15 — was: the pairs that are ready, their boxes, the drill, its answer, the Pairs screens, and a pair that left the word file during the drill
      Plan: N05 "dropped with the pair drill"; N06 "dropped with the pair drill"; N12 "dropped with the pair drill"; N13 "dropped with the pair drill"
      Evidence: `grep -c "C08.23:" tests/drill-gone.test.js` (#105); `npm test` → `# pass 110`, `# fail 0` on the close's branch; seen red first on `main`'s code before #105: AssertionError [ERR_ASSERTION]: compare does not give the state back from Today (#105).
      broken: compare starts the drill again (C08.23) → AssertionError [ERR_ASSERTION]: compare does not give the state back from Today (#105)
      broken: pairs opens the Pairs screen again (C08.23) → AssertionError [ERR_ASSERTION]: pairs does not give the state back from Today (#105)
      broken: schedule.js exports pairKey again (C08.23) → AssertionError [ERR_ASSERTION]: app/schedule.js exports pairKey (#105)
      broken: views.js exports pairView again (C08.23) → AssertionError [ERR_ASSERTION]: app/views.js exports pairView (#105)

## The 40 days

Words `a` to `f` in the file's order; groups G1: `b`, `a`; G2: `c`, `d`; `e` and `f` in no group,
`f` learned before `e`. First day 2026-12-27. Each day the user answers every word to repeat and then
as many new words as they like: three on day 1, none on day 2, one on day 3, none on day 4, two on
day 5. Every answer is "knew it" but the one marked `*`. A session is the words answered followed by
those not reached.

| Day | Date | Answered | Not reached | Day | Date | Answered |
|---:|---|---|---|---:|---|---|
| 1 | 2026-12-27 | b a c | d f e | 13 | 2027-01-08 | a |
| 2 | 2026-12-28 | a b c | d f e | 14 | 2027-01-09 | d |
| 3 | 2026-12-29 | d | f e | 16 | 2027-01-11 | a e f |
| 4 | 2026-12-30 | d | f e | 23 | 2027-01-18 | a |
| 5 | 2026-12-31 | a b c f e | | 26 | 2027-01-21 | b c |
| 6 | 2027-01-01 | e f | | 28 | 2027-01-23 | d |
| 7 | 2027-01-02 | d | | 30 | 2027-01-25 | e f |
| 9 | 2027-01-04 | e f | | 37 | 2027-02-01 | a |
| 12 | 2027-01-07 | a* b c | | | | |

After day 40 every word is in box 5: `a` due 2027-03-03, `b` and `c` 02-20, `d` 02-22, `e` and `f` 02-24.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 23); do grep -rq "C08\.$i:" tests || { echo "no test is titled C08.$i:"; exit 1; }; done
```

By hand, on the phone (the maintainer): a session gives new words until Stop; and after the progress is
downloaded, committed as `progress/progress.json` and published, and the site's data cleared, the page
offers it, and once loaded Today shows the counts it showed before. In a desktop browser: with the text
`x` stored under `woordjes` and the page opened again, `Download what is saved` gives a file holding `x`.

## Notes
- **What each commitment that changed rests on now.** N05, N06: C08.23 (N05 also C08.21). N12, N13:
  C05.1 and C05.2, which check the two columns the plan keeps, and C08.23. N14: C08.6 and C08.7. P14,
  P15: C08.8 (P15 also C08.9). P16: C08.10. P24: C08.11. P26: C06.5, C08.18 and C08.21. P27: C06.6,
  C08.16, C08.17 and C08.22. N15: C08.5 and C08.8; N16: C08.18; N17: C08.14 and C08.16; N18: C08.12;
  N19: C08.3; N20: C08.1; N21: C08.13; N22: C08.15 and C08.17.
- **C07.11, not C06.11.** Day 7 replaced C06.11 with C07.11, so C07.11 is the one in force, and C08.21
  replaces it.
- **Decided here:** the words of the offer and of the unreadable progress, the place line, and
  `5 new words started today`. The maintainer reads them in the spec's PR.
- **What each track removes.** A criterion's old test goes in the track that lands its replacement,
  except where the old code stays longer: C06.8, C06.9, C06.10 and the Backup half of S-mockup-look.6
  go with the Backup screen in Track F, and S-mockup-look.1's `.sentence` and .2's `.replace` leave
  C08.20's test out of account until the style goes (Tracks F and G). `tests/backup.test.js` keeps
  C06.5's and C06.6's tests.
- **Breaks to retire (H05.2).** CI replays the breaks of a replaced criterion until this Day's close
  ticks the replacement, so each track pins with `break.py --retire` those whose find it removes, and
  re-records those of a criterion still in force: C05.13's `new Date()` in `today` (Track A), both of
  C06.12's, in `app/backup-view.js` (Track F), C04.13's `data-to="maps"` in the tabs (Track F) and its
  problem return in `todayView` (Track E) among them. Track C re-records C08.3's `neighbours` break,
  since it adds `note` to that line.
- **Tests of criteria still in force that a track edits.** Only what the change makes wrong; what they
  expect of the rules stays.
  - Track 0 deletes the tests of C05.15 and C06.2.
  - Track A: C04.4's whole card state gains `due`; C05.11's place line; `today()`'s `fresh` and `ready`
    in the tests of C06.1, C06.3, C06.4 and C05.8 (C05.8 is replaced in Track B); the ready pairs'
    panel in S-mockup-look.6.
  - Track B: `newPerDay` handed to `session` in the tests of C02.7, C04.4, C04.7, C06.1, C06.3 and
    C06.4, and the word lists of those that count on it to end a session.
  - Track D: C07.2's test takes the files of the folder for the list; it leaves out
    `progress/progress.json` as it does `sw.js`.
  - Track G: `tests/new-word-file.test.js`, `tests/page.test.js` and `tests/today-views.test.js` import
    `pairKey`, `readyPairs` or `rightForm` by name, and one missing export fails the whole file.
- **Between Tracks A and B** Today counts every word not started while a session still stops at the
  daily number: after it, `Start repeating` leads to `Nothing to practise today.` until B merges.
- **The offer is gone once a word is started.** An owner who starts practising before loading has to
  clear the site's data to see it again. A load over progress with words would need a choice between
  two, which this Day leaves out.
- **Storage the browser blocks** reads as `The saved progress cannot be read.` `restart` and `loadOffer`
  then say `Not saved. The phone refused to store it.`, and `Download what is saved` does nothing.
- **What only the By hand lines check:** `main.js`'s fetch, its second draw and its two downloads. No
  test runs `main.js`; C01.15's test holds that the fetched path is on the site.
- **Assumed** — a request `sw.js` does not answer goes to the network, and `cache: "no-store"` passes the
  browser's own cache: not run: Track E, in a desktop browser on a local server, before its PR.
- **Assumed** — the phone's browser saves a file the page makes, from the home screen too: not run since
  Day 6: the maintainer, in the By hand lines.
- **Spec written and audited.** The plan-auditor read Phase 3 first: no plan change, 10 findings, taken
  up while writing. The spec-auditor then made 9 findings, all fixed before any code: D08.1–D08.9.
- **Defect** D08.1 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  four tracks lower the test count, which a required check refuses, and no pull request lifted the rule.
- **Defect** D08.2 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  Track A breaks tests of criteria in force that the spec gave to Track B, or to no track.
- **Defect** D08.3 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  Track D breaks C07.2's test, which was not named.
- **Defect** D08.4 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  C08.7 left the `message` out of Today with a `problem`, and C08.19 shows it.
- **Defect** D08.5 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  the 40 days said two answers are marked `*`; the table marks one.
- **Defect** D08.6 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  loading the offer over unreadable progress came with no warning that it removes what is saved.
- **Defect** D08.7 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  `Download what is saved` had no file name and nothing that checks it.
- **Defect** D08.8 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  C08.20 let `Stop` or `Knew it` be orange, which S-mockup-look.2 refuses.
- **Defect** D08.9 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  the Notes missed three breaks and three test files, and did not say whether `pairKey` goes.
- **Hand-off** H08.1 → the maintainer: committing a real progress file. Save the download as
  `progress/progress.json` over the one there, on a branch `docs/<slug>` (`main` takes no direct push),
  and open a pull request; the page offers it once that merge has published.

- **The close.** All 23 criteria ticked: 19 `new`, each seen red on `main`'s code before its track,
  and four `hold`, C08.1 to C08.4, passing on `main` before Track A and after each track. The 83
  `broken:` lines were copied by a script from `specs/breaks/day-08.json`, which the tracks wrote
  with `break.py --record`; each ends with the PR whose merge added its entry, and
  `break-lines.py --spec` agrees on all 83. Four name an earlier criterion still in force and stand
  under the criterion whose track recorded them again: C04.13's two under C08.19 (#99) and C08.21
  (#102), C06.12's two on `app/offer-view.js` under C08.17 (#102). Verify, run on the close's branch
  after `npm ci`: `npm test` 110 pass, 0 fail; `check-words.js` 636 words, 70 groups, 121 links;
  every `C08.N:` title of the loop found; `dashboard/config.json` holds `test_count` again (#105).
- **By hand: not yet seen.** The two checks on the phone (a session gives new words until Stop; the
  download committed as `progress/progress.json`, published, the site's data cleared, the offer
  loaded and Today's counts as before) and the desktop browser's `Download what is saved` are the
  maintainer's, and this unwatched session cannot report them. Nor were the two Assumed lines: no
  session had a desktop browser (#99 records it) or a phone. `main.js`'s fetch of the offer, its
  second draw and its two downloads have no test; Phase 3's "Done when" rests on these lines too.
- **Departures in the tracks.** #85 recorded two breaks more than the spec named (C08.4's topic,
  C08.3's card back) and retired three of C05.15's and C06.2's. #86, an area PR, lifted the test
  count from `main` as the spec planned; #105 put it back. #93 left C05.13's clock break as it was,
  where the Notes said to re-record it: its find and its test are unchanged. #94 edited C08.7's test,
  which the Notes did not name for Track B, and left C06.1, C06.3 and C06.4 unedited, which they did
  name (D08.30). #102 passed 400 changed lines (518) with an `Oversized:` line, where the spec
  expected only Track G to (1,142 changed). #105 found the imports the Notes gave it already gone
  (Tracks A and F took them), and reverted its edit of `app/main.js` (D08.77).
- **Local checks.** On #85, #93 and #105, `pre-push.py` failed "Every service is wired into compose and
  Prometheus" (7 tests of `tooling/tests/gates/test_service_wiring.py`) on `main` as on the branch,
  and the style check on a CRLF checkout (#85, #99). CI passed both on each PR.
- **Defect** D08.10 — found: track-reviewer · at: Track 0 brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief did not say where in `tests/views.test.js` C08.3 goes; at the end it would have changed the report of a Day 3 break that runs the whole file.
- **Defect** D08.11 — found: track-reviewer · at: Track 0 brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief removed the tests of C05.15 and C06.2 and gave their three recorded breaks to nobody; they would have run no test.
- **Defect** D08.12 — found: track-reviewer · at: Track 0 diff · cause: process · made: Day 08 · catchable: track-reviewer · In C08.3 a box missing from the group map and from a word map failed with the same message, and so did both cards; each message now names its view.
- **Defect** D08.13 — found: track-reviewer · at: Track 0 diff · cause: process · made: Day 08 · catchable: track-reviewer · This description's draft said no test held the Pairs half of the two removed tests; C05.4's and C02.9's hold two parts of it.
- **Defect** D08.14 — found: track-reviewer · at: Track A brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief put `due` between `at: 0` and `side` in the card state, removing the find of C04.4's recorded break.
- **Defect** D08.15 — found: track-reviewer · at: Track A brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief kept `newPerDay` 2 in C08.7's fixture with two words started that day, so `start` on the Huis row would give the done screen before Track B.
- **Defect** D08.16 — found: track-reviewer · at: Track A brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief left the 13 breaks of the deleted tests, and S-mockup-look.1's, to no one, and named one of the two lines C04.13's break finds.
- **Defect** D08.17 — found: track-reviewer · at: Track A brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief left two head comments stale and two test files that call `today` and `todayView` out of its runs.
- **Defect** D08.18 — found: track-reviewer · at: Track A diff · cause: process · made: Day 08 · catchable: track-reviewer · No fixture had nothing to repeat and nothing started with words not started, so `Start repeating` counted on the words started today passed every test.
- **Defect** D08.19 — found: track-reviewer · at: Track A diff · cause: process · made: Day 08 · catchable: track-reviewer · The `New words a day` input's checks were removed with C05.10's test though the input stays until Track B.
- **Defect** D08.20 — found: track-reviewer · at: Track A diff · cause: process · made: Day 08 · catchable: track-reviewer · The draft of this description said 120 tests (6 removed); there are 121 (5 removed).
- **Defect** D08.21 — found: track-reviewer · at: Track A diff · cause: process · made: Day 08 · catchable: track-reviewer · S-mockup-look.6's title still named the ready pairs after their assertion was removed.
- **Defect** D08.22 — found: review · at: Track A PR · cause: process · made: Day 08 · catchable: review · This description said 12 files; the diff changes 13 (2 app files, 6 test files, 5 break records). The count was written, not taken from `git diff --numstat`.
- **Defect** D08.23 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · Every seen-red `--expect` of the brief was a phrase of its test's title, which the spec reporter prints, so it matched a red for any reason.
- **Defect** D08.24 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · C08.9's `--expect` phrase was only in the Huis assertion, but the Werk assertion, earlier, fails first on main.
- **Defect** D08.25 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief removed one line of C08.7's check of the input, leaving the other five to fail.
- **Defect** D08.26 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · C02.7's break "a progress with no words throws" found only the `started` line this track removes, and the brief's plan did not re-record it.
- **Defect** D08.27 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · C04.4's break "start deals the back up" recorded a report naming two cards, which the brief changes to three.
- **Defect** D08.28 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief did not say what becomes of C02.7's `{ newPerDay: 3 }` assertion, which would repeat the first.
- **Defect** D08.29 — found: track-reviewer · at: Track B brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief left `main.js`'s comment naming "a number typed in an input".
- **Defect** D08.30 — found: Track B · at: Track B build · cause: spec · made: Day 08 · catchable: auditor · The spec's Notes name C06.1, C06.3 and C06.4 as tests Track B edits; none hands `newPerDay` to `session`, and they pass unchanged. They do not name C08.7's test, which this track has to edit.
- **Defect** D08.31 — found: track-reviewer · at: Track B diff · cause: process · made: Day 08 · catchable: track-reviewer · The draft's `Oversized:` line said 220 deleted test lines; no count gives that, the test files lose 230.
- **Defect** D08.32 — found: track-reviewer · at: Track B diff · cause: process · made: Day 08 · catchable: track-reviewer · No recorded break failed C08.9's test of Today's counts or C08.11's test of a refused save: the C05.8 and C05.9 breaks that did were retired and not recorded again.
- **Defect** D08.33 — found: track-reviewer · at: Track B diff · cause: process · made: Day 08 · catchable: track-reviewer · The 40 days' comment said `newOn` holds the day `a` is missed, and the every-topic start message named a topic.
- **Defect** D08.34 — found: CI · at: Track B PR · cause: process · made: Day 08 · catchable: review · Re-recording C04.4's break changed its report to three cards, and Day 4's spec still quoted two in its `broken:` line; "A track's breaks replay" failed on it until that line was changed (`specs/day-04-the-cards.md`).
- **Defect** D08.35 — found: track-reviewer · at: Track C brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's `exampleIn` wrote `${escape(example)}` a second time in `app/views.js`, so C04.17's break would have stopped applying.
- **Defect** D08.36 — found: track-reviewer · at: Track C brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's `.box .example` rule also matched the word map's own box, which is out of scope.
- **Defect** D08.37 — found: track-reviewer · at: Track C brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's `prettier --check` failed on this CRLF tree before any change, so eslint would never have run.
- **Defect** D08.38 — found: track-reviewer · at: Track C brief · cause: spec · made: Day 08 · catchable: auditor · The spec's Notes did not name C03.3's two breaks, whose test Track C removes and which would no longer fail.
- **Defect** D08.39 — found: track-reviewer · at: Track C brief · cause: spec · made: Day 08 · catchable: auditor · The spec's Notes did not name C03.6's whole-file break, whose report the new C08.12 test changes.
- **Defect** D08.40 — found: track-reviewer · at: Track C brief · cause: process · made: Day 08 · catchable: track-reviewer · One seen-red run over two test files with an alternation in `--expect` would have passed with one half red for another reason.
- **Defect** D08.41 — found: Track C · at: Track C · cause: process · made: Day 08 · catchable: track-reviewer · The brief's two style rules put `index.html` at 407 lines, over the 400-line limit; the implementer reported it, and one line in existing rules replaced them.
- **Defect** D08.42 — found: track-reviewer · at: Track C diff · cause: process · made: Day 08 · catchable: track-reviewer · The example span in a group map's box took the Dutch word's bold font (`.box > span[lang="nl"]`), and the draft said it took the box's small text.
- **Defect** D08.43 — found: track-reviewer · at: Track C diff · cause: process · made: Day 08 · catchable: track-reviewer · C08.12's and C08.13's escaping checks came after the first failing assertion, and C08.12 checked `lang` only together with the text, so five breaks would have reported two messages.
- **Defect** D08.44 — found: track-reviewer · at: Track C diff · cause: process · made: Day 08 · catchable: track-reviewer · No test drew a group word the list does not hold, so the `?.` of `exampleIn` was seen by no check.
- **Defect** D08.45 — found: review · at: Track C breaks · cause: process · made: Day 08 · catchable: review · The first break of a word the list does not hold reported a line of Node's stack, not an assertion; it was dropped from the manifest and replaced by one that fails an assertion.
- **Defect** D08.46 — found: track-reviewer · at: Track D brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's format check named `.prettierignore` and the ignored `progress/`, so it exited 2 whatever the code was.
- **Defect** D08.47 — found: track-reviewer · at: Track D brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief deleted C07.1's test without saying that Day 7's two C07.1 breaks run it, and would then match no test.
- **Defect** D08.48 — found: track-reviewer · at: Track D brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's `loadOffer` repeated `if (!stored(save, progress))`, the find of Day 6's C06.8 break, which break.py refuses when it is not unique.
- **Defect** D08.49 — found: review · at: Track D breaks · cause: process · made: Day 08 · catchable: review · The first break of the list named `committed`, declared after the list, so it reported a startup error ("site.js refused --version") and not the list check; it was dropped and recorded again with the literal path.
- **Defect** D08.50 — found: review · at: Track D breaks · cause: process · made: Day 08 · catchable: review · The break "offerOf reads a refused text" reported a line of Node's stack, not an assertion; it was dropped from the manifest.
- **Defect** D08.51 — found: review · at: Track D diff · cause: process · made: Day 08 · catchable: review · The main session's edit of the C08.16 test wrote LF lines into a CRLF working file; the local format check showed it before the commit.
- **Defect** D08.52 — found: track-reviewer · at: Track E brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief rewrote `todayView`'s return list without saying it removes C08.11's break find `boxes, notStarted, setting]`.
- **Defect** D08.53 — found: track-reviewer · at: Track E brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief replaced `todayView`'s problem return without naming C04.13's Day 5 break, which the spec's Notes give to Track E to record again.
- **Defect** D08.54 — found: track-reviewer · at: Track E brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief deleted S-mockup-look.1's and .2's tests without retiring their two breaks, whose commands would then match no test.
- **Defect** D08.55 — found: track-reviewer · at: Track E brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's C08.17 cases could be read as three runs with a word and no offer, never testing a word with an offer.
- **Defect** D08.56 — found: track-reviewer · at: Track E brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's test run left out six files that read what the track changes (C01.5's scan of `app/` among them).
- **Defect** D08.57 — found: track-reviewer · at: Track E brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief named as a break find a text no break has, and one its own C08.20 test adds.
- **Defect** D08.58 — found: review · at: Track E diff · cause: process · made: Day 08 · catchable: review · The brief's three new selectors in `index.html` made it 402 lines, over the 400 of the size gate; they became one class, `.wide`.
- **Defect** D08.59 — found: track-reviewer · at: Track E diff · cause: process · made: Day 08 · catchable: track-reviewer · No test saw `restart`'s check of the screen, or `unreadableView`'s check of an empty message; C08.19 now asks both.
- **Defect** D08.60 — found: track-reviewer · at: Track E diff · cause: process · made: Day 08 · catchable: track-reviewer · Five failure messages of `tests/offer-view.test.js` named more than they checked, or the same text for two cases; one assertion could never fail. Reworded, labelled per case, and the dead one removed.
- **Defect** D08.61 — found: track-reviewer · at: Track E diff · cause: process · made: Day 08 · catchable: track-reviewer · The PR body called `saveUnreadable` a press; `main.js` answers it before `act`.
- **Defect** D08.62 — found: CI · at: Track E PR · cause: process · made: Day 08 · catchable: review · The title said `track E` in capitals; the check wants `Day NN track X`.
- **Defect** D08.63 — found: CI · at: Track E PR · cause: process · made: Day 08 · catchable: review · S-mockup-look.1's break in Track A's body still ran after its test was deleted; retiring the manifest's entry did not reach the body's.
- **Defect** D08.64 — found: review · at: Track E diff · cause: process · made: Day 08 · catchable: review · The implementer's header comment in `app/main.js` ran a line past 100 columns.
- **Defect** D08.65 — found: review · at: Track E PR · cause: process · made: Day 08 · catchable: review · The fix for D08.63 recorded a second, different break under the name of S-mockup-look.1's retired one, so one name stood for two breaks; it is replaced by the retired entry itself, pinned, in this body.
- **Defect** D08.66 — found: review · at: Track E PR · cause: process · made: Day 08 · catchable: review · The `Oversized:` line gave 415 lines added (the count before D08.65's fix removed one) and 211 lines for `tests/offer-view.test.js` (its length before the restart and empty-message cases): both copied from an earlier count, not taken from the final diff; it now says 414 and 219.
- **Defect** D08.67 — found: track-reviewer · at: Track F brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief planned no breaks: it deleted or rewrote the finds of C06.7–C06.10, C06.12, S-mockup-look.6, C07.11's five and C08.20's orange-button break, none of them pinned.
- **Defect** D08.68 — found: track-reviewer · at: Track F brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief left the comment over `main.js`'s `change` listener, which still spoke of a picked file.
- **Defect** D08.69 — found: track-reviewer · at: Track F brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief gave C08.21's first assertion on one line of 103 columns, over Prettier's 100.
- **Defect** D08.70 — found: review · at: Track F diff · cause: process · made: Day 08 · catchable: review · The implementer's `main.js` header read "for the offer, takes a search", and `act`'s comment ran past 100 columns.
- **Defect** D08.71 — found: track-reviewer · at: Track F diff · cause: process · made: Day 08 · catchable: track-reviewer · C06.12's two breaks were only pinned, where the spec's Notes have them recorded again; they are now recorded on `app/offer-view.js`.
- **Defect** D08.72 — found: track-reviewer · at: Track F diff · cause: process · made: Day 08 · catchable: track-reviewer · Only four of C07.11's five breaks were recorded again under C08.21, and the body said five; "the page has no Words tab (C08.21)" is added.
- **Defect** D08.73 — found: track-reviewer · at: Track F diff · cause: process · made: Day 08 · catchable: track-reviewer · The body did not say why the C08.21 rewrite drops C07.11's assertions on the pair screens, as the spec asks of each track that removes tests or asserts.
- **Defect** D08.74 — found: track-reviewer · at: Track G brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief's `prettier --check` fails on `main` for nine CRLF files, and could have led the implementer to rewrite them. It now uses `--end-of-line auto` and lets `--write` touch only the new test.
- **Defect** D08.75 — found: track-reviewer · at: Track G brief · cause: process · made: Day 08 · catchable: track-reviewer · The brief asked for a full local `npm test`, which CLAUDE.md rules out. It now lists the related files instead, `looks`, `today-look` and `sw` included.
- **Defect** D08.76 — found: track-reviewer · at: Track G diff · cause: process · made: Day 08 · catchable: track-reviewer · The draft body counted 64 changed lines in specs/breaks/ (68), and its related tests left out 9 files that read a changed file; they were run and pass.
- **Defect** D08.77 — found: review · at: Track G PR · cause: process · made: Day 08 · catchable: track-reviewer · The PR removed `actionOf`'s dead `data-form` line from `app/main.js`, which the spec's In scope does not give this track. The PR recorded it as a departure instead of leaving it out. The edit is reverted, and the line is now a hand-off.
- **Defect** D08.78 — found: driver reviewer · cause: implementation · made: Day 08 · catchable: track-reviewer · the README went on saying the count fails a pull request, which the lift makes untrue; the track-reviewer had named it and it was left.
- **Defect** D08.79 — found: track-reviewer · cause: spec · made: Day 08 · catchable: auditor · the spec's "The test count" says `lost-asserts.py` warns of removed tests in between, and it reads no JavaScript test.
- **Defect** D08.80 — found: driver reviewer · at: close · cause: process · made: Day 08 · catchable: self · The close joined D08.79 and Hand-off H08.2 on one line, so the dashboard read no H08.2 and took the hand-off as D08.79's text; the line break is put back. Written after the blind relabel, which did not read it.
- **Defect** D08.81 — found: self · at: close · cause: process · made: Day 08 · catchable: self · The close copied the wrong lines of `close-views.py`'s output into the lab notebook, which lost its `- **Defects:**` line for Day 8; the three lines are copied again. Written after the blind relabel, which did not read it.
- **Defect** D08.82 — found: driver reviewer · at: close · cause: process · made: Day 08 · catchable: self · After D08.80 and D08.81 the close's description still said 79 mistakes and 70 plus two Defect lines, and the notebook said the track-reviewer found 53 of 79; each count is now taken from `close-views.py`'s total. Written after the blind relabel, which did not read it.
- **Hand-off** H08.2 → the next Day that touches `app/main.js`: `actionOf` still reads `data-form`
  (`app/main.js:107`), which no view writes since the drill went (#105, D08.77).
- **Hand-off** H08.3 → the maintainer, for the kit: `tooling/tests/gates/test_service_wiring.py` fails
  7 tests locally in this repository, which has no `services/`; `pre-push.py` reports it on every
  branch (#93, #105).
- **The blind relabel of Phase 3 (Day 8, its only Day).** `relabel.py compare`: stage 58 of 79 agree
  (59 after D08.30's change), cause 53 of 79, made 79 of 79; the rater said `unclear` for 19 stages. Decisions:
  - D08.30 changed: it was tagged `found: auditor · at: Track B`, and #94 found it while building
    Track B, as the rater read; it is now `found: Track B · at: Track B build`, `catchable: auditor`.
  - The 19 `unclear` stages kept: the blind file drops `found:` and `at:`, and the nine audit lines
    (D08.1 to D08.9) and ten of the tracks' say nothing else of when they were found.
  - D08.78 kept `before_merge`: the README line was fixed in #86 before its merge, by the driver's
    reviewer; "it was left" is the track-reviewer's finding the main session read past, not an escape.
  - The 22 lines the rater put under `implementation` where the Day put `process` kept: they are
    faults in a brief, a test's message or a comment caught before the code merged, which this
    repository has tagged `process` since Day 1 (Day 7's relabel read them the same way). D08.78 kept
    `implementation`: the README's text was wrong, not the workflow.
  - D08.37, D08.51 and D08.74 kept `process`: the CRLF checkout is a known trap CLAUDE.md names, and
    each is a brief or a step that did not follow it, where the rater read the machine.

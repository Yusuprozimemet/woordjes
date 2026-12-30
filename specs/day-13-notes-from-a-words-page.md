# Day 13 — Notes from a word's page

**Phase:** 6 · **Depends on:** Day 12 · **Expected PRs:** 5

## Goal
The maintainer finds a word on the Words screen, opens its page with one tap, writes a note there, and goes back
to the same search.

## In scope
- `app/note-presses.js`, new: the rules of the box's presses, moved out of `app/schedule.js` as they are, to make room (Track 0);
  then the word the box is of, a card's or a page's: `typedNote` and `changeNote` read `state.cards` today (Track A).
- `app/schedule.js`: the box's presses on a word's page, what leaving that page saves, and the way back to the Words screen.
- `app/views.js`: the "My notes" box on a word's page.
- `app/words-view.js` and the style of `index.html`: a word's row opens its page.
- `app/main.js`: a word's page is left as it is when the maintainer comes back to the browser.

## Out of scope
- Adding a word or a link in the app — no day; `plan.md`, "What we are not doing". A wish for one is written as a note, and Day 14 reads it.
- From notes to the word list — Day 14.
- The box on a group's map, and a sign there on words that have notes — no day.
- The word list's `Notes`, `Grammar` and the note of a link on a word's page — no day; a card shows them.
- The words under `Missed three times or more` as buttons — no day; each is in the list below too.
- A search that forgives a typing mistake — no day.
- A text typed and not yet saved when the page is closed or loaded again, or left with the browser's own Back — no
  day; it is lost, as on a card.
- The saved format, the merge and the exchange — unchanged: a note written here is a note as Day 12 made it.

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | room in `app/schedule.js`: C13.1, C13.2 |
| A | | the box on a word's page: C13.3–C13.8 |
| B | | from the Words screen and back: C13.9–C13.12 |

Every merge is published to the phone, so each must be fit to use. After Track A a note can be written from the
maps; after Track B from the Words screen too. `app/schedule.js` has 398 lines on `9f131e8` and may hold 400, so
Track 0 comes first.

## The page, exactly

**The state.** A word's page is `{ screen: "word", dutch, progress }`, as today. It may also hold `typed`,
`editing` and `message`, which mean what they mean on a card (Day 12, "The notes, exactly"), and `search`, a text,
when the page was opened from the Words screen. Opening a page sets none of the first three.

**The box's presses** (`typeNote`, `addNote`, `changeNote`, `saveNote`, `deleteNote`, `cancelNote`) do on a word's
page what they do on a card's back, for the word `dutch`. With a `problem` there is no progress to write in: the
page has no box, and each of these presses gives the state back.

**Leaving the page** is a press that opens another screen or another page: `back`, `next`, `word` (a linked word),
`today`, `maps` and `words`.

| At the press | What happens |
|---|---|
| a typed text that is not blank | it becomes a note of the page's word, with the action's `id` and the press's moment |
| an open note the list still holds with a text, whose typed text is neither blank nor `was`, both trimmed | its text is changed, with the press's moment |
| both | one save for both |
| neither | no save, as today |
| the save is refused, or throws | the page stays, with `typed`, `editing` and the message `Not saved. The phone refused to store it.` |
| `go` gives the state back: a word the list has not, or `next` on a word in no group | no save, and `typed` and `editing` stay |

These are the rules `answer` and `stop` have for a card, `keep` among them: the new text of an open note that the
other device deleted meanwhile is dropped, as on a card. The new page starts with empty fields, also when `next`
goes round a group of one word to the same word: that is a new page, and what was typed is saved. For `word` and
`next`, whether the state came back is read from `go`'s answer, since `carry` always makes a new object; `back`,
`maps`, `today` and `words` always leave. `group` and `start` are not in the
list: a word's page has no button for them.

**The box** is the card's, from the same function, after the word's box and before the linked words, or before
`No linked words.`. A message that is not empty follows it, as `<p class="message">`.
`wordView(dutch, data, state)` takes the state as a third argument. Called without it, or with a state that has no
progress, it gives what it gives today, so C03.7's tests stand unedited.

**The row** on the Words screen keeps its `<li class="word-row">` and its four texts. Its Dutch is inside a button:
`<button class="word-open" data-to="word" data-dutch="` + the word + `"><span class="dutch" lang="nl">` + the word +
`</span></button>`, both escaped. The button covers the whole row (`.word-row` is `position: relative`, and
`.word-open::after` has `content: ""`, `position: absolute` and `inset: 0`), so a tap anywhere on the row opens it.
`.word-open` itself has no `position`, or the cover would be the button's size. The row looks as it does today, so
`.word-open` takes back what the style gives every button: `min-height: 0`, `margin: 0`, `padding: 0`, `border: 0`
and `text-align: left`.

**The way back.** `word` pressed on the Words screen puts its `search` in the page's state, the empty text
included. `next` and a linked word carry it along. `back` on a page whose state holds a `search` opens
`{ screen: "words", search }`; on any other page it goes to the group or the maps, as today.

## Tests of earlier Days this changes

- **A literal only,** the criterion as it reads still true: C08.21's test compares the page of a word with
  `views.wordView("de kat", data)` (`tests/page.test.js:194`). Track A passes that row's state as the third argument and edits
  nothing else in the test, which keeps its name.
- **Still in force, not edited:** C03.7, C03.8, C07.8, C07.9, C07.10, Day 12's C12.18 to C12.29, and
  `tests/maps.test.js`, whose words are opened from the maps.
- **Recorded breaks.** Each track counts the finds of the recorded breaks in the files it changed, and lists in its
  PR what it did with each that no longer applies (`specs/README.md`, "A later PR re-records or retires an earlier
  Day's break"). Counted by the spec-auditor on a prototype:
  - Track 0: three of `day-12.json`, C12.18 `typeNote keeps no typed text`, C12.19 `addNote takes an id…` and C12.20
    `saveNote writes an unchanged text…`. Track 0 lists the split of `app/schedule.js` to `app/note-presses.js` in
    `tooling/path-map.json`, which carries them over; one whose find is not there exactly once is recorded again or retired.
    `answer` stays in `app/schedule.js`, with its own `stored`, which Day 4's breaks name.
  - Track A: `wordView reads the page` in `day-03.json`, whose find is the function's first line, and the two of
    `day-10.json` (C10.14, C10.16) on `if (state.screen !== "card" && !typing()) draw();` in `app/main.js`.
    Depending on how it is written, also `day-08.json`'s C08.23 on `return carry(state, go(state, action, data));`
    and `day-03.json`'s `a word data does not hold is shown`, if their finds do not occur exactly once.
  - Track B: none.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").

- [x] C13.1 **new** — `app/note-presses.js` exports `box`, and `app/schedule.js` imports it from there and declares
      none of `box`, `typeNote`, `addNote`, `changeNote`, `saveNote`, `deleteNote` and `cancelNote`. Red today:
      there is no `app/note-presses.js`.
      Test: `C13.1:`
      Plan: none — it makes room under the 400 lines a code file may hold, for the lines Tracks A and B add
      Evidence: `grep -c "C13.1:" tests/note-presses-file.test.js` → 1 (#208); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #208: AssertionError [ERR_ASSERTION]: there is no app/note-presses.js (#208).
      broken: app/note-presses.js exports no box (C13.1) → AssertionError [ERR_ASSERTION]: app/note-presses.js exports no box (#208)
      broken: app/schedule.js declares cancelNote again (C13.1) → AssertionError [ERR_ASSERTION]: app/schedule.js declares cancelNote (#208)
- [x] C13.2 **hold** — The tests of `tests/notes-presses.test.js`, `tests/notes-page.test.js`,
      `tests/session.test.js` and `tests/act.test.js` pass through Track 0 with none edited, and so does C01.5's:
      no file of `app/` but `main.js` reads the clock, the page or the storage. To break, one each:
      `typedNote` in `app/note-presses.js` keeps the text untrimmed; `app/note-presses.js` calls `new Date()`.
      Plan: P03 "No file of `app/` except `main.js` reads the clock, the page or the storage."
      Evidence: `git diff --stat 86e378e 96bb4ae -- tests/notes-presses.test.js tests/notes-page.test.js tests/session.test.js tests/act.test.js tests/words.test.js` prints nothing: Track 0 (#208) edited none; CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`.
      broken: typedNote keeps the text untrimmed (C13.2) → AssertionError [ERR_ASSERTION]: the saved notes hold the typed note at the end (#208)
      broken: app/note-presses.js calls new Date() (C13.2) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#208)
- [x] C13.3 **new** — On a word's page, `typeNote` gives the state with `typed` the text and saves nothing.
      `addNote` with `typed` `"  add: serieus  "`, `id` `n1` and the moment `2027-03-01T10:00:00.000Z` calls `save`
      once with the progress whose `notes` end with `{ id: "n1", word: <the page's word>, text: "add: serieus",
      at: "2027-03-01T10:00:00.000Z" }`, every word and earlier note as it was, and gives the same page with that
      progress, `typed` `""` and `message` `""`. With a blank `typed` it gives the state back and saves nothing. A refused save
      keeps `typed` and the progress and gives the message. The state handed in, frozen, is unchanged. Red today:
      `act` gives the state back for both presses.
      Test: `C13.3:`
      Plan: N55 "box as the back of its card"
      Evidence: `grep -c "C13.3:" tests/page-notes.test.js` → 1 (#211); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #211: AssertionError [ERR_ASSERTION]: act gives the state back for typeNote (#211).
      broken: a word's page writes its notes with no word (C13.3) → AssertionError [ERR_ASSERTION]: addNote does not add the note of the page's word after the earlier notes, the rest as it was (#211)
- [x] C13.4 **new** — On a word's page, `changeNote` whose `note` is the `id` of a note of that word opens it, and with that of a
      marker, of another word's note or of none gives the state back. `saveNote` saves the changed text once with
      the press's moment, `deleteNote` saves the marker once, and `cancelNote` closes the note and saves nothing.
      Red today: `act` gives the state back for `changeNote`.
      Test: `C13.4:`
      Plan: N55 "box as the back of its card"
      Evidence: `grep -c "C13.4:" tests/page-notes.test.js` → 1 (#211); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #211: AssertionError [ERR_ASSERTION]: act gives the state back for changeNote (#211).
      broken: the box's presses only on a card's back (C13.4) → AssertionError [ERR_ASSERTION]: act gives the state back for changeNote (#211)
- [x] C13.5 **new** — Each of `back`, `next`, `word`, `today`, `maps` and `words`, on a word's page with
      `typed` `"later"`, calls `save` once with that note, and gives the screen it gives today, with the new
      progress and with no `typed` and no `editing`. With an open note whose text was changed, that text is in the
      same save; opened and not changed, or with nothing typed, there is no save. When `save` answers `false` or
      throws, the page stays as "Leaving the page" says. `word` with a word the list has not, and `next` on a
      word in no group, save nothing and keep `typed`; `next` on the one word of its group saves the note and gives that
      word's page with no `typed`. Red today: `back` calls no `save`.
      Test: `C13.5:`
      Plan: N57 "What is typed there is saved when the maintainer leaves the page."
      Evidence: `grep -c "C13.5:" tests/page-notes.test.js` → 1 (#211); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #211: AssertionError [ERR_ASSERTION]: back calls no save (#211).
      broken: leaving a word's page drops a changed open note (C13.5) → AssertionError [ERR_ASSERTION]: back with only an open note changed does not save once (#211)
      broken: a word or next that go gives back saves (C13.5) → AssertionError [ERR_ASSERTION]: a word the list does not have gives another page (#211)
      broken: leaving a word's page saves nothing (C13.5) → AssertionError [ERR_ASSERTION]: back calls no save (#211)
- [x] C13.6 **new** — With a `problem` and `progress` `null`, on a word's page: each of the box's six presses
      gives the state back, `back` opens the group and keeps the problem, nothing throws and nothing is saved;
      and `pageView` shows the word with no `my-notes`. A normal page of the same word, checked beside it, does
      hold `my-notes`. Red today: the normal page holds none.
      Test: `C13.6:`
      Plan: P18 "progress is never dropped silently"
      Evidence: `grep -c "C13.6:" tests/page-notes.test.js` → 1 (#211); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #211: AssertionError [ERR_ASSERTION]: the normal page holds no my-notes (#211).
      broken: a word's page with a problem takes the box's presses (C13.6) → AssertionError [ERR_ASSERTION]: typeNote with a problem gives another page (#211)
- [x] C13.7 **new** — `wordView(dutch, data, state)` shows the box after the word's box and before the linked
      words, and before `No linked words.` for a word with none. It holds the notes of that word that have a text, in the order of their `id`,
      no marker and no other word's note; the new note's field holding `typed`; and the open note as its field with
      `Save`, `Delete` and `Cancel`. For the same word, notes, `typed` and `editing`, the `<section class="my-notes">`
      is the same text as in `cardView`'s back. A message follows the box, escaped, and there is no `message`
      element without one. Called with two arguments it holds no `my-notes`. Red today: the page holds no
      `my-notes`.
      Test: `C13.7:`
      Plan: N55 "box as the back of its card"; P04 "a press is a call of a rule"
      Evidence: `grep -c "C13.7:" tests/page-notes.test.js` → 1 (#211); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #211: AssertionError [ERR_ASSERTION]: the page holds no my-notes (#211).
      broken: the box comes after the linked words (C13.7) → AssertionError [ERR_ASSERTION]: my-notes is not between the word's box and its linked words (#211)
      broken: a word's page message is not escaped (C13.7) → AssertionError [ERR_ASSERTION]: the message does not follow the box, escaped (#211)
- [x] C13.8 **new** — On the faked page, signed in, a word is opened from the maps, a text is typed and `Add note`
      pressed: the storage holds the note with the page's word, `woordjes-login` is saved with `sent` `false` before
      the exchange, the row's copy then holds the note, and the press does not scroll. The word's card, turned,
      shows the note. With a text typed and the page hidden and shown again, `#app` is not drawn again, so the field
      keeps its focus; the Words screen, hidden and shown, is drawn, as today. Red today: the word's page has no
      `Add note`.
      Test: `C13.8:`
      Plan: N55 "box as the back of its card"; N45 "When the word comes back, its notes are shown."
      Evidence: `grep -c "C13.8:" tests/page-notes-faked.test.js` → 1 (#211); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #211: AssertionError [ERR_ASSERTION]: the word's page has no Add note (#211).
      broken: coming back draws a word's page (C13.8) → AssertionError [ERR_ASSERTION]: coming back to a word's page drew over its field (#211)
- [x] C13.9 **new** — Each row of `wordsView` holds one button as "The row" writes it, whose action opens the page
      of the row's word, also for a word `<b>"&`, which is written escaped. The texts of a row are the ones C07.8
      names, in the same order. The style of `index.html` gives `.word-row`, `.word-open` and `.word-open::after`
      what "The row" says, and `.word-open` no `position`. Red today: a row holds no button.
      Test: `C13.9:`
      Plan: N56 "On the Words screen a word opens its page, and Back returns to the same search."
      Evidence: `grep -c "C13.9:" tests/words-page.test.js` → 1 (#214); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #214: AssertionError [ERR_ASSERTION]: a row holds no button (#214).
      broken: a row's button opens nothing (C13.9) → AssertionError [ERR_ASSERTION]: the row of ernstig does not open its word with the button as the spec writes it (#214)
      broken: the row's button sets its own position (C13.9) → AssertionError [ERR_ASSERTION]: the button has a position of its own (#214)
- [x] C13.10 **new** — From `{ screen: "words", search: "ernst" }`, `word` gives the word's page with `search` `"ernst"`,
      and `back` from there gives `{ screen: "words", search: "ernst" }` with the progress. The same with `search`
      `""`. After `next`, and after a linked word, `back` still gives that search. Red today: the
      page's state has no `search`.
      Test: `C13.10:`
      Plan: N56 "On the Words screen a word opens its page, and Back returns to the same search."
      Evidence: `grep -c "C13.10:" tests/words-page.test.js` → 1 (#214); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #214: AssertionError [ERR_ASSERTION]: search "ernst": the word's page has no search (#214).
      broken: a word's page drops the search (C13.10) → AssertionError [ERR_ASSERTION]: search "ernst": the word's page has no search (#214)
- [x] C13.11 **hold** — A word opened from a group or from the maps has no `search` in its state, and `back` gives
      its group, or the maps for a word in no group. To break: `back` opens the Words screen from every page.
      Test: `C13.11:`
      Plan: none — it holds what Day 3 made, beside the new way back
      Evidence: `grep -c "C13.11:" tests/words-page.test.js` → 1 (#214); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`.
      broken: back opens the Words screen from every page (C13.11) → AssertionError [ERR_ASSERTION]: Back is not the group (#214)
- [x] C13.12 **new** — On the faked page, with a word list of the test's own that holds `ernstig`: `Words`, `ernst` typed in the search, the row's button pressed, a text
      typed in the box, `Back` pressed. The storage holds the note on that word, the search field holds `ernst`,
      and the rows are those the search keeps. Red today: the row holds no button to press.
      Test: `C13.12:`
      Plan: N56 "On the Words screen a word opens its page, and Back returns to the same search."; N57 "What is typed there is saved when the maintainer leaves the page."
      Evidence: `grep -c "C13.12:" tests/words-page-faked.test.js` → 1 (#214); CI's "Tests" on `ee685a0` → `ℹ pass 238`, `ℹ fail 0`; seen red first on `main`'s code before #214: AssertionError [ERR_ASSERTION]: the row holds no button to press (#214).
      broken: a word opened from the Words screen keeps no search (C13.12) → AssertionError [ERR_ASSERTION]: the search field does not hold ernst (#214)

## Verify
```bash
npm test
npm ci --no-audit --no-fund && npm run style
python tooling/gates/plan-links.py
```
By hand, by the maintainer, after Track B is published:
1. On the phone, in `Words`, search `ernstig` and tap its row: the page opens, with `My notes`. The row looks as
   it did before, and a tap at its right end opens the page too.
2. Write `add: serieus` and press `Back` without `Add note`: the search still says `ernstig`. Open the word again:
   the note is there.
3. On the computer, open the page, then `Maps`, `Being ill`, `ernstig`: the note is there.

## Notes
- **Proposed with this spec, and the maintainer's to take or change by merging it:**
  - Leaving the page saves what was typed, as an answer does on a card. There is no question first.
  - `Back` returns to the search, also after `Next word` or a linked word.
  - The `Maps` tab stays marked on a word's page, also when it was opened from `Words`: C08.21 says so, and it stays in force.
  - `Back` to the Words screen starts at its top, as every press that opens a screen does. With an empty search the
    place in the list is lost.
  - A text typed and not saved is lost when the page is closed or loaded again (Out of scope).
- **The numbers moved.** "From notes to the word list" was Day 13 in `plan.md` until this Day was put before it, and
  is Day 14 now. Day 12's spec is closed and keeps its words: where it hands something to Day 13, as H12.2 and the
  plan-auditor's item 8 (a command in `app/` would be published) do, it means Day 14.
- **Why a Day and not two short specs.** The maintainer asked for the driver to build it, and the driver takes its
  next step from the Days `plan.md` lists.
- **Defect** D13.1 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  "The row" gave no style for the button itself: with the page's `button` rule the row was 95.4px high in place of 68.6px and its Dutch centred, and no criterion saw it. The track-reviewer found it too.
- **Defect** D13.2 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  "Recorded breaks" named only Track 0's: three that Track A's edits end, in `day-03.json` and `day-10.json`, were missing. The track-reviewer found it too.
- **Defect** D13.3 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  In scope moved the note rules "as they are" and gave Track A no edit of them, though `typedNote` and `changeNote` read `state.cards`, which a word's page has not.
- **Defect** D13.4 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  C13.2's first break named `addNote`; `typedNote` trims the text.
- **Defect** D13.5 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  `specs/README.md` still gave Phase 6 Days 12 and 13 after the plan gave it 14.
- **Defect** D13.6 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  "Leaving the page" did not say what `next` does on a word in no group, or on the one word of its group.
- **Defect** D13.7 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  "Leaving the page" left out that an open note the list no longer holds with a text is not saved.
- **Defect** D13.8 — found: auditor · at: audit · cause: spec · made: Day 13 · catchable: auditor ·
  C13.4 called the field of `changeNote` that names the note `id`; it is `note`.
- **Defect** D13.9 — found: track-reviewer · at: spec-change PR · cause: spec · made: Day 13 · catchable: auditor ·
  the spec had moved breaks recorded again or retired, where a split listed in `tooling/path-map.json` carries them over.
- **Defect** D13.10 — found: track-reviewer · at: spec-change PR · cause: spec · made: Day 13 · catchable: auditor ·
  nothing said that closing or reloading the page loses a text not yet saved.
- **Defect** D13.11 — found: track-reviewer · at: spec-change PR · cause: spec · made: Day 13 · catchable: auditor ·
  C13.10's Red today named `back`, and its first assertion, on the page's `search`, fails before it.
- **Defect** D13.12 — found: self · at: spec-change PR · cause: process · made: Day 13 · catchable: self ·
  the spec was first committed on a `plan/` branch, where "Criteria keep their wording" refuses a new day spec; `pre-push.py` showed it before the push, and the branch was renamed.
- **Defect** D13.13 — found: auditor · at: recheck · cause: spec · made: Day 13 · catchable: auditor ·
  "Leaving the page" read from `go` whether a press leaves, also for `today` and `words`, which `act` handles before
  `go`: read so, a typed note would not be saved on either.
- **Defect** D13.14 — found: track-reviewer · at: Track 0 brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief's C13.1 test looked for `const box` anywhere in `app/schedule.js`, which also matches `answerWord`'s local `const box` at line 28, so the test would have stayed red after the move.
- **Defect** D13.15 — found: track-reviewer · at: Track 0 brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief said "No other file changes" and left out the split in `tooling/path-map.json` that the spec's Recorded breaks require. Without it, CI's check of earlier Days' breaks fails C12.18 to C12.20.
- **Defect** D13.16 — found: track-reviewer · at: Track 0 diff · cause: process · made: Day 13 · catchable: track-reviewer · Two comments moved "as they are" became wrong in their new place: `stored`'s named an `answer` that is no longer in its file, and the one above `onBack` described presses that had moved away. Both were rewritten.
- **Defect** D13.17 — found: track-reviewer · at: Track A brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief gave C13.3's `addNote` the id `n9` while the spec says `n1`, because its fixture already held a note `n1`; followed as the spec says, the test would have been wrong before and after the code. The fixture's notes were renamed and the spec's `n1` kept.
- **Defect** D13.18 — found: track-reviewer · at: Track A brief · cause: process · made: Day 13 · catchable: track-reviewer · C13.8's steps pressed `group` and `word` without the group's name and the word, which `pressOn` does not send; the test would have reached the page without going through the group. The brief now names `Thuis` and `huis`.
- **Defect** D13.19 — found: track-reviewer · at: Track A brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief did not say that leaving the page with a second text typed (C13.8's visibility step) saves it as a second note, so a test counting notes would have gone red for no fault.
- **Defect** D13.20 — found: track-reviewer · at: Track A brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief named only Day 10's breaks for re-recording, by a find that would not have kept them, and missed Day 3's "wordView reads the page".
- **Defect** D13.21 — found: track-reviewer · at: Track A brief · cause: process · made: Day 13 · catchable: track-reviewer · The related tests left out `tests/notes-view.test.js` and `tests/login-gaps.test.js`, which run the view and the visibility line this track changes.
- **Defect** D13.22 — found: track-reviewer · at: Track A diff · cause: process · made: Day 13 · catchable: track-reviewer · No test covered leaving a page with only an open note changed: dropping `|| "editing" in state` from `act`'s guard passed every test. A case was added, and the break "leaving a word's page drops a changed open note (C13.5)" now catches it.
- **Defect** D13.23 — found: track-reviewer · at: Track A diff · cause: process · made: Day 13 · catchable: track-reviewer · C13.3's "every word and earlier note as it was" was checked against an empty `words` and by comparing the saved progress with itself; C13.4's saves compared `notes` only. The progress now holds a word, and each save is compared whole.
- **Defect** D13.24 — found: track-reviewer · at: Track A diff · cause: process · made: Day 13 · catchable: track-reviewer · C13.8's "does not scroll" had no positive control: it passed if the scroll fake was never reached. It now first sees Maps, the group and the word scroll.
- **Defect** D13.25 — found: track-reviewer · at: Track A diff · cause: process · made: Day 13 · catchable: track-reviewer · C13.8's header said every expected note is written out; only the word and text are. The comment was corrected.
- **Defect** D13.26 — found: track-reviewer · at: Track A diff · cause: process · made: Day 13 · catchable: track-reviewer · Several assertion messages were shared by cases (the three notes `changeNote` refuses, a `false` save and a thrown one, Save/Delete/Cancel), so a red did not say which case failed. Each message now names its case.
- **Defect** D13.27 — found: review · at: Track A breaks · cause: process · made: Day 13 · catchable: review · My first C13.5 break removed `delete empty.typed;`, which makes `leave` call itself without end; `break.py` recorded a stack line holding an absolute path as its report. The entry was dropped from the manifest before committing it and replaced by "leaving a word's page saves nothing (C13.5)".
- **Defect** D13.28 — found: track-reviewer · at: Track B brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief named only two recorded finds to keep in `go`; three of Day 3's sit in the branches it rewrote, and a second `next` return would have made `(i + 1) % group.words.length` occur twice, which `break.py` refuses. The brief now names all three.
- **Defect** D13.29 — found: track-reviewer · at: Track B brief · cause: process · made: Day 13 · catchable: track-reviewer · The brief's expected text of the row `<b>"&` was the raw text, where the helper that reads the rows leaves the entities: written as told, C13.9 would have been red for no fault. The brief now writes `&lt;b&gt;&quot;&amp; odd New not started`.
- **Defect** D13.30 — found: self · at: Track B breaks · cause: process · made: Day 13 · catchable: self · I ran and recorded the breaks before sending the diff to the track-reviewer, against CLAUDE.md's order; the read came after, and its findings are D13.31 and D13.32.
- **Defect** D13.31 — found: track-reviewer · at: Track B diff · cause: process · made: Day 13 · catchable: track-reviewer · The draft's `Oversized:` line split the 400 lines as 47 of code and 6 of manifest; they are 46 and 7. Corrected.
- **Defect** D13.32 — found: track-reviewer · at: Track B diff · cause: process · made: Day 13 · catchable: track-reviewer · Two conditions the diff adds are exercised by no test: the screen check in `wordPage` (`["words", "word"].includes(state.screen)`) and `state.screen === "word" &&` in `back`. No other screen holds a text `search` today, and the Words screen offers no Back. They are kept as defensive, and said so under "Where to look".
- **Defect** D13.33 — found: driver reviewer · at: Track B PR · cause: process · made: Day 13 · catchable: self · I checked the earlier Days' breaks by counting their finds, which cannot see a break whose report is the file's length: C12.26's padding gave 514 lines after this track's 13 lines of style, and its replay failed. It is recorded again with 57 lines; the lesson is to replay the breaks on the files a track changes, not only count their finds.
- **Defect** D13.34 — found: driver reviewer · at: Track B PR · cause: process · made: Day 13 · catchable: self · I shortened the re-recorded C12.26 `manifest:` line in this body to `<57 blank lines>` instead of pasting it as `break.py` printed it: replayed from the body, it added no lines and `code-size.py` passed, so CI's replay failed. The line is now the committed entry of `specs/breaks/day-12.json`, written out whole, and replayed from the body it gives `index.html: 501 lines, the limit is 500`.
- **The close put two tags back on the list.** Track B's PR wrote D13.33 and D13.34 as `found: reviewer`, a value off
  the list; both were the driver's reviewer's findings on the open pull request (#214), so the Notes say `found: driver reviewer`.
- **Hand-off** H13.1 → the maintainer: Verify's three steps by hand, on the phone and the computer.
- **Hand-off** H13.2 → the maintainer: `tab-icon.json`'s S-tab-icon.1 cannot be replayed by `break.py`: its
  recorded report is the run's `duration_ms` line, which changes between runs (found in #214, the same on `main`).

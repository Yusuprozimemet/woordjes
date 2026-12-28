# Day 09 — The merge

**Phase:** 4 · **Depends on:** Day 8 · **Expected PRs:** 6

## Goal
Every answer is saved with its moment, and two progresses can be merged into one word by word, the
newest answer winning, with no network and nothing new on the screen.

## In scope
- `app/schedule.js`: `answerWord` and `act` take the moment of the answer and save it with the word.
- `app/main.js`: gives `act` the moment of the press. `actionOf` stops reading `data-form`, which no view
  writes (H08.2).
- `app/progress.js`: version 2 of the saved format; version 1 is still read, and each of its words gets a
  moment from its box.
- `app/sync.js`, new: `mergeProgress`.
- `tests/main.test.js`, new: the first test that runs `main.js`, on a page, a storage and a clock it fakes.

## Out of scope
- The login, Supabase, sending and fetching — Day 10. No file of `app/` imports `sync.js` before it.
- The move to the new address — the maintainer's, after this Day's close (`plan.md`, Phase 4).
- Any change to a screen or to a rule of the boxes, the days or a session.
- Merging the settings, or the pairs saved before Day 8: `plan.md` keeps them with each device.

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | what must stay true of older progress: C09.1, C09.2 |
| A | | each answer has its moment: C09.3–C09.5 |
| B | | version 2 of the saved format: C09.6–C09.11 |
| C | | the merge: C09.12–C09.16 |

A comes before B, since every merge is published to the phone. After A, version 1 text holds words with
a moment, which the page of today reads and keeps (C04.3, "Any other field is kept as it is"). The other
way round, a page that writes version 2 but not the moment of an answer would save new answers under
old moments.

## The saved format, version 2

Version 1, with one more field in each word: `at`, the moment of its last answer.

```json
{"version":2,"words":{"huis":{"box":2,"due":"2027-03-04","misses":1,"started":"2027-02-20","at":"2027-03-01T10:01:30.000Z"}},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}
```

- **`at` is the text `toISOString()` gives:** UTC, with milliseconds and `Z`. All have one length, so the
  later moment is the greater text, and a rule compares two without reading a clock.
- **A word without `at` gets one when it is read,** whatever the version: its due day less its box's
  interval, at `T00:00:00.000Z`. A word that has one keeps it.
- **A pair has no `at`,** and one it might hold is not looked at.
- **`readProgress` always gives version 2,** and `writeProgress` always writes it. Reading saves nothing:
  the phone's text stays version 1 until the next press that saves.
- **A page from before this Day** says `This progress was saved by a newer version of the page.` of
  version 2 when it opens, and then writes nothing over it. That is why the version changes though version 1 would hold the
  field: that page would answer a word and keep its old moment. A page already open when another one saves does
  not look at the storage again, and its next press writes over what is there, as before this Day.

## The merge

`mergeProgress(mine, theirs)` takes two progresses as `readProgress` gives them and gives a third:

- **Words:** each word that either has. When both have it, one entry is taken whole, `started` and
  `misses` included, and nothing is added up. It is the entry with the later `at`; with the same `at`,
  the lower `box`; then the higher `misses`; then the earlier `due`; then the earlier `started`.
- **Everything else,** `pairs` and `settings` among it, is `mine`'s.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [x] C09.1 **hold** — A text saved before Day 9, written out in the test (version 1, a word in each of
      the five boxes, one pair, `newPerDay` 5, `front` `Dutch`), gives through `firstState` every word
      with its `box`, `due`, `misses` and `started`, and Today's five boxes at 1; after one answer,
      `writeProgress` of the progress `save` was given still holds the pair, `newPerDay` 5 and those four
      fields of the other four words. The test compares those four fields and no others. To break, one
      each: `readProgress` refuses a text whose `pairs` is not empty; `writeProgress` writes `pairs: {}`.
      Test: `C09.1:`
      Replaces: C08.1 — was: the same, with no field added to a word
      Plan: N24 "progress and downloaded files from before Day 9 are still read"; N20 "Progress saved before Day 8 is still read, with every word in its box and on its day."; P18 "progress is never dropped silently"
      Evidence: `grep -c "C09.1:" tests/progress.test.js` (#117); `npm test` → `# pass 120`, `# fail 0` on the close's branch: the test passed on `main` before Track A and after each track (#117, #118, #119, #122).
      broken: readProgress refuses a text with pairs (C09.1) → AssertionError [ERR_ASSERTION]: the text saved before Day 9 is read with no problem (#117)
      broken: writeProgress saves no pairs (C09.1) → AssertionError [ERR_ASSERTION]: the saved text still holds the pair as it was (#119)
- [x] C09.2 **hold** — The text of a file downloaded before Day 9, written out in the test (version 1,
      two words, saved 2027-01-02), gives through `readBackup` and through `offerOf` its `saved` day and
      both words with their `box`, `due`, `misses` and `started`. The test compares those four fields and
      no others. To break: `readProgress` refuses version 1.
      Test: `C09.2:`
      Plan: N24 "progress and downloaded files from before Day 9 are still read"
      Evidence: `grep -c "C09.2:" tests/backup.test.js` (#117); `npm test` → `# pass 120`, `# fail 0` on the close's branch: the test passed on `main` before Track A and after each track (#117, #118, #119, #122).
      broken: readProgress refuses version 1 (C09.2) → AssertionError [ERR_ASSERTION]: readBackup reads the file downloaded before Day 9 (#119)
- [x] C09.3 **new** — `answerWord(progress, dutch, knew, day, at)` gives the answered word `at`, for a new
      word and for one that had an older moment, "knew it" and "did not" alike; every other word keeps
      its own. Called without `at`, it gives the answered word no `at`, also when it had one, so an old
      moment never stands for a new answer. `box`, `due`, `misses` and `started` are as without it, and
      the progress handed in is not changed. Red today: the answered word has no `at`.
      Test: `C09.3:`
      Plan: N23 "the newest answer to a word wins"
      Evidence: `grep -c "C09.3:" tests/schedule.test.js` (#118); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #118: AssertionError [ERR_ASSERTION]: the answered word has the moment of the answer (#118).
      broken: an answer without a moment keeps the old one (C09.3) → AssertionError [ERR_ASSERTION]: without a moment the answered word has no at (#118)
      broken: answerWord saves no moment (C09.3) → AssertionError [ERR_ASSERTION]: the answered word has the moment of the answer (#118)
- [x] C09.4 **new** — `act(state, action, data, day, save, at)` with `knew` and with `didNot` on a back
      calls `save` once with the progress in which the word has that `at`, and the next state holds it. Two
      answers of one session given two moments keep each its own. When `save` answers `false`, the state's
      word keeps the moment it had. Red today: the saved word has no `at`.
      Test: `C09.4:`
      Plan: N23 "the newest answer to a word wins"
      Evidence: `grep -c "C09.4:" tests/act.test.js` (#118); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #118: AssertionError [ERR_ASSERTION]: the saved word has the moment of the press (#118).
      broken: act passes no moment to the answer (C09.4) → AssertionError [ERR_ASSERTION]: the saved word has the moment of the press (#118)
- [x] C09.5 **new** — With `main.js` run on a faked page, storage, `fetch` and clock, the session started
      and a card turned at 10:00:00 UTC, then `knew` pressed at 10:01:30: the text in the storage has one
      word, with `at` `2027-03-01T10:01:30.000Z`. A `didNot` on the next card at 10:02:00 gives that word
      `2027-03-01T10:02:00.000Z` and leaves the first as it was. Red today: the saved word has no `at`.
      Test: `C09.5:`
      Plan: N23 "the newest answer to a word wins"; P20 "A press is saved before the next card is shown"
      Evidence: `grep -c "C09.5:" tests/main.test.js` (#118); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #118: AssertionError [ERR_ASSERTION]: the saved word has the moment of the press (#118).
      broken: a press gives act no moment (C09.5) → AssertionError [ERR_ASSERTION]: the saved word has the moment of the press (#118)
- [x] C09.6 **new** — `readProgress(null)` gives version 2, no words, no pairs, `newPerDay` 8 and `front`
      `English`, a new object at each call. Red today: it gives version 1.
      Test: `C09.6:`
      Replaces: C04.1 — was: `readProgress(null)` gives version 1
      Plan: P17 "with a version number in it"
      Evidence: `grep -c "C09.6:" tests/progress.test.js` (#119); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #119: AssertionError [ERR_ASSERTION]: readProgress(null) gives the first progress (#119).
      broken: readProgress(null) gives version 1 (C09.6) → AssertionError [ERR_ASSERTION]: readProgress(null) gives the first progress (#119)
- [x] C09.7 **new** — Progress of version 2 with two words that have an `at`, a pair and changed settings
      comes back equal through `writeProgress` and `readProgress`, and the text holds `"version":2`; so
      does the text `writeProgress` gives for a progress whose `version` is 1. Red today: the text holds
      `"version":1`.
      Test: `C09.7:`
      Replaces: C04.2 — was: the same with version 1, and no `at`
      Plan: P18 "The saved progress carries a version"
      Evidence: `grep -c "C09.7:" tests/progress.test.js` (#119); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #119: AssertionError [ERR_ASSERTION]: writeProgress writes version 2 (#119).
      broken: writeProgress writes version 1 (C09.7) → AssertionError [ERR_ASSERTION]: writeProgress writes version 2 (#119)
- [x] C09.8 **new** — Text that is not JSON, JSON that is not an object, one with no `version`, one whose
      `version` is `"2"`, and each text, of version 1 and of version 2, that breaks one of these gives a
      `problem` and no progress: `words` and `pairs` are objects; `settings` is an object whose `newPerDay`
      is a whole number; every word's and pair's `box` is a whole number from 1 to 5 and its `due` a date
      `YYYY-MM-DD`; a word's `at`, when it has the field, is a text `YYYY-MM-DDTHH:MM:SS.sssZ`. The test
      keeps the texts of C04.3's test but its version 2 one, which is good progress now, and adds for `at`:
      `null`, `5`, `""`, `2027-03-01`,
      `2027-03-01T10:00:00Z` and `2027-03-01T10:00:00.000+01:00`. Version 3 says `This progress was saved by
      a newer version of the page.`; the others say `The saved progress cannot be read.` Any other field is
      kept as it is. Red today: a version 2 text says it was saved by a newer version.
      Test: `C09.8:`
      Replaces: C04.3 — was: version 2 is a newer version, and `at` is a field the check does not know
      Plan: P18 "progress is never dropped silently"
      Evidence: `grep -c "C09.8:" tests/progress.test.js` (#119); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #119: AssertionError [ERR_ASSERTION]: a word's box 9 from version 2: gives the problem and no progress (#119).
      broken: a word's at is not checked (C09.8) → AssertionError [ERR_ASSERTION]: a word's at null from version 2: gives the problem and no progress (#119)
      broken: a moment needs no milliseconds (C09.8) → AssertionError [ERR_ASSERTION]: a word's at without milliseconds or offset from version 2: gives the problem and no progress (#119)
      broken: version 2 is a newer version (C09.8) → AssertionError [ERR_ASSERTION]: a word's box 9 from version 2: gives the problem and no progress (#119)
- [x] C09.9 **new** — A version 1 text with a word in each box, all due 2027-03-31, gives through
      `readProgress` version 2 with these moments, each at `T00:00:00.000Z`: box 1 `2027-03-30`, box 2
      `2027-03-28`, box 3 `2027-03-24`, box 4 `2027-03-17`, box 5 `2027-03-01`. A word of version 1 that has
      an `at` keeps it, and a word of version 2 without one gets it the same way. The pair gets none. Red
      today: no word gets an `at`.
      Test: `C09.9:`
      Plan: N24 "with every word in its box and on its day"; N23 "the newest answer to a word wins"
      Evidence: `grep -c "C09.9:" tests/progress.test.js` (#119); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #119: AssertionError [ERR_ASSERTION]: a word of box 1 has its moment (#119).
      broken: a pair's at is checked as a word's (C09.9) → AssertionError [ERR_ASSERTION]: the version 2 word without a moment is read (#119)
      broken: a moment a day late (C09.9) → AssertionError [ERR_ASSERTION]: a word of box 1 has its moment (#119)
- [x] C09.10 **new** — `backupOf(progress, day)` gives the name `woordjes-<day>.json` and, for progress
      with no words on 2026-12-26, the text
      `{"app":"woordjes","saved":"2026-12-26","progress":{"version":2,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}}`;
      `readBackup` of the text for progress with two words that have an `at` gives the same progress and
      day. Red today: the text holds `"version":1`.
      Test: `C09.10:`
      Replaces: C06.5 — was: the same with version 1 in the file
      Plan: P26 "a button on the Today screen downloads the progress as one file"
      Evidence: `grep -c "C09.10:" tests/backup.test.js` (#119); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #119: AssertionError [ERR_ASSERTION]: backupOf does not give the name and the text of progress with no words (#119).
      broken: backupOf writes version 1 (C09.10) → AssertionError [ERR_ASSERTION]: backupOf does not give the name and the text of progress with no words (#119)
- [x] C09.11 **new** — A file of version 2 with a word is read by `readBackup`, and `offerOf` gives it as
      `{ saved, progress }`; one of version 3 is refused by `readBackup` with `This backup was saved by a
      newer version of the page.` and is no offer. `readBackup` still refuses each other text of C06.6 with
      `This is not a Woordjes backup.`, and `offerOf` still gives `null`, without throwing, for `null`, for a
      text that is not JSON and for a file with no words. Red today: the version 2 file is refused.
      Test: `C09.11:`
      Replaces: C06.6, C08.15 — was: the same, with version 2 as the newer version
      Plan: P27 "one of a later version than the page knows, is refused"; N22 "When the phone has no progress, the page offers to load the file from the site."
      Evidence: `grep -c "C09.11:" tests/backup.test.js`; `grep -c "C09.11:" tests/offer.test.js` (#119); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #119: `tests/backup.test.js`: AssertionError [ERR_ASSERTION]: a file of version 2 with a word is read; `tests/offer.test.js`: AssertionError [ERR_ASSERTION]: offerOf does not give the saved day and progress of a file of version 2 with a word (#119).
      broken: readBackup refuses version 2 (C09.11) → AssertionError [ERR_ASSERTION]: a file of version 2 with a word is read (#119)
      broken: version 3 is not newer (C09.11) → AssertionError [ERR_ASSERTION]: version 3 (#119)
      broken: offerOf refuses version 2 (C09.11) → AssertionError [ERR_ASSERTION]: offerOf does not give the saved day and progress of a file of version 2 with a word (#119)
- [x] C09.12 **new** — `mergeProgress(mine, theirs)` keeps a word only one of the two has, whichever it is,
      and of a word both have it gives the entry with the later `at` as it is, whichever side has it: in
      the test the later one has the lower box, fewer misses and a later `started`, and each of the four
      fields is its own. Red today: no `app/sync.js`.
      Test: `C09.12:`
      Plan: N23 "Progress is merged word by word, and the newest answer to a word wins"
      Evidence: `grep -c "C09.12:" tests/sync.test.js` (#122); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #122: AssertionError [ERR_ASSERTION]: app/sync.js does not exist (#122).
      broken: an earlier answer wins (C09.12) → AssertionError [ERR_ASSERTION]: the later answer on theirs side (#122)
      broken: a missing word is read through the prototype (C09.12) → AssertionError [ERR_ASSERTION]: a word named constructor or __proto__ only on theirs side is kept (#122)
- [x] C09.13 **new** — Of two entries with the same `at`, `mergeProgress` gives, in both orders: the one in
      box 2 and not in box 3, though the other has more misses; in the same box, the one with 4 misses
      and not 1, though the other is due earlier; with the same misses too, the one due earlier, though the
      other was started earlier; with the same due day too, the one started earlier. Red today: no
      `app/sync.js`.
      Test: `C09.13:`
      Plan: N25 "the order of the two makes no difference to the words"
      Evidence: `grep -c "C09.13:" tests/sync.test.js` (#122); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #122: AssertionError [ERR_ASSERTION]: app/sync.js does not exist (#122).
      broken: the higher box wins (C09.13) → AssertionError [ERR_ASSERTION]: lower box, first argument is mine (#122)
      broken: fewer misses win (C09.13) → AssertionError [ERR_ASSERTION]: more misses, first argument is mine (#122)
      broken: the later due day wins (C09.13) → AssertionError [ERR_ASSERTION]: earlier due day, first argument is mine (#122)
      broken: the later start wins (C09.13) → AssertionError [ERR_ASSERTION]: earlier start, first argument is mine (#122)
- [x] C09.14 **new** — For every two of a list of progresses written in the test (no words; one word; the
      same word with an earlier moment, with a later one, and with the same moment in another box; two
      other words), `mergeProgress(a, b).words` equals `mergeProgress(b, a).words`; merging the result
      with `a` or with `b` again gives the same words; and for every three, merging the first two first
      gives the words that merging the last two first gives. Red today: no `app/sync.js`.
      Test: `C09.14:`
      Plan: N25 "the order of the two makes no difference to the words"
      Evidence: `grep -c "C09.14:" tests/sync.test.js` (#122); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #122: AssertionError [ERR_ASSERTION]: app/sync.js does not exist (#122).
      broken: theirs wins every tie of the box (C09.14) → AssertionError [ERR_ASSERTION]: box 2 beats box 3 at the same moment (#122)
- [x] C09.15 **new** — The `settings` and `pairs` of the result are those of `mine`, with `theirs` holding
      others, and its `version` is 2; neither progress handed in is changed, both frozen in the test. Red
      today: no `app/sync.js`.
      Test: `C09.15:`
      Plan: none — `plan.md` decides that the settings and the older pairs stay with each device, and no commitment lists it
      Evidence: `grep -c "C09.15:" tests/sync.test.js` (#122); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #122: AssertionError [ERR_ASSERTION]: app/sync.js does not exist (#122).
      broken: the version is mine's (C09.15) → AssertionError [ERR_ASSERTION]: the version is 2, though mine was version 1 (#122)
      broken: the rest is theirs' (C09.15) → AssertionError [ERR_ASSERTION]: the settings are mine's (#122)
      broken: mine is changed (C09.15) → AssertionError [ERR_ASSERTION]: Got unwanted exception: mergeProgress changes neither frozen progress handed in (#122)
- [x] C09.16 **new** — Two texts, one of version 1 and one of version 2, read by `readProgress`, merged,
      written by `writeProgress` and read again, give: of a word in box 3 due 2027-03-31 in the first, the
      second's entry when that was answered at `2027-03-24T00:00:00.001Z`, and the first's when that was
      answered at `2027-03-23T23:59:59.999Z`; each other word of either as it was read; and what
      `mergeProgress` gave, unchanged. Red today: no `app/sync.js`.
      Test: `C09.16:`
      Plan: N24 "with every word in its box and on its day"; N23 "the newest answer to a word wins"
      Evidence: `grep -c "C09.16:" tests/sync.test.js` (#122); `npm test` → `# pass 120`, `# fail 0` on the close's branch; seen red first on `main`'s code before #122: AssertionError [ERR_ASSERTION]: app/sync.js does not exist (#122).
      broken: an earlier answer wins (C09.16) → AssertionError [ERR_ASSERTION]: answered a millisecond after the first's moment: the words (#122)

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 16); do grep -rq "C09\.$i:" tests || { echo "no test is titled C09.$i:"; exit 1; }; done
```

By hand, on the phone (the maintainer), after the close: the page opens with the counts it showed before
this Day, and after one answer the downloaded file holds `"version":2` and, for the word answered, an `at`
with that minute (in UTC). That file is the one the move
starts from (`plan.md`, Phase 4, step 1).

## Notes
- **Decided here:** the name `at` and its form, the name `mergeProgress`, and that a word without `at` gets
  one in version 2 too. The last means a missing moment does not make saved progress unreadable.
- **Import both ways.** `progress.js` needs `addDays` and `INTERVALS` of `schedule.js`, which imports
  `readProgress` from it. Neither calls the other while it loads, so it works: tried in a scratch copy on
  2026-12-28 with Node v24.15.0, where the tests that import either file first ran.
- **Tests of replaced criteria** are changed in place and given the new ID, so no pull request leaves fewer
  tests than it found: C08.1's in Track 0; C04.1's, C04.2's, C04.3's, C06.5's, C06.6's and C08.15's in
  Track B. C06.6's and C08.15's stay two tests, both titled `C09.11:`.
- **Tests of criteria still in force that Track B edits.** Only what the change makes wrong; what they
  expect of the rules stays.
  - `{"version":2}` as the newer version becomes `{"version":3}` in the tests of C05.14, C08.19, C04.13 and
    C08.18, in `tests/page.test.js` and `tests/offer-view.test.js`. The first two fail without it; the last
    two would pass while testing the unreadable text twice. C05.14's and C08.19's new progress is version 2.
  - C06.3's test compares whole words after a write and a read; they now have an `at`.
- **Track A changes no test that is there:** in the scratch copy the 110 tests passed with its code. They
  call `act` and `answerWord` without a moment, which C09.3 allows.
- **Breaks to retire or record again (H05.2).** A recorded break runs its test by the ID in the title, so a
  test given a new ID disables the breaks of the old one, whatever line they change. CI's "A track's
  breaks replay" fails until they are pinned with `break.py --retire`.
  - Track 0 pins both of C08.1, and records C09.1's two and C09.2's.
  - Track A records C04.5's again: it changes `const next = answerWord(progress, dutch, knew, day);`.
  - Track B pins the 16 unpinned ones of the criteria it replaces: C04.1 (1), C04.2 (1), C04.3 (10), C06.5
    (1), C06.6 (1) and C08.15 (2). It records again those of criteria in force whose line it changes:
    `{ ...progress, version: 1 }` for C06.3, C08.2 and C09.1, and `value.version !== 1` for C09.2.
- **After Track B there is no way back by a revert.** Once a press has saved version 2, the page of before
  says a newer version saved it and runs no session, though nothing is lost. A fault found after B is
  published is fixed by a new pull request that still reads version 2.
- **C08.2 stays in force.** Its "as it was" is the box, the due day, the misses and `started`: a removed word
  read from version 1 is saved with an `at` too.
- **The clock decides.** A device whose clock runs ahead wins over later answers of the other until the
  clocks agree, and an answer given after a clock was set back can lose to an older one. `plan.md` chose
  the clock of the device that took the answer; nothing here corrects it.
- **`at` is checked for its form only,** as `due` is: `2027-13-45T99:99:99.999Z` is read. A due
  day such as `9999-99-99`, which the page never writes, would get a moment the next read refuses.
- **An entry without `misses` or `started`** is still read, as before this Day, but the page has never
  written one, and the merge promises nothing about its ties. Nor does it for two entries that differ only in a field the
  page does not know: `mine`'s is kept.
- **H08.2 has no criterion:** no view writes `data-form`, so taking it out changes nothing that can be seen.
- **Hand-off** H09.1 → Day 10: `mergeProgress` takes the settings and the pairs of its first argument, so the
  device's own progress goes first and the fetched copy second.
- **Hand-off** H09.2 → Day 10: C01.15 and its test let `main.js` fetch only files of the site, by a literal
  relative path, and C01.5 lets no other file of `app/` fetch. A call to Supabase needs a `Replaces: C01.15`.
- **Hand-off** H09.3 → Day 10: C08.18 has Today say `Your progress is only on this phone.`, which is no longer
  true once the copy is there; and if the table's SQL decides which answer wins (N31), it is a second copy
  of the rule under "The merge", which no Node test holds to the first.
- **Spec written and audited.** The design was tried as code first. The plan-auditor read Phase 4: no plan
  change, 3 findings. The spec-auditor made 9. Where both found the same thing it is one line here.
- **Defect** D09.1 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  Track 0 gives C08.1's test a new ID, which disables its two recorded breaks, and the Notes left them to Track B or to nobody.
- **Defect** D09.2 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  the Notes missed 14 recorded breaks that Track B disables by giving their tests a new ID.
- **Defect** D09.3 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  C09.2's break changes a line Track B rewrites, and the Notes did not have it recorded again.
- **Defect** D09.4 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  C09.8 kept every text of C04.3's test, one of which is good progress from this Day on.
- **Defect** D09.5 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  nothing said that Track B cannot be reverted once a phone has saved version 2.
- **Defect** D09.6 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  the spec said a page from before this Day writes nothing over version 2, which is not so for one already open.
- **Defect** D09.7 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  C08.2 says a removed word is saved as it was, and it now gains a moment; the Notes did not say so.
- **Defect** D09.8 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  the merge's order does matter for two entries that differ only in an unknown field, and the Notes did not say so.
- **Defect** D09.9 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  the line for the check by hand would pass without the moment of an answer being saved.
- **Defect** D09.10 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  C09.15 quoted a commitment about words for a rule about settings and pairs.
- **Defect** D09.11 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  the Notes said a missing moment can never make progress unreadable, and an absurd due day can.
- **Defect** D09.12 — found: auditor · at: audit · cause: spec · made: Day 09 · catchable: auditor ·
  no hand-off told Day 10 that C01.15 refuses a call to another host.
- **Defect** D09.13 — found: track-reviewer · at: Track 0 brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief said `C09.1:` occurs once in the progress tests; the header comment names it too, so it occurs twice.
- **Defect** D09.14 — found: track-reviewer · at: Track 0 brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief did not say that C08.1's two recorded breaks are pinned in this track (the spec's Notes, D09.1).
- **Defect** D09.15 — found: track-reviewer · at: Track A brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief checked `save`'s call count and the next state's moment only for the `knew` press of C09.4, not for the `didNot` press the criterion also names.
- **Defect** D09.16 — found: self · at: Track A · cause: process · made: Day 09 · catchable: track-reviewer ·
  Track 0's PR (#117) gave its Defect lines D09.9 and D09.10, IDs the spec's Notes already held.
- **Defect** D09.17 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief missed C05.14's second comparison, `firstState(writeProgress(p5))` against a version 1 progress with no moment, which the format change makes wrong.
- **Defect** D09.18 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief had C09.11's offer test read a file `backupOf` writes, which is version 1 on `main`, so the test would be red on the version and not on the refusal.
- **Defect** D09.19 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief put C09.11's version 2 read after the cases loop, where on `main` the box 9 case gives the newer sentence first.
- **Defect** D09.20 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief let C09.9 assert the version first, so on `main` it would be red on the version, not on the spec's "no word gets an `at`".
- **Defect** D09.21 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief ran seen-red once with one regex over seven tests (it counted six), so one match would hide every other test's reason.
- **Defect** D09.22 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief let the module's top comment be rewritten, whose line 4 holds the find of a recorded C01.5 break.
- **Defect** D09.23 — found: track-reviewer · at: Track B brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief tried C09.8's six `at` texts from version 2 only, where the criterion names both versions.
- **Defect** D09.24 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  `withMoments`'s comment called the moment the day a word was last due; it is the day it was last answered.
- **Defect** D09.25 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  The module's top comment said only a word read from version 1 gets a moment; a version 2 word without one gets it too.
- **Defect** D09.26 — found: track-reviewer · at: Track B diff · cause: process · made: Day 09 · catchable: track-reviewer ·
  The PR draft said a word's `at` must be the text `toISOString()` gives; only its form is checked.
- **Defect** D09.27 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  C09.8's "a word as the number 5" text dropped `boom`, a silent change to a text of C04.3 that the criterion keeps.
- **Defect** D09.28 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  No test held that a pair's `at` is not looked at: checking pairs as words passed every test. C09.9 now reads a pair with `at` `null`.
- **Defect** D09.29 — found: review · at: Track B diff · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief's seen-red example had no `--test-reporter=spec`, so the implementer's seen-red lines reported a duration line and not the assertion; they were run again.
- **Defect** D09.30 — found: review · at: Track B diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  `readProgress`'s comment still said nothing is mended, though it now gives a word its missing moment.
- **Defect** D09.31 — found: track-reviewer · at: Track C brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief's C09.12 case had the later entry also win on box and due day, so a merge comparing the box first would pass it.
- **Defect** D09.32 — found: track-reviewer · at: Track C brief · cause: process · made: Day 09 · catchable: track-reviewer ·
  The brief built C09.15's `mine` at version 2, so "its `version` is 2" could not fail.
- **Defect** D09.33 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  No test held the `Object.hasOwn` reads, which the PR draft gave as the reason a word named `__proto__` merges like any other.
- **Defect** D09.34 — found: track-reviewer · at: Track C diff · cause: process · made: Day 09 · catchable: track-reviewer ·
  The PR draft lacked the template's Defects, Contract impact, How to run and Self-check sections.
- **Defect** D09.35 — found: track-reviewer · at: Track C diff · cause: process · made: Day 09 · catchable: track-reviewer ·
  The PR draft called `wins` a strict order on entries differing in one field, which fails without `misses` or `started`.
- **Defect** D09.36 — found: review · at: Track C build · cause: process · made: Day 09 · catchable: review ·
  The implementer's `seen red:` line ran the file without the spec reporter or `--expect` and reported `# duration_ms`; it was run again per test.
- **Defect** D09.37 — found: review · at: Track C diff · cause: implementation · made: Day 09 · catchable: track-reviewer ·
  C09.15's break "mine is changed" reported a stack line, since the frozen progress threw outside an assertion; the break was dropped from the manifest, the merge wrapped in `assert.doesNotThrow`, and recorded again.
- **Defect** D09.38 — found: rehearsal · at: rehearsal · cause: process · made: Day 09 · catchable: close ·
  The close's first draft put three breaks of earlier Days' criteria under C09.4 and C09.7, which Day 9's manifest does not hold.

- **The close.** All 16 criteria ticked: 14 `new`, each seen red on `main`'s code before its track,
  and two `hold`, C09.1 and C09.2, passing on `main` before Track A and after each track. The 29
  `broken:` lines were copied by a script from `specs/breaks/day-09.json`, which the tracks wrote with
  `break.py --record`; each ends with the PR whose merge added its entry, and `break-lines.py --spec`
  agrees on all 29. Verify, run on the close's branch after `npm ci`: `npm test` 120 pass, 0 fail;
  `check-words.js` 636 words, 70 groups, 121 links; every `C09.N:` title of the loop found.
- **Breaks of earlier criteria recorded again** stand in their own Days' manifests, not under a criterion
  here, since the rehearsal reads only `day-09.json` for this Day's lines: C04.5's "an answer is dated the
  day before the press" in `day-04.json` (#118), C06.3's "writeProgress saves no words, so the row back
  finds none" in `day-06.json` and C08.2's "writeProgress saves no words" in `day-08.json` (#119). #119
  retired the 16 breaks the Notes named. A first draft of this close put the three under C09.4 and C09.7,
  and `close-evidence.py --text-only` refused them.
- **By hand: not yet seen.** The check on the phone (the counts as before, and after one answer a
  download holding `"version":2` and the answered word's `at`) is the maintainer's, after this close, and
  this unwatched session cannot report it. Its file is the one the move starts from (`plan.md`, Phase 4).
- **Departures in the tracks.** #117 numbered its two Defect lines D09.9 and D09.10, IDs the Notes already
  held; they are D09.13 and D09.14 here, the IDs #118 left for them (D09.16). #119 tagged six lines
  `cause: code`, which is not on the list; they are `implementation` here, as `specs/README.md` names the
  code not doing what a right spec says. #119 also had C09.9 read a pair with `at` `null` (D09.28), and #122
  tried more than its criteria name: a third case of C09.12, words named `constructor` and `__proto__`,
  and a version 1 `mine` for C09.15; none contradicts them. #122 dropped C09.15's break "mine is changed"
  and recorded it again once its report was an assertion (D09.37).
- **Local checks.** On #117, #118, #119 and #122, `pre-push.py --skip-tests` failed "Every service is wired
  into compose and Prometheus" (H08.3, still the kit's), and on #118 and #119 the style check on a CRLF
  checkout; each passed in CI.
- **The seen-red lines of two tracks were run twice** (D09.29, D09.36): a brief's example without
  `--test-reporter=spec` gave a duration line as the reason. The third time a brief let it through.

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
  version 2, and writes nothing over it. That is why the version changes though version 1 would hold the
  field: that page would answer a word and keep its old moment.

## The merge

`mergeProgress(mine, theirs)` takes two progresses as `readProgress` gives them and gives a third:

- **Words:** each word that either has. When both have it, one entry is taken whole, `started` and
  `misses` included, and nothing is added up. It is the entry with the later `at`; with the same `at`,
  the lower `box`; then the higher `misses`; then the earlier `due`; then the earlier `started`.
- **Everything else,** `pairs` and `settings` among it, is `mine`'s.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C09.1 **hold** — A text saved before Day 9, written out in the test (version 1, a word in each of
      the five boxes, one pair, `newPerDay` 5, `front` `Dutch`), gives through `firstState` every word
      with its `box`, `due`, `misses` and `started`, and Today's five boxes at 1; after one answer,
      `writeProgress` of the progress `save` was given still holds the pair, `newPerDay` 5 and those four
      fields of the other four words. The test compares those four fields and no others. To break, one
      each: `readProgress` refuses a text whose `pairs` is not empty; `writeProgress` writes `pairs: {}`.
      Test: `C09.1:`
      Replaces: C08.1 — was: the same, with no field added to a word
      Plan: N24 "progress and downloaded files from before Day 9 are still read"; N20 "Progress saved before Day 8 is still read, with every word in its box and on its day."; P18 "progress is never dropped silently"
- [ ] C09.2 **hold** — The text of a file downloaded before Day 9, written out in the test (version 1,
      two words, saved 2027-01-02), gives through `readBackup` and through `offerOf` its `saved` day and
      both words with their `box`, `due`, `misses` and `started`. The test compares those four fields and
      no others. To break: `readProgress` refuses version 1.
      Test: `C09.2:`
      Plan: N24 "progress and downloaded files from before Day 9 are still read"
- [ ] C09.3 **new** — `answerWord(progress, dutch, knew, day, at)` gives the answered word `at`, for a new
      word and for one that had an older moment, "knew it" and "did not" alike; every other word keeps
      its own. Called without `at`, it gives the answered word no `at`, also when it had one, so an old
      moment never stands for a new answer. `box`, `due`, `misses` and `started` are as without it, and
      the progress handed in is not changed. Red today: the answered word has no `at`.
      Test: `C09.3:`
      Plan: N23 "the newest answer to a word wins"
- [ ] C09.4 **new** — `act(state, action, data, day, save, at)` with `knew` and with `didNot` on a back
      calls `save` once with the progress in which the word has that `at`, and the next state holds it. Two
      answers of one session given two moments keep each its own. When `save` answers `false`, the state's
      word keeps the moment it had. Red today: the saved word has no `at`.
      Test: `C09.4:`
      Plan: N23 "the newest answer to a word wins"
- [ ] C09.5 **new** — With `main.js` run on a faked page, storage, `fetch` and clock, the session started
      and a card turned at 10:00:00 UTC, then `knew` pressed at 10:01:30: the text in the storage has one
      word, with `at` `2027-03-01T10:01:30.000Z`. A `didNot` on the next card at 10:02:00 gives that word
      `2027-03-01T10:02:00.000Z` and leaves the first as it was. Red today: the saved word has no `at`.
      Test: `C09.5:`
      Plan: N23 "the newest answer to a word wins"; P20 "A press is saved before the next card is shown"
- [ ] C09.6 **new** — `readProgress(null)` gives version 2, no words, no pairs, `newPerDay` 8 and `front`
      `English`, a new object at each call. Red today: it gives version 1.
      Test: `C09.6:`
      Replaces: C04.1 — was: `readProgress(null)` gives version 1
      Plan: P17 "with a version number in it"
- [ ] C09.7 **new** — Progress of version 2 with two words that have an `at`, a pair and changed settings
      comes back equal through `writeProgress` and `readProgress`, and the text holds `"version":2`; so
      does the text `writeProgress` gives for a progress whose `version` is 1. Red today: the text holds
      `"version":1`.
      Test: `C09.7:`
      Replaces: C04.2 — was: the same with version 1, and no `at`
      Plan: P18 "The saved progress carries a version"
- [ ] C09.8 **new** — Text that is not JSON, JSON that is not an object, one with no `version`, one whose
      `version` is `"2"`, and each text, of version 1 and of version 2, that breaks one of these gives a
      `problem` and no progress: `words` and `pairs` are objects; `settings` is an object whose `newPerDay`
      is a whole number; every word's and pair's `box` is a whole number from 1 to 5 and its `due` a date
      `YYYY-MM-DD`; a word's `at`, when it has the field, is a text `YYYY-MM-DDTHH:MM:SS.sssZ`. The test
      keeps the texts of C04.3's test and adds for `at`: `null`, `5`, `""`, `2027-03-01`,
      `2027-03-01T10:00:00Z` and `2027-03-01T10:00:00.000+01:00`. Version 3 says `This progress was saved by
      a newer version of the page.`; the others say `The saved progress cannot be read.` Any other field is
      kept as it is. Red today: a version 2 text says it was saved by a newer version.
      Test: `C09.8:`
      Replaces: C04.3 — was: version 2 is a newer version, and `at` is a field the check does not know
      Plan: P18 "progress is never dropped silently"
- [ ] C09.9 **new** — A version 1 text with a word in each box, all due 2027-03-31, gives through
      `readProgress` version 2 with these moments, each at `T00:00:00.000Z`: box 1 `2027-03-30`, box 2
      `2027-03-28`, box 3 `2027-03-24`, box 4 `2027-03-17`, box 5 `2027-03-01`. A word of version 1 that has
      an `at` keeps it, and a word of version 2 without one gets it the same way. The pair gets none. Red
      today: no word gets an `at`.
      Test: `C09.9:`
      Plan: N24 "with every word in its box and on its day"; N23 "the newest answer to a word wins"
- [ ] C09.10 **new** — `backupOf(progress, day)` gives the name `woordjes-<day>.json` and, for progress
      with no words on 2026-12-26, the text
      `{"app":"woordjes","saved":"2026-12-26","progress":{"version":2,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}}`;
      `readBackup` of the text for progress with two words that have an `at` gives the same progress and
      day. Red today: the text holds `"version":1`.
      Test: `C09.10:`
      Replaces: C06.5 — was: the same with version 1 in the file
      Plan: P26 "a button on the Today screen downloads the progress as one file"
- [ ] C09.11 **new** — A file of version 2 with a word is read by `readBackup`, and `offerOf` gives it as
      `{ saved, progress }`; one of version 3 is refused by `readBackup` with `This backup was saved by a
      newer version of the page.` and is no offer. `readBackup` still refuses each other text of C06.6 with
      `This is not a Woordjes backup.`, and `offerOf` still gives `null`, without throwing, for `null`, for a
      text that is not JSON and for a file with no words. Red today: the version 2 file is refused.
      Test: `C09.11:`
      Replaces: C06.6, C08.15 — was: the same, with version 2 as the newer version
      Plan: P27 "one of a later version than the page knows, is refused"; N22 "When the phone has no progress, the page offers to load the file from the site."
- [ ] C09.12 **new** — `mergeProgress(mine, theirs)` keeps a word only one of the two has, whichever it is,
      and of a word both have it gives the entry with the later `at` as it is, whichever side has it: in
      the test the later one has the lower box, fewer misses and a later `started`, and each of the four
      fields is its own. Red today: no `app/sync.js`.
      Test: `C09.12:`
      Plan: N23 "Progress is merged word by word, and the newest answer to a word wins"
- [ ] C09.13 **new** — Of two entries with the same `at`, `mergeProgress` gives, in both orders: the one in
      box 2 and not in box 3, though the other has more misses; in the same box, the one with 4 misses
      and not 1, though the other is due earlier; with the same misses too, the one due earlier, though the
      other was started earlier; with the same due day too, the one started earlier. Red today: no
      `app/sync.js`.
      Test: `C09.13:`
      Plan: N25 "the order of the two makes no difference to the words"
- [ ] C09.14 **new** — For every two of a list of progresses written in the test (no words; one word; the
      same word with an earlier moment, with a later one, and with the same moment in another box; two
      other words), `mergeProgress(a, b).words` equals `mergeProgress(b, a).words`; merging the result
      with `a` or with `b` again gives the same words; and for every three, merging the first two first
      gives the words that merging the last two first gives. Red today: no `app/sync.js`.
      Test: `C09.14:`
      Plan: N25 "the order of the two makes no difference to the words"
- [ ] C09.15 **new** — The `settings` and `pairs` of the result are those of `mine`, with `theirs` holding
      others, and its `version` is 2; neither progress handed in is changed, both frozen in the test. Red
      today: no `app/sync.js`.
      Test: `C09.15:`
      Plan: N23 "Progress is merged word by word"
- [ ] C09.16 **new** — Two texts, one of version 1 and one of version 2, read by `readProgress`, merged,
      written by `writeProgress` and read again, give: of a word in box 3 due 2027-03-31 in the first, the
      second's entry when that was answered at `2027-03-24T00:00:00.001Z`, and the first's when that was
      answered at `2027-03-23T23:59:59.999Z`; each other word of either as it was read; and what
      `mergeProgress` gave, unchanged. Red today: no `app/sync.js`.
      Test: `C09.16:`
      Plan: N24 "with every word in its box and on its day"; N23 "the newest answer to a word wins"

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 16); do grep -rq "C09\.$i:" tests || { echo "no test is titled C09.$i:"; exit 1; }; done
```

By hand, on the phone (the maintainer), after the close: the page opens with the counts it showed before
this Day, and after one answer the downloaded file holds `"version":2`. That file is the one the move
starts from (`plan.md`, Phase 4, step 1).

## Notes
- **Decided here:** the name `at` and its form, the name `mergeProgress`, and that a word without `at` gets
  one in version 2 too. The last means a missing moment can never make saved progress unreadable.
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
- **Breaks to retire or record again (H05.2).** Track A changes the line `const next = answerWord(progress,
  dutch, knew, day);`, which a break of C04.5 names, a criterion still in force: record it again. Track B
  changes `{ ...progress, version: 1 }`, named by breaks of C04.2, C06.2, C06.3, C08.1 and C08.2, and
  `value.version > 1`, named by one of C04.3: record again those of C06.3 and C08.2, still in force, and
  C09.1's; pin the others with `break.py --retire`.
- **The clock decides.** A device whose clock runs ahead wins over later answers of the other until the
  clocks agree, and an answer given after a clock was set back can lose to an older one. `plan.md` chose
  the clock of the device that took the answer; nothing here corrects it.
- **`at` is checked for its form only,** as `due` is: `2027-13-45T99:99:99.999Z` is read.
- **An entry without `misses` or `started`** is still read, as before this Day, but the page has never
  written one, and the merge promises nothing about its ties.
- **H08.2 has no criterion:** no view writes `data-form`, so taking it out changes nothing that can be seen.
- **Hand-off** H09.1 → Day 10: `mergeProgress` takes the settings and the pairs of its first argument, so the
  device's own progress goes first and the fetched copy second.

# Day 02 — The rules: boxes, days, sessions and pairs

**Phase:** 1 · **Depends on:** Day 1 · **Expected PRs:** 5

## Goal
Given the word list, the saved progress and a day, functions say which words and pairs are due and
what each answer changes, and a test plays 40 days of it. Nothing on the screen changes.

## In scope
- `app/schedule.js`: the day arithmetic, the boxes, the day's session, the pairs.

## Out of scope
- Saving progress, its version and its text — Day 4. This day's progress is a plain object.
- The screens that call the rules — Days 3 to 5. The gap sentences — Day 5.
- A clock set back: a word whose due day lies ahead is simply not due. No rule repairs it.

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | the days and the boxes: C02.1–C02.4, C02.12 |
| B | | the session: C02.5–C02.8, C02.11 |
| C | | the pairs: C02.9, C02.10 |

## The rules, exactly

A day is a string `YYYY-MM-DD`; days compare as strings. Progress is
`{ words: { [dutch]: { box, due, misses, started } }, pairs: { [key]: { box, due, misses } } }`;
`started` is the day of the first answer. A word not in it is new. Day 4 adds `version` and
`settings` beside the two: a rule that gives new progress keeps every field it does not name.

| Function | Gives |
|---|---|
| `addDays(day, n)` | the day `n` days later |
| `answerWord(progress, dutch, knew, day)` | new progress; the one handed in is not changed |
| `dueWords(words, progress, day)` | the due words' `Dutch`, longest overdue first, ties in the word file's order |
| `session(data, progress, day, { newPerDay, topic })` | the due words, then the new ones; `data` is `{ words, groups, links }`; no `topic` is every word |
| `pairKey(link)` | one key for two words, the same both ways round |
| `readyPairs(data, progress, day)` | the links ready to drill, in the links file's order; `data` as in `session` |
| `answerPair(progress, link, right, day)` | new progress; the one handed in is not changed |

A box's interval: 1 → 1 day, 2 → 3, 3 → 7, 4 → 14, 5 → 30. The interval is that of the box the
answer puts the word **in**.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [x] C02.1 **new** — `addDays` gives `2026-12-31` + 1 = `2027-01-01`, `2027-03-27` + 3 =
      `2027-03-30` (Dutch clocks change on the 28th), `2027-10-30` + 3 = `2027-11-02` (and on the
      31st), `2028-02-28` + 1 = `2028-02-29`, `2027-01-31` + 30 = `2027-03-02`, and the same five in
      three processes the test starts with `TZ` in their `env`: `Europe/Amsterdam`,
      `America/Los_Angeles` and `Pacific/Kiritimati`. Red today: `app/schedule.js` does not exist.
      Test: `C02.1:`
      Plan: P11 "every rule takes the day as an argument"
      Evidence: `grep -c "C02.1:" tests/schedule.test.js` (#23); `npm test` (#23); seen red first on `6286bae`'s code: AssertionError [ERR_ASSERTION]: app/schedule.js does not exist (#23).
      broken: addDays reads the day back in local time → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#23)
- [x] C02.2 **new** — "Knew it" on 2026-12-27: a new word goes to box 1, due 2026-12-28; from box 1
      to 2, due 12-30; 2 to 3, due 2027-01-03; 3 to 4, due 01-10; 4 to 5, due 01-26; 5 stays 5, due
      01-26. `misses` does not change, and is 0 for the new word. Red today: no `answerWord`.
      Test: `C02.2:`
      Plan: P12 "1 day, 3 days, 7 days, 14 days, 30 days"
      Evidence: `grep -c "C02.2:" tests/schedule.test.js` (#23); `npm test` (#23); seen red first on `6286bae`'s code: AssertionError [ERR_ASSERTION]: no answerWord (#23).
      broken: box 5 moves on to a box 6 → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#23)
- [x] C02.3 **new** — "Did not" on 2026-12-27, for a new word and one in box 4 with 2 misses: box 1,
      due 2026-12-28, `misses` 1 and 3. Red today: no `answerWord`.
      Test: `C02.3:`
      Plan: P13 "puts it in box 1, due the next day, and adds one to its misses"
      Evidence: `grep -c "C02.3:" tests/schedule.test.js` (#23); `npm test` (#23); seen red first on `6286bae`'s code: AssertionError [ERR_ASSERTION]: no answerWord (#23).
      broken: a miss is not counted → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#23)
- [x] C02.4 **new** — `answerWord` leaves the object it was handed as it was, leaves every other word,
      the pairs and any other field (`version`, `settings`) as they were, and sets `started` on the
      first answer only. Red today: no `answerWord`.
      Test: `C02.4:`
      Plan: P14 "less those already started that day"
      Evidence: `grep -c "C02.4:" tests/schedule.test.js` (#23); `npm test` (#23); seen red first on `6286bae`'s code: AssertionError [ERR_ASSERTION]: no answerWord (#23).
      broken: started is set on every answer → AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: (#23)
- [x] C02.5 **new** — `dueWords` on a day gives the words due that day or earlier, longest overdue
      first though the word file has them the other way round, two due on one day in the word file's
      order; not a word due the day after, not a new word, and not a word in the progress that the word
      file has not. Red today: no `dueWords`.
      Test: `C02.5:`
      Plan: P14 "every word due on that day or earlier, the longest overdue first"
      Evidence: `grep -c "C02.5:" tests/session.test.js` (#24); `npm test` (#24); seen red first on `302e309`'s code: AssertionError [ERR_ASSERTION]: no dueWords (#24).
      broken: due words in the list's order, not the longest overdue first → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#24)
- [x] C02.6 **new** — With `newPerDay` 8 and 3 words started that day, `session` adds 5 new words
      after the due ones; with 8 started, none; with 9 started (the setting was lowered), none; with
      `newPerDay` 0, none; with 2 new words left, 2. A word answered that day is not in the session
      asked for again on that day, whatever the answer. Red today: no `session`.
      Test: `C02.6:`
      Plan: P14 "less those already started that day"
      Evidence: `grep -c "C02.6:" tests/session.test.js` (#24); `npm test` (#24); seen red first on `302e309`'s code: AssertionError [ERR_ASSERTION]: no session (#24).
      broken: no floor at 0 when more words were started than newPerDay → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#24)
- [x] C02.7 **new** — New words come in the groups file's order, a group's last word before the next
      group's first; a word in no group comes after them, by `Learned`, oldest first, then the word
      file's order, an empty `Learned` last. A word a group names and the word file has not is not in
      the session. Red today: no `session`.
      Test: `C02.7:`
      Plan: N04 "so a group is finished before the next begins"
      Evidence: `grep -c "C02.7:" tests/session.test.js` (#24); `npm test` (#24); seen red first on `302e309`'s code: AssertionError [ERR_ASSERTION]: no session (#24).
      broken: a group's words in the word file's order → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#24)
      broken: a progress with no words throws → AssertionError [ERR_ASSERTION]: Got unwanted exception: a progress with no words throws (#24)
- [x] C02.8 **new** — With a topic, `session` holds only that `Topic`'s due and new words; the words
      started that day in any topic still count against `newPerDay`; a topic no word has gives an
      empty session. Red today: no `session`.
      Test: `C02.8:`
      Plan: P15 "narrows both to that `Topic`"
      Evidence: `grep -c "C02.8:" tests/session.test.js` (#24); `npm test` (#24); seen red first on `302e309`'s code: AssertionError [ERR_ASSERTION]: no session (#24).
      broken: new words not narrowed to the topic → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#24)
- [x] C02.9 **new** — `readyPairs` gives a link when its kind is `easy to confuse`, it has a
      `Sentence`, both its words are in box 2 or higher, and the pair is new or due. It leaves out:
      one word in box 1, one word new, another kind, no `Sentence`, a pair due tomorrow, and a link
      with a word the word file has not, though its progress is in box 2. Red today: no `readyPairs`.
      Test: `C02.9:`
      Plan: N05 "It is ready when both its words are in box 2 or higher"
      Evidence: `grep -c "C02.9:" tests/pairs.test.js` (#25); `npm test` (#25); seen red first on `1ea2969`'s code: AssertionError [ERR_ASSERTION]: no readyPairs (#25).
      broken: a pair of another kind is ready → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a pair with no sentence is ready → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a word in box 1 counts as known → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a word the list has not counts as known → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a pair due tomorrow is ready → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a progress with no words throws in readyPairs → AssertionError [ERR_ASSERTION]: Got unwanted exception: a progress with no words throws (#25)
- [x] C02.10 **new** — `answerPair` moves the pair's own box by the words' intervals. A right answer
      changes neither word. A wrong one puts the pair in box 1, due the next day, with one more
      miss, and puts the link's `From` word in box 1, due the next day, its `misses` and
      `started` unchanged; the `To` word does not change. The object handed in is left as it was, and
      any other field (`version`, `settings`) is kept. The pair found under `From` and `To` swapped is
      the same pair. Red today: no `answerPair`.
      Test: `C02.10:`
      Plan: N06 "a wrong answer also puts the right word back in box 1"
      Evidence: `grep -c "C02.10:" tests/pairs.test.js` (#25); `npm test` (#25); seen red first on `1ea2969`'s code: AssertionError [ERR_ASSERTION]: no answerPair (#25).
      broken: the key depends on the words' order → AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: (#25)
      broken: a wrong pair answer moves the pair one box down → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a box 5 pair moves on to a box 6 → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a wrong pair answer leaves the From word → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: a wrong pair answer adds no miss to the pair → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
      broken: answerPair drops version and settings → AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: (#25)
      broken: answerPair changes the progress handed in → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#25)
- [x] C02.11 **new** — The 40 days below, played by the test, give each day's session as written
      here, an empty one on every other day of the 40, and after day 40 the boxes and due days written
      under the table. Red today: no `session`.
      Test: `C02.11:`
      Plan: P16 "plays 40 days of presses on a word list written in the test"
      Evidence: `grep -c "C02.11:" tests/session.test.js` (#24); `npm test` (#24); seen red first on `302e309`'s code: AssertionError [ERR_ASSERTION]: no session (#24).
      broken: new words before the due ones → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#24)
- [x] C02.12 **hold** — C01.5's test passes with `app/schedule.js` there. To break: read `Date.now`
      in `addDays`.
      Plan: P03 "A test holds it"
      Evidence: `grep -c "C01.5:" tests/words.test.js` (#9); `npm test` (#23), with `app/schedule.js` there.
      broken: addDays reads Date.now → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#23)

## The 40 days

Words `a` to `f` in the file's order; groups G1: `b`, `a`; G2: `c`, `d`; `e` and `f` in no group,
`f` learned before `e`. `newPerDay` 2, first day 2026-12-27. Every answer is "knew it" but the three
marked `*`. The words of a day stand in the session's order.

| Day | Date | Session | Day | Date | Session |
|---:|---|---|---:|---|---|
| 1 | 2026-12-27 | b a | 13 | 2027-01-08 | c d |
| 2 | 2026-12-28 | a b c d* | 14 | 2027-01-09 | e f |
| 3 | 2026-12-29 | c d f e | 16 | 2027-01-11 | b |
| 4 | 2026-12-30 | e f | 26 | 2027-01-21 | a* |
| 5 | 2026-12-31 | a b* | 27 | 2027-01-22 | a c d |
| 6 | 2027-01-01 | b c d | 28 | 2027-01-23 | e f |
| 7 | 2027-01-02 | e f | 30 | 2027-01-25 | a b |
| 9 | 2027-01-04 | b | 37 | 2027-02-01 | a |
| 12 | 2027-01-07 | a | | | |

After day 40: `a` in box 4, due 2027-02-15; `b` box 5, 02-24; `c` and `d` box 5, 02-21; `e` and `f`
box 5, 02-22.

## Verify
```bash
npm test
for i in $(seq 1 11); do grep -rq "C02\.$i:" tests || { echo "no test is titled C02.$i:"; exit 1; }; done
```

## Notes
- The table was computed on 26 Dec 2026 by a script written from `plan.md`'s rules before any code
  of the app. It is the expected value: when the code disagrees, find which is wrong, and do not
  copy the code's output into the table.
- **Decided by the maintainer, 26 Dec 2026:** the links file has no column saying which of the
  two words the sentence wants. The rule: `Sentence` always wants `From`, and `Other` is a form of
  `To`. Day 5 writes the sentences so.
- **Decided here:** a wrong pair answer adds no miss to the word. A miss is counted when the card
  itself was not known.
- C02.12 reuses Day 1's test: the closing PR's evidence is that test and the break.
- Day 6 leans on three criteria for a word the file no longer has: C02.5 and C02.7 keep it out of a
  session, C02.9 out of the ready pairs. C06.2 is a hold on them, so `readyPairs` takes the word list.
- **Seen, 27 Dec 2026** (Node 24.15.0, Windows): two wrong versions of `addDays`, one adding
  86,400,000 ms a day to local midnight and one moving `new Date(day)` with `setDate` and reading it
  back with `toISOString`, give all five of C02.1's dates right under UTC, Los Angeles and Kiritimati. Under Amsterdam the first gives
  `2027-11-01` for the October case and the second `2027-03-29` for the March one.
- The 40 days were computed a second time on 27 Dec 2026, by the spec-auditor from the rules alone:
  the same sessions and the same boxes. No word in them is ever overdue, so the order of overdue
  words rests on C02.5.
- **Departure (Track A, #23):** C02.1 starts its three child processes with a 10-second timeout,
  which the spec does not name; nothing is frozen, so the wait is the test's own.
- **Decided at Track B (#24), named here as it asked:** "started that day" counts every progress
  entry started that day, a word the word file no longer has included. C02.6 and C02.8 say only
  "started that day" and "in any topic", and no test holds it either way. **Hand-off to Day 6**,
  whose removed words keep their progress: decide there whether a retired word's start still counts.
- **Decided at Track C (#25):** a wrong answer to a pair whose `From` word has no progress (which
  `readyPairs` never offers) still gives that word a box 1 entry with no `misses` or `started`; no
  test holds it. `pairKey` gives `JSON.stringify` of the two words sorted (`["ken","weet"]`): the
  form Day 4 saves. A link with no `sentence` field at all is left out as `""` is; only `""` is
  tested, since `readLinks` always gives a string.
- The tests also answer a progress with no `words` (`{}`): C02.3, C02.7, C02.9 and C02.10. The
  spec does not name it; the track-reviewer found the `?.` and `?? {}` that handle it untested
  (D02.15, D02.18, D02.25).
- A break that makes a rule throw first reported a stack line of Node's runner, which changes
  between Node versions (D02.19, D02.26); those tests now fail by `assert.doesNotThrow`, whose
  message is the test's own.
- `pre-push.py --skip-tests` failed one kit check on every track, "Every service is wired into
  compose and Prometheus" (7 failures of `tooling/tests/gates/test_service_wiring.py`), the same on
  `main` locally, and passed in CI each time. Prettier warns locally on files of `main` checked out
  with CRLF. **Hand-off** to the maintainer: the first is the kit's, failing in this checkout only;
  neither touched a Day 2 file.
- No CI run failed on the three tracks: no Defect is `found: CI`.
- **Defect** D02.1 — found: auditor · at: audit · cause: spec · made: Day 02 · catchable: auditor · C02.1 named no zone whose clocks change inside its cases, so a wrong `addDays` passed it.
- **Defect** D02.2 — found: auditor · at: audit · cause: spec · made: Day 02 · catchable: auditor · `readyPairs` was given no word list, so it could not leave out a removed word as C06.2 needs.
- **Defect** D02.3 — found: auditor · at: audit · cause: spec · made: Day 02 · catchable: auditor · C02.4 and C02.10 let a rule drop the progress's other fields, which Day 4 saves.
- **Defect** D02.4 — found: auditor · at: audit · cause: spec · made: Day 02 · catchable: auditor · C02.10 did not check that `answerPair` leaves its input as it was, nor that the word keeps `started`.
- **Defect** D02.5 — found: auditor · at: audit · cause: spec · made: Day 02 · catchable: auditor · C02.11 did not ask for the state after day 40 that the spec writes down.
- **Defect** D02.6 — found: auditor · at: audit · cause: spec · made: Day 02 · catchable: auditor · C02.4's `Plan:` line quoted a sentence about the clock, which the criterion does not check.
- **Defect** D02.7 — found: auditor · at: recheck · cause: spec · made: Day 02 · catchable: auditor · the Note on the two wrong versions of `addDays` described the second as another one, which fails under Kiritimati too.
- **Defect** D02.8 — found: track-reviewer · at: Track A brief · cause: process · made: Day 02 · catchable: track-reviewer · the brief failed C02.2 to C02.4 on "app/schedule.js does not exist" before their own check, so the spec's Red today "no answerWord" was never seen; they now load to an empty module and fail on it.
- **Defect** D02.9 — found: track-reviewer · at: Track A brief · cause: process · made: Day 02 · catchable: track-reviewer · the brief left the started words' `due` unset, so a due counted from the old `due` on the answer day would pass C02.2; they are due 2026-12-20.
- **Defect** D02.10 — found: track-reviewer · at: Track A brief · cause: process · made: Day 02 · catchable: track-reviewer · the brief's C02.4 checked only the named fields, so a rule rebuilding the progress from a whitelist passed; a field no rule knows is now kept.
- **Defect** D02.11 — found: track-reviewer · at: Track A brief · cause: process · made: Day 02 · catchable: track-reviewer · the brief gave `huis` no `started`, so "keeps its own started" could check the answer day.
- **Defect** D02.12 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 02 · catchable: track-reviewer · C02.1 gave a child killed by its timeout the same message as one that failed; it now says it did not finish.
- **Defect** D02.13 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 02 · catchable: track-reviewer · C02.4 compared only `boom` as the other word, so a rule changing every word due that day passed; `huis` is compared too.
- **Defect** D02.14 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 02 · catchable: track-reviewer · no test saw a word keep its own fields beyond the four; `huis` holds a `note` now.
- **Defect** D02.15 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 02 · catchable: track-reviewer · no test answered a progress without `words`; C02.3 does now.
- **Defect** D02.16 — found: track-reviewer · at: Track B brief · cause: process · made: Day 02 · catchable: track-reviewer · C02.8 had no group, so a `session` taking a group's words of another topic passed; a group mixing topics (`b2`, `a3`) is in it now.
- **Defect** D02.17 — found: track-reviewer · at: Track B brief · cause: process · made: Day 02 · catchable: track-reviewer · C02.7's only `Learned` tie was alphabetical too, so a sort breaking ties by `Dutch` passed; the file now has `v` before `p`.
- **Defect** D02.18 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 02 · catchable: track-reviewer · no test gave `session` a progress with no `words`, so removing its `?? {}` failed nothing; C02.7 does now.
- **Defect** D02.19 — found: review · at: Track B breaks · cause: implementation · made: Day 02 · catchable: review · the first break of a progress with no words reported a stack line of Node's runner, which changes between Node versions; the test now fails by `assert.doesNotThrow`.
- **Defect** D02.20 — found: track-reviewer · at: Track C brief · cause: process · made: Day 02 · catchable: track-reviewer · C02.10's only wrong pair answer started in box 2, so a wrong answer moving the pair one box down passed; a wrong answer from box 4 is in it now.
- **Defect** D02.21 — found: track-reviewer · at: Track C brief · cause: process · made: Day 02 · catchable: track-reviewer · C02.9's only link with a word missing from the word file had it as `From`, so a check of `From` alone passed; a link missing its `To` word is in it now.
- **Defect** D02.22 — found: track-reviewer · at: Track C brief · cause: process · made: Day 02 · catchable: track-reviewer · the brief said "the same objects" of `readyPairs`' result, which `deepEqual` never checks; the test asserts the identity now.
- **Defect** D02.23 — found: track-reviewer · at: Track C brief · cause: process · made: Day 02 · catchable: track-reviewer · the brief's new-pair cases did not say what was compared, the whole progress or the pair's entry; it names the entry now.
- **Defect** D02.24 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 02 · catchable: track-reviewer · `answerPair` repeated `Math.min(prev.box + 1, 5)`, the find of Track A's C02.2 break, which `break.py` refuses when it occurs twice, so the close's replay would have failed; the pair's cap is written `Math.min(5, prev.box + 1)` now and the find occurs once.
- **Defect** D02.25 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 02 · catchable: track-reviewer · no test gave `readyPairs` or `answerPair` a progress with no `words`, so removing its `?.` failed nothing; C02.9 and C02.10 do now.
- **Defect** D02.26 — found: review · at: Track C breaks · cause: implementation · made: Day 02 · catchable: review · the first break of a progress with no words reported a stack line of Node's runner, as Track B's D02.19 did; the test now fails by `assert.doesNotThrow`.

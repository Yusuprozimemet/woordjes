# Lab notebook

## Results to date

### Day 01: the word list, its links, and a page that counts them (Phase 0)

- Merged: the spec change (#4) and tracks A to E (#9, #10, #11, #12, #16); this close is the seventh PR, as the
  spec expected. All 17 criteria ticked: 16 `new`, each seen red on the code before its track, and one `hold`.
- Breaks on purpose: 48, all recorded by the tracks with `break.py --record` in `specs/breaks/day-01.json`.
- Defects: 48. Causes: process 31, implementation 13, spec 2, environment 2. Escapes: 0.
  Catchable earlier: 2 of 48 (D01.41 found by track-reviewer, catchable by auditor; D01.48 found by driver
  reviewer, catchable by self).
  Found: track-reviewer 40, self 4, spec-change PR 2, review 1, driver reviewer 1.
- Blind relabel (defect-rater), on the 47 lines before D01.48: stage 43 of 47, cause 25 of 47, made 46 of 47 agree; 19 cause
  disagreements are faults in a brief, `process` in the Notes and `implementation` to the rater.
- Token figures: not recorded. The `dashboard-data` branch, where `publish-counts.py` puts them, does not
  exist yet on the remote.
- What Day 1 showed about the kit on JavaScript: the seen-red runner had to be Node's own (D01.1), Node's
  piped output is TAP unless `--test-reporter=spec` is given (D01.7), and a CRLF working tree fails
  Prettier on files no track touched.

### Day 02: the rules, boxes, days, sessions and pairs (Phase 1)

- Merged: the spec change (#7) and tracks A to C (#23, #24, #25); this close is the fifth PR, as the
  spec expected. All 12 criteria ticked: 11 `new`, each seen red on the code before its track, and one `hold`.
- Breaks on purpose: 24, all recorded by the tracks with `break.py --record` in `specs/breaks/day-02.json`.
- Defects: 26. auditor 7, track-reviewer 17, review 2.
  Causes: process 10, implementation 9, spec 7. Escapes: 0.
  Catchable earlier: 0 of 26.
- Not a phase's last close: no blind relabel.
- Token figures: not recorded. The `dashboard-data` branch still does not exist on the remote, and
  `publish-counts.py` stops with an `IndexError` when it finds no rows on this machine.
- What Day 2 showed: the spec-auditor's seven faults were all checks a wrong rule would pass, and the
  track-reviewer found 17 more, 10 in the briefs and 7 in the diffs, most of them cases a wrong rule
  would pass (a tie that was alphabetical too, a missing word only ever as `From`); twice a break's
  report held a line of Node's runner.

### Day 03: the maps, topics, groups, and a word with its neighbours (Phase 1)

- Merged: the spec change (#27) and tracks A to C (#28, #29, #32); this close is the fifth PR, as the
  spec expected. All 12 criteria ticked: 11 `new`, each seen red on the code before its track, and one `hold`.
- Breaks on purpose: 42, all recorded by the tracks with `break.py --record` in `specs/breaks/day-03.json`.
- Defects: 35. auditor 5, spec-change PR 1, track-reviewer 24, review 4, driver reviewer 1.
  Causes: process 18, implementation 10, spec 6, environment 1. Escapes: 0.
  Catchable earlier: 1 of 35 (D03.25 found by driver reviewer, catchable by track-reviewer).
- Not a phase's last close: no blind relabel.
- Token figures: not recorded. The `dashboard-data` branch still does not exist on the remote.
- By hand: not yet seen. The maintainer's look at the maps on the phone is not reported; the listener
  and `main.js`'s `actionOf` have no test, so that look is their only check.
- What Day 3 showed: the spec-auditor's five faults were inputs and owners a spec had left out (no
  data for the views, no track for the listener, a check split across two tracks); the track-reviewer
  found 24 more, 14 in the briefs and 10 in the diffs, two of them a recorded break whose report
  a test's order or a shared helper would have changed.

### Day 04: the cards, and progress that is saved (Phase 1)

- Merged: the spec changes (#34, #37) and tracks A to D (#35, #39, #42, #43); this close is the
  seventh PR, against the six the spec expected: #37 was a second spec change, for D04.15. All 18
  criteria ticked: 17 `new`, each seen red on the code before its track, and one `hold`.
- Breaks on purpose: 48, all recorded by the tracks with `break.py --record` in `specs/breaks/day-04.json`.
- Defects: 33. auditor 6, track-reviewer 22, review 3, driver reviewer 1, CI 1.
  Causes: process 19, spec 8, implementation 6. Escapes: 0.
  Catchable earlier: 2 of 33 (D04.7 found by driver reviewer, catchable by auditor; D04.15 found by CI, catchable by auditor).
- Not a phase's last close: no blind relabel.
- Token figures: not recorded. The `dashboard-data` branch does not exist on the remote.
- By hand: not yet seen. The maintainer's three checks on the phone are not reported, and the four
  Assumed browser behaviours were not run in Track D, which had no browser; `main.js`, which reads
  and writes the storage, has no test, so those checks are its only ones.
- What Day 4 showed: the track-reviewer found 22 of 33, 13 of them in the briefs, most of them a
  test that would have failed on correct code or passed on a wrong one; CI's "Track tests seen
  red" found the one fault the spec-auditor's two reads had missed, a `new` criterion in no row
  of the Tracks table, and cost a second spec change.

## What is being measured

| Question | Evidence it will be judged on |
| --- | --- |
| Does a track's reviewer find faults before code is written? | Day 1: 40 of 48 Defect lines found by the track-reviewer, 27 of them on a brief; Day 2: 17 of 26, 10 of them on a brief; Day 3: 24 of 35, 14 of them on a brief; Day 4: 22 of 33, 13 of them on a brief |

## Retrospective

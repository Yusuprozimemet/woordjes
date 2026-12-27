# Lab notebook

## Results to date

### Day 01: the word list, its links, and a page that counts them (Phase 0)

- Merged: the spec change (#4) and tracks A to E (#9, #10, #11, #12, #16); this close is the seventh PR, as the
  spec expected. All 17 criteria ticked: 16 `new`, each seen red on the code before its track, and one `hold`.
- Breaks on purpose: 48, all recorded by the tracks with `break.py --record` in `specs/breaks/day-01.json`.
- Defects: 47. Causes: process 30, implementation 13, spec 2, environment 2. Escapes: 0.
  Catchable earlier: 1 of 47 (D01.41 found by track-reviewer, catchable by auditor).
  Found: track-reviewer 40, self 4, spec-change PR 2, review 1.
- Blind relabel (defect-rater): stage 43 of 47, cause 25 of 47, made 46 of 47 agree; 18 cause
  disagreements are faults in a brief, `process` in the Notes and `implementation` to the rater.
- Token figures: not recorded. The `dashboard-data` branch, where `publish-counts.py` puts them, does not
  exist yet on the remote.
- What Day 1 showed about the kit on JavaScript: the seen-red runner had to be Node's own (D01.1), Node's
  piped output is TAP unless `--test-reporter=spec` is given (D01.7), and a CRLF working tree fails
  Prettier on files no track touched.

## What is being measured

| Question | Evidence it will be judged on |
| --- | --- |
| Does a track's reviewer find faults before code is written? | Day 1: 40 of 47 Defect lines found by the track-reviewer, 27 of them on a brief |

## Retrospective

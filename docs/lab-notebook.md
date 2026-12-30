# Lab notebook

## Results to date

**Token figures, added 27 Dec 2026.** Each Day below says "Token figures: not recorded", which was
true at its close. Since #74 the count reads the driver's sessions, and the `dashboard-data` branch
holds them. At API list prices, not a bill, `python tooling/close/phase-table.py spec-drift.json
--phase N` prints: Day 1 $16.45; Day 2 $6.46, Day 3 $9.74, Day 4 $14.32, Day 5 $25.66; Day 6 $13.05,
Day 7 $14.67. That is $100.35, and it counts only the replies made on the Days' own branches. The
branch's data places another $33.73 on the Days, work done off those branches such as the spec
audits: $134.07 in all, which is the dashboard's figure for the Days.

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
  Causes: process 18, implementation 10, spec 7. Escapes: 0.
  Catchable earlier: 1 of 35 (D03.25 found by driver reviewer, catchable by track-reviewer).
- Not a phase's last close: no blind relabel. Relabelled blind at Day 5's close, the end of Phase 1:
  D03.15 `environment` → `process`, D03.18 `process` → `spec`; the Causes line above is printed again.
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

### Day 05: the pair drill and the Today screen (Phase 1)

- Merged: the spec change (#45) and tracks A to F (#46 to #51); this close is the eighth PR, as the
  spec expected. All 15 criteria ticked: 14 `new`, each seen red on the code before its track, and
  one `hold`.
- Breaks on purpose: 52, all recorded by the tracks with `break.py --record` in `specs/breaks/day-05.json`,
  one of them C04.13's break moved onto Today; Track F pinned eleven of Day 4's at `e7021dc`.
- **Defects:** 55. auditor 13, track-reviewer 30, review 7, break on purpose 1, driver reviewer 3, CI 1.
  Causes: process 31, spec 14, implementation 10. Escapes: 11, from Day 01 (D05.1, D05.3, D05.4, D05.5, D05.6, D05.7, D05.8, D05.9, D05.10, D05.11), Day 04 (D05.2).
  Catchable earlier: 12 of 55 (D05.14 found by driver reviewer, catchable by auditor; D05.15 found by driver reviewer, catchable by self; D05.26 found by review, catchable by self; D05.27 found by review, catchable by self; D05.33 found by review, catchable by self; D05.34 found by break on purpose, catchable by self; D05.35 found by review, catchable by track-reviewer; D05.46 found by review, catchable by track-reviewer; D05.49 found by review, catchable by self; D05.54 found by CI, catchable by self; D05.53 found by review, catchable by self; D05.55 found by driver reviewer, catchable by self).
- The blind relabel of Phase 1 (Days 2 to 5): stage agreed on 118 of 148, cause on 102, made on 138.
  The rater put 36 brief and fixture faults under `implementation` where the Days put `process`, and
  could not place 27 audit lines without `found:`. Two tags changed (D03.15, D03.18); the rest kept,
  with reasons in Day 5's Notes.
- Token figures: not recorded. The `dashboard-data` branch holds no row for Day 5.
- By hand: not yet seen. The sentences of `words/links.csv`, Today's numbers kept across a reload on
  the phone, and the Assumed `change` events were not tried (no session had a browser); `main.js`
  has no test.
- What Day 5 showed: the auditor's 13 and the driver reviewer's 2 on the spec held 11 escapes, 10
  of them from Day 1, where the spec was written; the track-reviewer found 30 of 55, 15 of them on a
  brief. Five defects were code that moved a recorded break, four of them an earlier Day's, and one
  rule about replaced criteria (D05.54) cost Track F a CI round.

### Day 06: a new word file, and a backup (Phase 2)

- Merged: the spec change (#57) and tracks 0, A, B and C (#58 to #61); this close is the sixth PR,
  as the spec expected. All 15 criteria ticked: 8 `new`, each seen red on the code before its
  track, and 7 `hold`, each broken on purpose.
- Breaks on purpose: 23, all recorded by the tracks with `break.py --record` in `specs/breaks/day-06.json`;
  Track A re-recorded one of Day 2's, and Track C pinned Day 5's four of C05.12 at `34501a4`.
- **Defects:** 29. auditor 9, track-reviewer 14, review 6.
  Causes: process 20, spec 9. Escapes: 7, from Day 01 (D06.1, D06.2, D06.3, D06.4, D06.5, D06.6, D06.7).
  Catchable earlier: 5 of 29 (D06.12 found by review, catchable by track-reviewer; D06.13 found by review, catchable by track-reviewer; D06.18 found by review, catchable by self; D06.28 found by review, catchable by self; D06.29 found by review, catchable by self).
- Not a phase's last close: no blind relabel (Phase 2 ends with Day 7).
- Token figures: not recorded. The `dashboard-data` branch holds no row for Day 6.
- By hand: not yet seen. Saving a backup and loading it on the phone, and the Assumed file saving
  and `.json` picking, were not tried (no session had a browser); `main.js`'s save and file reading
  have no test.
- What Day 6 showed: the audit's 9 on the spec held 7 escapes, all from Day 1; the track-reviewer
  found 14 of 29, 9 of them on a brief. Two tracks ran their breaks before the reviewer's read of the
  diff (D06.28, D06.29), as Day 5's D05.49 did: the order is read past.

### Day 07: without a connection, and the Words screen (Phase 2)

- Merged: the spec change (#63) and tracks A to D (#65, #69, #70, #71); this close is the sixth PR,
  as the spec expected. All 12 criteria ticked: 11 `new`, each seen red on the code before its
  track, and one `hold`, broken once for each of its three tests.
- Breaks on purpose: 43, all recorded by the tracks with `break.py --record` in `specs/breaks/day-07.json`;
  Track D pinned Day 6's seven of C06.11 at `be0ee46`.
- **Defects:** 44. auditor 18, track-reviewer 21, Track A 1, Track C 1, review 2, close 1.
  Causes: process 25, spec 19. Escapes: 15, from Day 01 (D07.1, D07.2, D07.3, D07.4, D07.5, D07.6, D07.7, D07.8, D07.9, D07.10, D07.11, D07.12, D07.13, D07.14, D07.15).
  Catchable earlier: 4 of 44 (D07.28 found by track-reviewer, catchable by auditor; D07.35 found by Track C, catchable by track-reviewer; D07.43 found by review, catchable by track-reviewer; D07.44 found by close, catchable by self).
- The blind relabel of Phase 2 (Days 6 and 7): stage agreed on 52 of 73, cause on 45, made on 52.
  The rater put 27 brief, test and code faults under `implementation` where the Days put `process`,
  and read the 21 audit lines as the Day's own spec where the Days put `made: Day 01`. Every tag
  kept, with reasons in Day 7's Notes.
- Token figures: not recorded. The `dashboard-data` branch holds no row for Day 7.
- By hand: not yet seen. Offline use, the home screen, the next version's arrival and the search's
  typing were not tried on the phone, nor the Assumed browser behaviours in a desktop browser (no
  session had one). Checked: the published `sw.js` names #71's merge commit as its version, and
  Pages answers `max-age=600`.
- What Day 7 showed: the audit's 18 on the spec held 15 escapes, all from Day 1; the track-reviewer
  found 21 of 44, 12 of them on a brief. Track C recorded its breaks before the reviewer's read of
  the diff (D07.44), the third Day in a row (D05.49, D06.28, D06.29).

### Day 08: own pace (Phase 3)

- Merged: the spec change (#84), Track 0 (#85), the area PR that lifted the test count (#86) and
  tracks A to G (#93, #94, #97, #98, #99, #102, #105); this close is the eleventh PR, as the spec
  expected. All 23 criteria ticked: 19 `new`, each seen red on `main`'s code before its track, and
  four `hold`, each broken on purpose.
- Breaks on purpose: 83, all recorded by the tracks with `break.py --record` in `specs/breaks/day-08.json`;
  the tracks retired the breaks of the criteria Day 8 replaced, the drill's 31 among them (#105).
- **Defects:** 82. auditor 9, track-reviewer 53, Track B 1, Track C 1, self 1, review 11, CI 3, driver reviewer 3.
  Causes: process 68, spec 13, implementation 1. Escapes: 0.
  Catchable earlier: 12 of 82 (D08.30 found by Track B, catchable by auditor; D08.34 found by CI, catchable by review; D08.38 found by track-reviewer, catchable by auditor; D08.39 found by track-reviewer, catchable by auditor; D08.41 found by Track C, catchable by track-reviewer; D08.62 found by CI, catchable by review; D08.63 found by CI, catchable by review; D08.77 found by review, catchable by track-reviewer; D08.78 found by driver reviewer, catchable by track-reviewer; D08.79 found by track-reviewer, catchable by auditor; D08.80 found by driver reviewer, catchable by self; D08.82 found by driver reviewer, catchable by self).
- The blind relabel of Phase 3 (Day 8), on the 79 lines written before D08.80 to D08.82: stage agreed on 58 of 79 (59 after D08.30 was changed to
  `found: Track B`), cause on 53, made on 79. The rater put 22 brief, test and comment faults under
  `implementation` where the Day put `process`, as at Day 7's relabel; those tags kept, with reasons
  in Day 8's Notes.
- Token figures: partial. The `dashboard-data` branch holds 7 rows for Day 8, all dated 28 Dec 2026
  (main 2, track-reviewer 2, implementer, spec-auditor, web-fetch): 305,673 output tokens, 392
  replies, $16.63 at list prices. Not every session of the Day has a row.
- By hand: not yet seen. A session to Stop, the download committed and offered back, and the desktop
  browser's `Download what is saved` were not tried; Phase 3's "Done when" waits on them.
- What Day 8 showed: the track-reviewer found 53 of 82, 33 of them on a brief, many of them breaks a
  brief removed or changed without saying so. Removing a feature costs the record more than adding
  one: every track retired or re-recorded earlier breaks, and two reached the PR before CI's replay
  caught them (D08.34, D08.63).

### Day 09: the merge (Phase 4)

- Merged: the spec (#114), Track 0 (#117) and tracks A to C (#118, #119, #122); this close is the sixth PR.
  All 16 criteria ticked: 14 `new`, each seen red on `main`'s code before its track, and two `hold`,
  each broken on purpose.
- Breaks on purpose: 29, all recorded by the tracks with `break.py --record` in `specs/breaks/day-09.json`;
  #119 retired the 16 breaks of the criteria Day 9 replaced, and #118 and #119 recorded three breaks of
  earlier Days again in their own manifests.
- **Defects:** 38. auditor 12, track-reviewer 20, self 1, review 4, rehearsal 1.
  Causes: process 19, spec 12, implementation 7. Escapes: 0.
  Catchable earlier: 5 of 38 (D09.16 found by self, catchable by track-reviewer; D09.29 found by review, catchable by track-reviewer; D09.30 found by review, catchable by track-reviewer; D09.37 found by review, catchable by track-reviewer; D09.38 found by rehearsal, catchable by close).
- Token figures: partial. The `dashboard-data` branch holds 4 rows for Day 9, all dated 28 Dec 2026
  (main 2, implementer, track-reviewer): 126,765 output tokens, 197 replies, $5.76 at list prices. Not
  every session of the Day has a row.
- By hand: not yet seen. After one answer on the phone, the download's `"version":2` and its `at`; the
  move to the own address starts from that file.
- What Day 9 showed: the track-reviewer found 20 of 38, 12 of them on a brief, most of them a test that
  would have been red for the wrong reason on `main` (D09.18 to D09.21, D09.31, D09.32). A change of the
  saved format reached every test of the old format: Track B alone retired 16 breaks and re-recorded four.

### Day 10: the login and the copy at Supabase (Phase 4)

- Merged: the spec change (#128), Track 0 (#131) and tracks A to D (#132, #135, #138, #144), and two
  Notes-only PRs on the expired-login check (#142, #146); this close is the ninth PR, against the spec's
  seven. All 22 criteria ticked: 19 `new`, each seen red on `main`'s code before its track, and three
  `hold`, each broken on purpose.
- Breaks on purpose: 47, all recorded by the tracks with `break.py --record` in `specs/breaks/day-10.json`;
  #135 and #138 retired seven breaks of earlier Days whose tests took a Day 10 ID, and #138 recorded five
  of them again against `C10.19:`.
- **Defects:** 69. auditor 24, track-reviewer 39, review 3, driver reviewer 2, close 1.
  Causes: process 34, spec 26, implementation 9. Escapes: 0.
  Catchable earlier: 5 of 69 (D10.33 found by track-reviewer, catchable by auditor; D10.58 found by track-reviewer, catchable by auditor; D10.67 found by driver reviewer, catchable by review; D10.68 found by driver reviewer, catchable by track-reviewer; D10.69 found by close, catchable by track-reviewer).
- The blind relabel of Phase 4 (Days 9 and 10), on all 107 lines: Day 9 stage 36 of 38, cause 29 of 38,
  made 38 of 38 agree; Day 10 stage 69 of 69, cause 47 of 69 (48 after D10.62 was changed to `process`),
  made 69 of 69. The rater put 30 brief and test faults under `implementation` where the Days put
  `process`, as at Days 7 and 8; those tags kept, with reasons in Day 10's Notes.
- Token figures: partial. The `dashboard-data` branch holds 6 rows for Day 10, all dated 28 Dec 2026
  (main 2, implementer, track-reviewer, spec-auditor, plan-auditor): 711,071 output tokens, 648 replies,
  $30.31 at list prices. Not every session of the Day has a row.
- By hand: not yet seen. Verify's six steps on two devices and in Supabase are the rest of Phase 4's
  "Done when" (H10.3).
- What Day 10 showed: the spec-auditor found 24 faults in the spec before any code, 10 of them in its
  rechecks of the fixes, and the track-reviewer 39 more, 24 of them on a brief. Two were the spec's
  still (D10.33, D10.58): a split CI's seen-red check does not know, and a Red today an earlier track
  made stale.

### Day 11: the look of yusup.dev (Phase 5)

- Merged: the spec change (#151) and tracks A to C (#155, #161, #165), and two area PRs that unblocked
  them: #153 (the frozen-files check stopped on a comment's apostrophe) and #163 (the app's page may hold
  500 lines); this close is the seventh PR, against the spec's five. All 11 criteria ticked: 9 `new`, each
  seen red on `main`'s code before its track, and two `hold`, each broken on purpose.
- Breaks on purpose: 31, all recorded by the tracks with `break.py --record` in `specs/breaks/day-11.json`;
  #155 retired one break of an earlier criterion whose test took a Day 11 ID and #161 seven (`break.py --retire`).
- **Defects:** 49. auditor 27, track-reviewer 18, Track A 1, Track C 1, close 1, rehearsal 1.
  Causes: spec 30, process 18, implementation 1. Escapes: 0.
  Catchable earlier: 4 of 49 (D11.28 found by track-reviewer, catchable by auditor; D11.47 found by Track C, catchable by auditor; D11.48 found by close, catchable by review; D11.49 found by rehearsal, catchable by auditor).
- The blind relabel of Phase 5 (Day 11), on the 48 lines before CI's rehearsal added D11.49: stage 19 of 48, cause 34 of 48, made 46 of 48
  agree. The rater could not place 26 of the 27 audit lines in time (the blind file strips `at:`), and put 13
  brief and test faults under `implementation` where the Day put `process`, as at Days 7 to 10; every tag
  kept, with reasons in the closing PR's body.
- Token figures: none. The `dashboard-data` branch holds no row for Day 11, and `publish-counts.py` found
  no session of this project on the closing machine.
- By hand: not yet seen. Verify's three steps on the phone are the rest of Phase 5's "Done when" (H11.5).
- CI's rehearsal of the replay failed on the close's first push: a comment on a Verify line is the output the
  replay wants (D11.49).
- What Day 11 showed: a Day of style alone still drew 27 spec faults before any code, and the spec's count of
  the page's lines was wrong twice (D11.28, D11.47): a count the spec-auditor did not rebuild, and the
  limit it hit was raised in an area PR (#163) rather than the style cut.

### Day 12: my notes on a word (Phase 6)

- Merged: the plan change (#170), the spec change (#171) and tracks 0 and A to E (#174, #175, #178, #179, #182,
  #185), two docs PRs with the answers to a session's question (#187, #198) and a second spec change (#201);
  this close is the twelfth PR, against the spec's eight. All 29 criteria ticked: 26 `new`, each seen red on
  `main`'s code before its track, and three `hold`, each broken on purpose. The Day had 29 criteria against the 24 a Day may have, a departure the
  maintainer took by merging the spec (D12.9).
- Breaks on purpose: 56 in `specs/breaks/day-12.json`, 55 recorded by the tracks and C12.1's by the close;
  the tracks pinned 31 breaks of earlier Days whose finds or test IDs they changed, and re-found 2.
- **Defects:** 72. auditor 23, track-reviewer 36, self 4, review 3, driver reviewer 2, close 3,
  rehearsal 1. Causes: process 42, spec 26, implementation 4. Escapes: 0.
  Catchable earlier: 11 of 72 (D12.44, D12.46, D12.50, D12.62, D12.66 to D12.72; the
  closing PR's body names the layer of each).
- Token figures, from the `dashboard-data` branch at API list prices: 15 rows for Day 12, $38.80 in all:
  main $20.18, track-reviewer $8.04, spec-auditor $7.55, plan-auditor $2.73, implementer $0.30.
  `publish-counts.py` found no session of this project on the closing machine, so the rows are those the
  sessions' hooks pushed.
- By hand: not yet seen. Verify's four steps on the phone and the computer are the maintainer's (H12.1).
- What Day 12 showed: the track-reviewer found 36 of the 72, 19 of them on a brief, and most of the rest were
  tests a break left green (D12.51 to D12.55, D12.63 to D12.65); C04.11's message was ordered by the spec,
  kept by an agent's answer (#187) and refused twice by the driver's reviewer (D12.67).

### Day 13: notes from a word's page (Phase 6)

- Merged: the plan change and the spec in one PR (#205) and tracks 0, A and B (#208, #211, #214); this close is the
  fifth PR, as the spec expected. All 12 criteria ticked: 10 `new`, each seen red on `main`'s code before its track,
  and two `hold`, each broken on purpose.
- Breaks on purpose: 18, all recorded by the tracks with `break.py --record` in `specs/breaks/day-13.json`. Track 0's
  split in `tooling/path-map.json` carried Day 12's three breaks on the moved code over; Track A recorded three of
  Days 3 and 10 again, and Track B Day 12's C12.26, whose report is the length of `index.html` and which no count of
  finds could see (D13.33).
- **Defects:** 34. auditor 9, track-reviewer 20, self 2, review 1, driver reviewer 2.
  Causes: process 22, spec 12. Escapes: 0.
  Catchable earlier: 5 of 34 (D13.9 found by track-reviewer, catchable by auditor; D13.10 found by track-reviewer, catchable by auditor; D13.11 found by track-reviewer, catchable by auditor; D13.33 found by driver reviewer, catchable by self; D13.34 found by driver reviewer, catchable by self).
- Token figures, from the `dashboard-data` branch at API list prices: 6 rows for Day 13, $7.66 in all:
  track-reviewer $3.65, main $2.47, spec-auditor $1.53, implementer $0.01. `publish-counts.py` found no session of
  this project on the closing machine, so the rows are those the sessions' hooks pushed, and fewer than the Day's
  sessions.
- By hand: not yet seen. Verify's three steps on the phone and the computer are the maintainer's (H13.1).
- What Day 13 showed: the track-reviewer found 20 of the 34, 9 of them on a brief; the two the driver's reviewer
  found were both about one earlier Day's break, re-recorded wrong and then pasted short in the PR body.

## What is being measured

| Question | Evidence it will be judged on |
| --- | --- |
| Does a track's reviewer find faults before code is written? | Day 1: 40 of 48 Defect lines found by the track-reviewer, 27 of them on a brief; Day 2: 17 of 26, 10 of them on a brief; Day 3: 24 of 35, 14 of them on a brief; Day 4: 22 of 33, 13 of them on a brief; Day 5: 30 of 55, 15 of them on a brief; Day 6: 14 of 29, 9 of them on a brief; Day 7: 21 of 44, 12 of them on a brief; Day 8: 53 of 82, 33 of them on a brief; Day 9: 20 of 38, 12 of them on a brief; Day 10: 39 of 69, 24 of them on a brief; Day 11: 18 of 49, 9 of them on a brief; Day 12: 36 of 72, 19 of them on a brief; Day 13: 20 of 34, 9 of them on a brief |

## Retrospective

# Day 06 — A new word file, and a backup

**Phase:** 2 · **Depends on:** Day 5 · **Expected PRs:** 6

## Goal
The maintainer replaces the word file without losing progress, and can save the progress as a file
and load it again on another phone.

## In scope
- Tests that hold what a new word file does to the progress there is.
- `app/progress.js`: the backup's text and reading one. `app/schedule.js`: its presses.
- `app/backup-view.js`, new: the Backup screen. `app/views.js` is 341 lines of its 400, so the
  screen goes in a file of its own. Track B adds `export { backupView } from "./backup-view.js";` to `app/views.js`
  (an `import` nothing uses fails the style check), so that C01.15's test,
  which follows imports from `index.html`, reaches it; Track C's `pageView` draws it.
- `app/views.js`: a fourth tab. `app/main.js`: saving and picking the file.
- `app/schedule.js`: a retired word's start no longer counts against the new words a day (C06.13).
- `tests/page.test.js`: C05.12's test is retired; C06.11's takes its place (Track C).

## Out of scope
- Joining two phones' progress: a loaded backup replaces, it does not merge.
- Carrying progress from an old spelling to a corrected one: it is a new word (`plan.md`).
- Saving a copy by itself, or reminding: no notifications (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | a new word file: C06.1–C06.4, C06.14, C06.15 |
| A | | the backup's text and its presses, and a retired word's start: C06.5–C06.8, C06.13 |
| B | | the Backup screen, `app/backup-view.js`: C06.9, C06.10, C06.12 |
| C | | the fourth tab, and saving and picking the file in `app/main.js`: C06.11 |

Track B was one track of four criteria and `app/main.js`; Day 5's tracks came to 327 to 394
changed lines each, so the tab and the page's file handling are a Track C of their own.

## The backup, exactly

The file `woordjes-2026-12-26.json`, the day being that of the press:

```json
{"app":"woordjes","saved":"2026-12-26","progress":{"version":1,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}}
```

`backupOf(progress, day)` gives `{ name, text }`, the name and the text above. `readBackup(text)`
gives `{ saved, progress }` or `{ problem }`. The `progress` inside is checked by `readProgress`
(on `JSON.stringify` of it), so a backup is held to what saved progress is held to; version 1 is
the only version there is, so no backup needs bringing up to date yet.

The presses, all of them `act(state, action, data, day, save)`:

| Action | From | Gives |
|---|---|---|
| `{ to: "backup" }` | any screen with tabs | `{ screen: "backup", message: "", progress }`, with `problem` when the state has one |
| `{ to: "pickBackup", text }` | `backup` | the same state with `picked: readBackup(text)`; no `save` |
| `{ to: "keep" }` | `backup` | the same state without `picked`; no `save` |
| `{ to: "replace" }` | `backup`, with `picked.progress` | `save(picked.progress)` once; when it answers true, `{ screen: "today", topic: "", message: "", progress: picked.progress }`, with no `problem`; when not, the state as it was with C04.6's message |

`replace` with no `picked`, or a `picked` that is a `problem`, gives the state back and calls `save`
for nothing. A `problem` (C04.3) does not leave these four presses out, as it does the others.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C06.1 **hold** — With a row added to the word file and progress for the others, the added word is
      new: it is in the session as a new word, and every other word keeps its box and its day. To
      break: in `dueWords`, `if (entry && entry.due <= day)` → `if (!entry || entry.due <= day)`.
      Plan: P25 "an added row is a new word"
- [ ] C06.2 **hold** — With a row removed, its word is in no session, no box's count, no pair and not
      among those not started, and after the next answer the saved text still holds its progress as it
      was: the test reads `writeProgress` of the progress `save` was given. To break: in
      `writeProgress`, `{ ...progress, version: 1 }` → `{ ...progress, words: {}, version: 1 }`.
      Plan: P25 "in no session and no count, its progress kept"
- [ ] C06.3 **hold** — With the row back, the word has the box, day and misses it had, read through
      `readProgress(writeProgress(p))` of the progress C06.2's answer saved. To break: as C06.2.
      Plan: P25 "taken up again if the row returns"
- [ ] C06.4 **hold** — With a `Dutch` cell changed, the new spelling is a new word and the old one is as
      in C06.2; the row's other cells changed instead, the word keeps its progress. To break: in
      `session`, `const fresh = words.filter((w) => !progress.words?.[w.dutch]);` →
      `const fresh = words.filter((w) => !progress.words?.[w.english]);`.
      Plan: P25 "a changed `Dutch` cell is a new word and the old one retired"
- [ ] C06.5 **new** — `backupOf(progress, day)` gives the name and the text above, and `readBackup` of
      that text gives the same progress and day. Red today: no `backupOf`.
      Test: `C06.5:`
      Plan: P26 "a button saves the progress as one file"
- [ ] C06.6 **new** — `readBackup` refuses, each with its sentence and without throwing: text that is
      not JSON, the JSON `null`, `[]` and `"x"`, JSON with no `"app":"woordjes"`, a `saved` missing or
      not `YYYY-MM-DD`, a `progress` missing, one with a word in box 9 or a due day `x` (`This is not a
      Woordjes backup.`), and a progress of version 2 (`This backup was saved by a newer version of
      the page.`). Red today: no `readBackup`.
      Test: `C06.6:`
      Plan: P27 "a file that is not a backup, or one of a later version than the page knows, is refused"
- [ ] C06.7 **new** — `{ to: "backup" }` opens the Backup screen, and `pickBackup` there sets `picked`
      to `readBackup`'s result, a good file's or a refused one's, changes no progress and calls `save`
      for nothing; `keep` takes `picked` away, nothing else changed. Red today: `act` knows no
      `backup`, so the screen is not opened. (Already true, as an unknown `to` gives the state back:
      no `save` for `pickBackup` or `keep`.)
      Test: `C06.7:`
      Plan: P27 "loading one shows what it holds before it replaces anything"
- [ ] C06.8 **new** — `replace` calls `save` once with the backup's progress, and gives the Today
      state that holds it, settings included, from a state with a `problem` too, the `problem` gone;
      when it is not saved, the state stays as it was, with C04.6's message; with nothing good picked
      it gives the state back and calls `save` for nothing. Red today: `act` knows no `replace`.
      Test: `C06.8:`
      Plan: P26 "a backup file saved and loaded from the page"
- [ ] C06.9 **new** — `backupView(state)` says `Your progress is only on this phone.` and has `Save a
      backup file` and a file field; with a good file picked, the number of entries under `words` in
      the file's progress and in this phone's (retired words included: both are what a replace
      swaps), the day the file was saved, `Replace my progress` and `Keep what I have`; with a refused
      file, its sentence and neither button. Red today: no `app/backup-view.js`.
      Test: `C06.9:`
      Plan: P27 "loading one shows what it holds before it replaces anything"
- [ ] C06.10 **new** — When the saved progress cannot be read (C04.3), `backupView` shows the
      problem's sentence, has no `Save a backup file`, and still has the file field and, with a good
      file picked, the file's count and day with no count for this phone, and `Replace my progress` (that `replace` then puts the page back in use is C06.8's).
      Red today: no `app/backup-view.js`.
      Test: `C06.10:`
      Plan: P18 "progress is never dropped silently"
- [ ] C06.11 **new** — The tabs are `Today`, `Maps`, `Pairs` and `Backup`, the open one marked
      `aria-current="page"`: `Today` on `today` and `done`, `Maps` on Day 3's three screens, `Pairs`
      on `pairs` and `both`, `Backup` on `backup`; a card and a drill have none. `pageView(state, data,
      day)` ends with the screen's own view: `todayView(state, data, day)` on `today`, with the `day`
      it was given, `pairsView` on `pairs`, `bothView` on `both`, `doneView` on `done`, `backupView`
      on `backup` and Day 3's views on its screens; on a card it is `cardView` alone and on a drill
      `pairView` alone. Red today: there is no `Backup`. (Already true: a card and a drill have no
      tabs, and the page opens on Today, C05.14.)
      Test: `C06.11:`
      Replaces: C05.12 — was: three tabs, without `Backup`; its test in `tests/page.test.js` is retired
      Plan: P26 "a backup file saved and loaded from the page"
- [ ] C06.12 **hold** — C01.5's and C01.15's tests pass with the new code. To break, one each: call
      `document.` in `backupView` (C01.5); import `/app/progress.js` in `app/backup-view.js` by an
      absolute path (C01.15).
      Plan: P03 "A test holds it"
- [ ] C06.13 **new** — Only the words the word file has count as started that day against the new
      words a day, in any topic: with `newPerDay` 1 and a retired word started that day, `session`
      offers the one new word, and `today()` counts it as new. Red today: `session` gives `[]`, as
      every entry started that day counts (Day 2's Notes, handed to Day 6).
      Test: `C06.13:`
      Plan: P25 "in no session and no count"
- [ ] C06.14 **hold** — With a word whose `Topic` is empty, Today's topic choices are `All topics` and the
      named topics, and no choice of an empty topic but `All topics`. To break: drop
      `.filter((x) => x !== "")` from `todayView`'s topics.
      Test: `C06.14:`
      Plan: P15 "A topic chosen on the Today screen narrows both to that `Topic`."
- [ ] C06.15 **hold** — When the pair under the drill left the word file between `compare` and `choose`,
      `choose` gives the state back and calls `save` for nothing. To break: drop `!link ||` from
      `choose`'s guard.
      Test: `C06.15:`
      Plan: P25 "a removed row is retired"

## By hand
The maintainer, on the phone, after Track B merges; the closing PR's Notes say what was seen.
- Save a backup, note Today's numbers, clear the site's data, load the backup: the same numbers.
- The same with the page opened from the home screen, once Day 7 puts it there.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in 1 2 3 4 5 6 7 8 9 10 11 13 14 15; do grep -rq "C06\.$i:" tests || { echo "no test is titled C06.$i:"; exit 1; }; done
```

## Notes
- **Why Track 0 is all `hold`.** Progress is kept by `Dutch` (Day 2) and a word the file has not is in
  no session (C02.5) and no count (C05.7), so the behaviour should be there already. No test yet
  replaces a whole file under existing progress. If one of the four fails on `main`, it is a defect
  of the earlier Day: it becomes `new` in a spec change, and the fix is a track of its own.
- C06.2's "no pair" is a link whose word is gone. CI refuses such a file (C01.9), so the test hands
  the rules the lists directly.
- **Differs from the mockup:** "last used today" is not shown for this phone's progress. No such day is
  saved, and adding it would be a second version of the format.
- **Assumed** — the phone's browser saves a file the page makes, and offers `.json` files in the file
  field, also when the page was opened from the home screen: not run: the maintainer, before Track B.
- **Decided here (Day 2's hand-off):** a retired word's start does not count against the new words a
  day (C06.13). The plan says a removed row is in "no count", and a retired word that still took a
  new word's place would be counted where the maintainer cannot see it.
- **Taken from H05.3 (Day 5):** the empty `Topic` (C06.14) and `choose` after the pair left the word
  file (C06.15). Both are true today, so both are holds in Track 0.
- **Not decided here:** `replace` from a "newer version" problem writes over that progress. C06.10's
  screen shows the problem's sentence above the button; a warning of its own would be a criterion
  this spec does not have.
- **Hand-off to Day 7,** from the plan-auditor's read of Phase 2 at this Day's start, for Day 7's
  spec change: its In scope leaves out `app/main.js`, `index.html`, `.github/workflows/dashboard.yml`,
  `eslint.config.js` and what `scripts/site.js` must copy; C07.12 holds C01.15's test, whose usage
  line `--version` would tempt a change to; C07.1's "exactly the files in the folder" and "The cache,
  exactly"'s "every file it copied" differ when the folder already holds files; and C07.11's
  `Replaces: C05.12` now replaces C06.11, which restates C05.12 whole.
- **Defect** D06.1 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C06.1's, C06.2's and C06.4's breaks named no edit that can be made: `session` holds no boxes, `writeProgress` is never given the word list, and a word has no row number.
- **Defect** D06.2 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · Day 2's hand-off (does a retired word's start still count) and Day 5's H05.3 were not in the spec, and the plan's "no count" was not met by the code it called a hold.
- **Defect** D06.3 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No action, state or screen was named for picking, keeping and replacing a backup, and no criterion said `replace` clears a `problem`, so C06.10's half could be true or not at Track B's start.
- **Defect** D06.4 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C06.11 replaced C05.12 whole without restating which view `pageView` ends with on each screen, and named no edit of C05.12's test, which counts three tabs.
- **Defect** D06.5 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C06.6 gave no result for JSON `null`, `[]` or a bad `saved`, C06.9's "started words in the file" could be read two ways, and C06.12 gave no break for C01.15.
- **Defect** D06.6 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · Track B carried four criteria and `app/main.js` against Day 5's 327 to 394 lines a track, and `app/views.js`, at 341 of 400 lines, was to take the Backup screen.
- **Defect** D06.7 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · same-as: D05.5 · The Notes still said the week of use after Day 5 could put Day 7 first, though the plan's stops were lifted for this run and the week moved after Day 7.
- **Defect** D06.8 — found: auditor · at: recheck · cause: spec · made: Day 06 · catchable: auditor · The first fix gave C06.4 a break whose find is in `app/schedule.js` four times, C06.3 a break that does not reach a progress held in memory, C06.12 a C01.15 break on a file nothing imports in Track B, and C06.10 no count for this phone when there is no progress.
- **Defect** D06.9 — found: auditor · at: recheck · cause: spec · made: Day 06 · catchable: auditor · The second fix had Track B import `backupView` into `app/views.js` before anything there uses it, which ESLint's `no-unused-vars` refuses; Track B re-exports it instead.

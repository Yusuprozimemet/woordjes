# Day 06 — A new word file, and a backup

**Phase:** 2 · **Depends on:** Day 5 · **Expected PRs:** 5

## Goal
The maintainer replaces the word file without losing progress, and can save the progress as a file
and load it again on another phone.

## In scope
- Tests that hold what a new word file does to the progress there is.
- `app/progress.js`: the backup's text and reading one. `app/schedule.js`: its presses.
- `app/views.js`: the Backup screen, a fourth tab. `app/main.js`: saving and picking the file.

## Out of scope
- Joining two phones' progress: a loaded backup replaces, it does not merge.
- Carrying progress from an old spelling to a corrected one: it is a new word (`plan.md`).
- Saving a copy by itself, or reminding: no notifications (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | a new word file: C06.1–C06.4 |
| A | | the backup's text and its presses: C06.5–C06.8 |
| B | | the Backup screen: C06.9–C06.12 |

## The backup, exactly

The file `woordjes-2026-12-26.json`, the day being that of the press:

```json
{"app":"woordjes","saved":"2026-12-26","progress":{"version":1,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}}
```

`readBackup(text)` gives `{ saved, progress }` or `{ problem }`. Its `progress` is read by
`readProgress`, so a backup of an older version will be brought up to date as saved progress is.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C06.1 **hold** — With a row added to the word file and progress for the others, the added word is
      new: it is in the session as a new word, and every other word keeps its box and its day. To
      break: give a word with no progress box 1 in `session`.
      Plan: P25 "an added row is a new word"
- [ ] C06.2 **hold** — With a row removed, its word is in no session, no box's count, no pair and not
      among those not started, and after the next answer the saved text still holds its progress as it
      was. To break: have `writeProgress` drop the words the file has not.
      Plan: P25 "in no session and no count, its progress kept"
- [ ] C06.3 **hold** — With the row back, the word has the box, day and misses it had. To break: as
      C06.2.
      Plan: P25 "taken up again if the row returns"
- [ ] C06.4 **hold** — With a `Dutch` cell changed, the new spelling is a new word and the old one is as
      in C06.2; the row's other cells changed instead, the word keeps its progress. To break: key the
      progress by the row's number.
      Plan: P25 "a changed `Dutch` cell is a new word and the old one retired"
- [ ] C06.5 **new** — `backupOf(progress, day)` gives the name and the text above, and `readBackup` of
      that text gives the same progress and day. Red today: no `backupOf`.
      Test: `C06.5:`
      Plan: P26 "a button saves the progress as one file"
- [ ] C06.6 **new** — `readBackup` refuses, each with its sentence: text that is not JSON, JSON with no
      `"app":"woordjes"`, one with a word in box 9 or a due day `x` (`This is not a Woordjes backup.`),
      and a version later than the page knows (`This backup was saved by a newer version of the
      page.`). Red today: no `readBackup`.
      Test: `C06.6:`
      Plan: P27 "a file that is not a backup, or one of a later version than the page knows, is refused"
- [ ] C06.7 **new** — Picking a file changes no progress and calls `save` for nothing: a good one shows
      what it holds, a refused one its sentence. `keep` closes it with nothing changed. Red today:
      `act` knows no `pickBackup`.
      Test: `C06.7:`
      Plan: P27 "loading one shows what it holds before it replaces anything"
- [ ] C06.8 **new** — `replace` calls `save` once with the backup's progress, and the state then holds
      it, settings included; when it is not saved, the old progress stays, with C04.6's message. Red
      today: `act` knows no `replace`.
      Test: `C06.8:`
      Plan: P26 "a backup file saved and loaded from the page"
- [ ] C06.9 **new** — The Backup screen says `Your progress is only on this phone.` and has `Save a
      backup file` and a file field; with a good file picked, the number of started words in the file
      and on this phone, the day the file was saved, `Replace my progress` and `Keep what I have`. Red
      today: no `backupView`.
      Test: `C06.9:`
      Plan: P27 "loading one shows what it holds before it replaces anything"
- [ ] C06.10 **new** — When the saved progress cannot be read (C04.3), the Backup screen has no `Save a
      backup file`, still takes a file, and `replace` puts the page back in use. Red today: no
      `backupView`.
      Test: `C06.10:`
      Plan: P18 "progress is never dropped silently"
- [ ] C06.11 **new** — The tabs are `Today`, `Maps`, `Pairs` and `Backup`, the open one marked
      `aria-current="page"`, on every screen but a card and a drill; the page opens on `Today`. Red
      today: there is no `Backup`.
      Test: `C06.11:`
      Replaces: C05.12 — was: three tabs, without `Backup`
      Plan: P26 "a backup file saved and loaded from the page"
- [ ] C06.12 **hold** — C01.5's and C01.15's tests pass with the new code. To break: call `document.` in
      `backupView`.
      Plan: P03 "A test holds it"

## By hand
The maintainer, on the phone, after Track B merges; the closing PR's Notes say what was seen.
- Save a backup, note Today's numbers, clear the site's data, load the backup: the same numbers.
- The same with the page opened from the home screen, once Day 7 puts it there.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 11); do grep -rq "C06\.$i:" tests || { echo "no test is titled C06.$i:"; exit 1; }; done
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
- If the week of use after Day 5 puts Day 7 first, this spec's tabs and its "Depends on" change.

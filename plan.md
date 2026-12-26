# Woordjes plan

<!-- plan.md says what and why; the day specs in specs/ say how. It changes rarely, and only in a
plan-change PR. Keep it short. -->

Woordjes is a page on a phone that asks its one user a few Dutch words every day and brings each
word back just before it would be forgotten. It has no server, no sign-in and no cost, and it
works without a connection. It is also the first app to carry the dashboard built
in agentic-workflow-driver, which came with the kit (see "The dashboard").

## Verdict: the cards are easy; the dates, a word file that changes and data kept only on a phone are hard

It starts as an empty repository copied from the agentic-workflow-kit and ends as a static page,
published by GitHub Pages, that reads one word file and keeps the user's progress on the phone.
Showing a card and two buttons is easy. The hard part is that everything worth getting right is
invisible on the screen: which words are due on which day, what happens to progress when the
word file is replaced, and what is left when the phone's browser clears its data.

| Hard part | Why | Fix |
|---|---|---|
| **Dates** | "Due today" depends on the phone's clock and time zone, and a test that reads the real clock passes today and fails tomorrow | Phase 1: every rule takes the day as an argument, a local calendar date written `YYYY-MM-DD`; no rule reads the clock |
| **Screens as checks** | A criterion such as "the card looks right" cannot fail | All phases: the rules and the screens are functions with no page, storage or clock in them; a screen is a function from the state to text, and a press is a call of a rule; Node tests both |
| **The word file is messier than it looks** | Cells hold commas, quotes and line breaks; an export may start with a byte-order mark and end its lines with CRLF | Phase 0: the reader is tested on bytes written in the test, each case by name, and on the real file |
| **The word file changes** | Rows are added, removed and corrected while progress exists for the old rows | Phase 2: a word is known by its `Dutch` cell; an added row is new, a removed row is retired with its progress kept, a corrected spelling is a new word |
| **Progress lives only on the phone** | A browser can clear a site's saved data, and a change of the saved format can make old progress unreadable | Phase 2: a backup file saved and loaded from the page; the saved format carries a version from the first day it is written (Phase 1) |
| **An old page served from the cache** | A page that works offline keeps its files, so a new word file or a fix may not arrive | Phase 2: the cache is named by a version the publishing sets, and a new version replaces the old one |
| **One site, two pages** | GitHub Pages gives a repository one site, and the kit's dashboard takes it | Phase 0: one workflow publishes both, the app at the address itself and the dashboard under `/dashboard/` |

## Decisions made before the work

Decided by the maintainer on 26 Dec 2026:

- **Dutch words only.** One list, no other subject.
- **The words come from one file in the repository,** `words/words.csv`, exported from the
  maintainer's word list. To add words the file is replaced in a pull request. Words are never
  added or edited in the app.
- **Progress is kept on the phone only.** No server, no account, no sync between devices.
- **One way of practising: a flashcard the user judges.** Two buttons, "knew it" and "did not".

Proposed with the plan and accepted with it the same day; each can be overturned in a plan-change
PR:

- **The card shows the meaning first** (`English`), and the back shows the word (`Dutch`) with
  its `Example`, `Grammar` and `Notes`. Recalling the Dutch is the harder direction. A setting
  turns the card round.
- **Five boxes.** A word never shown is new. "Knew it" moves a word one box up (a new word into
  box 1) and box 5 keeps it; it is due again after its box's interval: 1 day, 3 days, 7 days, 14
  days, 30 days. "Did not" puts it in box 1, due the next day, and adds one to its misses. A word
  is shown once in a session, whatever the answer.
- **A day's session** is every word due on that day or earlier, the longest overdue first, then
  new words: 8 a day (a setting), less those already started that day, the oldest `Learned` date
  first, then the file's order. A topic chosen on the Today screen narrows both to that `Topic`.
- **The word file's columns are found by name, in any order:** `Dutch`, `English`, `Example`,
  `Category`, `Topic`, `Grammar`, `Notes`, `Learned`. Other columns are ignored. `Dutch` and
  `English` are required in every row, and no two rows share a `Dutch` cell.
- **A bad word file cannot merge.** `node app/check-words.js words/words.csv` names each refused
  row by its number and exits 1, and CI runs it; so the app never meets a file it would refuse.
- **A word is known by its `Dutch` cell.** Progress is saved under it.
- **Plain JavaScript modules, no framework and no build step.** The files in the repository are
  the files the phone loads. Nothing the phone loads comes from a package: `package.json` has no
  `dependencies`. Tools for the style check may be `devDependencies`.
- **Tests run on Node's own test runner** (`node --test`, through `npm test`), so the kit's
  "Track tests seen red" runs with `TRACK_RED_RUNNER=npm`. No browser in CI.
- **Progress is one JSON value in the browser's `localStorage`,** with a version number in it.
- **A public repository, published by GitHub Pages.** The word list and its notes are public
  with it.
- **The Days run on the kit's workflow,** by hand or under agentic-workflow-driver, at the
  level the maintainer sets for each run. The app is small enough for one session; it takes the
  workflow so that the dashboard has a real plan, real specs and real pull requests to draw.

## Target structure

```
index.html            the page: one file, it loads app/main.js
manifest.webmanifest  what the phone needs to put the page on its home screen (Phase 2)
sw.js                 keeps the page's files for use without a connection (Phase 2)
app/
  words.js            reads and checks the word file
  check-words.js      the command CI runs on words/words.csv
  schedule.js         the rules: the boxes, what is due, a day's session, what a press does
  progress.js         the saved progress: its format and version, a new word file, the backup file
  views.js            each screen as text, from the state
  main.js             the only file that touches the page, the storage and the clock
words/
  words.csv           the maintainer's word list
tests/                Node tests, one file for each file of app/
dashboard/            the dashboard, which came with the kit (see "The dashboard")
tooling/ specs/ docs/ .claude/ .github/    the kit's workflow
plan.md
```

## Phases

Each phase is a series of <400-line PRs, so CI stays green.

### Phase 0 — Skeleton
**Goal:** a repository where the kit's workflow runs on JavaScript, a page that opens on the
phone, and the word file read.
- The kit's set-up: every `PROJECT:` placeholder filled, the project's own test workflow, the
  required checks, `TRACK_RED_RUNNER=npm`, a style check, Pages built by GitHub Actions.
- `words/words.csv`, the maintainer's export, and `app/words.js` that reads it: quoted cells,
  commas and line breaks inside quotes, a byte-order mark, CRLF endings, the columns by name.
  `app/check-words.js` refuses a row with an empty `Dutch` or `English` cell and a `Dutch` cell
  seen in an earlier row, naming the row's number.
- A page at the site's address that reads the word file and shows how many words it holds. The
  kit's dashboard is published under `/dashboard/` by the same workflow.
- **Done when:** `npm test` passes in CI; `python tooling/start/setup-check.py` exits 0;
  `node app/check-words.js words/words.csv` exits 0 and prints a count of words, and the page at
  the site's address shows the same count.

### Phase 1 — Practice
**Goal:** a daily session the maintainer can use on the phone.
- Day 2, the rules, with no screen: the boxes and their intervals, which words are due on a
  given day, a day's session and its order, what each press does to a word.
- Day 3, the practice screen: the day's cards one at a time, turn, two buttons, the end of the
  session; progress saved after every press, with its version.
- Day 4, the Today screen: how many words are due, how many are new, how many are in each box,
  and a topic to narrow the session; the setting that turns the card round and the setting for
  new words a day.
- **Done when:** `npm test` passes in CI, and one of its tests plays 40 days of presses on a
  word list written in the test and compares each day's session with the one written beside it;
  by hand on the phone, after a session, closing the page and opening it again shows the same
  counts and no card of that session again.

### Phase 2 — Safe to rely on
**Goal:** the maintainer can add words, change phones and lose the connection without losing
progress.
- Day 5, a new word file: an added row is a new word; a removed row is retired, in no session
  and no count, its progress kept and taken up again if the row returns; a changed `Dutch` cell
  is a new word and the old one retired. The backup file: a button saves the progress as one
  file, and loading one shows what it holds before it replaces anything; a file that is not a
  backup, or one of a later version than the page knows, is refused and nothing changes.
- Day 6, without a connection: the page, its scripts and the word file are kept on the phone,
  under a cache named by a version the publishing sets; the page can be put on the home screen.
  The Words screen: every word with its box and the day it is next due, a search, and the words
  missed three times or more with their notes.
- **Done when:** `npm test` passes in CI, with tests for each case of the new word file and the
  backup file; by hand on the phone, with the connection off, the page opens and a session runs
  to its end; and after a backup is saved, the site's data cleared and the backup loaded, the
  Today screen shows the counts it showed before.

## Stopping points

- **Day 1 (Phase 0) is a stopping point.** No project from the kit has been JavaScript. The
  maintainer opens the page on the phone, and the plan-auditor reads the plan against what Day 1
  showed about the kit's checks on this stack, before any rule is written. The
  dashboard is checked at this stop, not built (see "The dashboard").
- **Day 4 (Phase 1) is a stopping point.** The maintainer uses the app for a week. What that week
  shows decides what Phase 2 builds and in what order; stopping here, with a working daily
  session, is a valid end.

## Constraints

- No file of `app/` except `main.js` reads the clock, the page or the storage. A test holds it.
- `package.json` has no `dependencies`, and there is no build step.
- Tests never use the network.
- The saved progress carries a version. A change of its format is a new version with a step
  that reads the old one; progress is never dropped silently.
- A press is saved before the next card is shown.
- The kit's files in this repository (`tooling/`, `dashboard/`, `.claude/`, `.github/`,
  `specs/README.md`) stay as copied, except the `PROJECT:` placeholders, what the kit leaves to
  the project, and the publishing workflow. A fault of the kit found here is recorded in the
  day's Notes and fixed in the kit's repository.

## What we are not doing

- **No typed answers, no multiple choice, no gap to fill.** One way of practising in this plan.
- **No other subject than Dutch words.**
- **No server, account or sync.** A static page and a file.
- **No LLM.**
- **No adding or editing words in the app.** The word file is the only place words are written.
- **No reminders or notifications.**

## The dashboard

Not a phase and not a Day. The dashboard came with the kit at its tag `kit-v3`, in `dashboard/`:
it is agentic-workflow-driver's at the tag `dashboard-v3`, adapted by the kit, so no port is left
to do here. Every merge to `main` publishes it, at the site's address until Day 1 moves it under
`/dashboard/`. The counts of the sessions, which git and GitHub do not hold, are pushed to the
public `dashboard-data` branch.

- **One rule keeps it reusable:** nothing about woordjes sits inside `dashboard/` except its
  project file (`dashboard/config.json`) and its tables. A second app then takes the folder as it
  is.
- **Checked, not built, at the stops:** at the Day 1 stop the page under `/dashboard/` draws Day 1
  as git and GitHub have it, and its tests pass in CI; at the Day 4 stop, the same for
  Days 2 to 4. A fault found there is fixed in the kit's repository.

## Unverified

Written on 26 Dec 2026 without these being checked:

- **The word file was not read for this plan.** Its columns are taken from an earlier plan of
  19 Dec 2026, and the list held 636 words on 26 Dec. Day 1's spec reads the real export: the
  format of `Learned`, rows without it, and whether any `Dutch` cell is there twice.
- **The kit's checks on a JavaScript project.** The style check and the count of tests in
  `dashboard/config.json` have run on this one, on its set-up files only; `TRACK_RED_RUNNER=npm`
  has not yet run on a track. The Day 1 stop is for what they show.
- **How a criterion names a JavaScript test.** The replay after a close
  (`tooling/close/evidence.py`) finds a named test only as a Python class, so a criterion cannot
  yet cite a JavaScript test by name. Open: Day 1's spec settles it before the first close.
- **How long a phone's browser keeps a site's saved data,** and whether putting the page on the
  home screen changes it. To be checked on the maintainer's phone before Phase 2; the backup
  file is the guard either way.
- **The dashboard has not drawn a Day here.** It builds and publishes on this project, but no Day
  spec exists yet; the Day 1 stop is the first look at one.

## Course corrections

<!-- Added by plan-change PRs, newest first: what a stopping point or audit found, and what the
maintainer chose. Empty at the start. A stop's decisions go under their own heading,
"## Course correction after Phase N", N the stop item's phase: that heading lifts the stop. An
entry left here lifts it only if it names "Phase N"; one that names only the day does not. -->

- **26 Dec 2026, before Day 1: the kit was copied again at `kit-v3`** (PR #1), and it brought the
  dashboard this plan meant to port at the Day 1 stop. The maintainer chose: no port from
  agentic-workflow-driver; Day 1 publishes the page under `/dashboard/`; the stops after Day 1 and
  Day 4 check it and build nothing. The paths in this plan are the new copy's.

## Day-by-day specs

The phases are broken into day specs in [`specs/`](specs/). Read
[`specs/README.md`](specs/README.md) for the workflow.

1. Phase 0: Day 1. **Stop and evaluate.**
2. Phase 1: Days 2-4. **Stop and evaluate.**
3. Phase 2: Days 5-6.

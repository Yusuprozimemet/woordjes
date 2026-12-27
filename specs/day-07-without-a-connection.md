# Day 07 — Without a connection, and the Words screen

**Phase:** 2 · **Depends on:** Day 6 · **Expected PRs:** 6

## Goal
The page opens and a session runs with the phone offline, a new version replaces the old one by
itself, and the maintainer can look up any word and see which ones keep going wrong.

## In scope
- `sw.js`, new: keeps the site's files on the phone, under a cache named by a version.
- `scripts/site.js`: takes `--version`, and writes the version and the list of files into the
  published `sw.js`. `.github/workflows/dashboard.yml`: passes the commit's SHA.
- `app/main.js`: registers `sw.js` (Track A); sends the search as it is typed (Track D). It also reads
  and makes the backup file (Day 6, H06.2): neither changes, and neither needs the network.
- `eslint.config.js`: the service worker's names for `sw.js`.
- `manifest.webmanifest` and two icons, new, and the links in `index.html` (the manifest, and the
  192 pixel icon as `apple-touch-icon`): the page on the home screen. `scripts/site.js` copies the three (Track B).
- `app/words-view.js`, new: the Words screen and its search. `app/views.js` is 345 lines of its 400,
  so the screen goes in a file of its own, re-exported from `app/views.js` as `backupView` is.
- `app/schedule.js`: `act` opens the Words screen and takes the search (Track C). `app/views.js`: a
  fifth tab (Track D).
- `tests/page.test.js`: C06.11's test is retired; C07.11's takes its place (Track D).

## Out of scope
- The dashboard without a connection: `/dashboard/` is never kept.
- Telling the maintainer a new version is there: it is used at the next opening.
- Changing a word from the Words screen (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | `sw.js`, the version and the registration: C07.1–C07.6, C07.12's C01.16 break |
| B | | the home screen: C07.7, C07.12's C01.15 break |
| C | | the Words screen and its search, `app/words-view.js`, and `act`'s `words` and `search`: C07.8–C07.10, C07.12's C01.5 break |
| D | | the fifth tab, and the search's typing in `app/main.js`: C07.11 |

Track C was one track of five criteria with `schedule.js`, `main.js` and `page.test.js`; Day 5's
Track F, tabs and Today, came to 481 changed lines, so the tab and the page's typing are a Track D
of its own.

## The cache, exactly

`node scripts/site.js site --version <commit>` copies the app and writes into `site/sw.js` the
version and the list of every file it copied, `sw.js` itself left out: paths relative to the
folder, with `/` on every system (`app/main.js`). The cache is `woordjes-<version>`.

The tests run `scripts/site.js --version abc` into a new temporary folder and load the `sw.js` it
wrote, never the repository's, in Node's `vm`: no browser and no network. The context holds a fake
`self` with `location` `https://yusuprozimemet.github.io/woordjes/sw.js`, `addEventListener` (the
test keeps each handler), `skipWaiting` and `clients.claim` (each counts its calls); a fake
`caches` (`open`, `keys`, `delete`, `match`) whose caches hold what `put` was given; a fake `fetch`
that records each call's URL and options; and Node's own `Request`, `Response` and `URL`. An event
is a plain object with `waitUntil` or `respondWith`, whose promise the test awaits.

| Event | What `sw.js` does |
|---|---|
| install | for every file of the list, `fetch(<file resolved against self.location>, { cache: "reload" })`, past the browser's own cache, and `put` of the answer in `woordjes-<version>`; a rejected fetch or an answer that is not `ok` fails the install; then `self.skipWaiting()` |
| activate | deletes the other caches whose name starts with `woordjes-`, then `self.clients.claim()` |
| fetch | answers a GET for a file of the list from the cache, and one for the site's address itself (`https://yusuprozimemet.github.io/woordjes/`) with `index.html`'s entry; calls no `respondWith` for anything else |

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C07.1 **new** — `scripts/site.js site --version abc` writes a `sw.js` whose cache is
      `woordjes-abc` and whose list is exactly the files it copied but `sw.js`, each with `/`: a
      file already in the folder before the run is not in it; without `--version` the cache is
      `woordjes-dev`. The usage line, its text `usage: node scripts/site.js <folder>` and its exit 1
      stay as C01.15's test holds them, and a `--version` with no value takes it. `dashboard.yml`
      runs `node scripts/site.js site --version "$GITHUB_SHA"`. Red today: it takes no `--version`.
      Test: `C07.1:`
      Plan: P28 "under a cache named by a version the publishing sets"
- [ ] C07.2 **new** — After install, the fake cache `woordjes-abc` holds every file of the list,
      each fetched once with `cache: "reload"`, and `skipWaiting` was called once. Red today: `sw.js`
      does not exist.
      Test: `C07.2:`
      Plan: P28 "the page, its scripts and the word file are kept on the phone"
- [ ] C07.3 **new** — When one file's fetch is rejected, and again when one answers 404, install
      fails and the cache `woordjes-old` is as it was. Red today: no `sw.js`.
      Test: `C07.3:`
      Plan: P29 "a new version replaces the old one"
- [ ] C07.4 **new** — Activate deletes `woordjes-old`, and keeps `woordjes-abc` and another project's
      `other-1`. Red today: no `sw.js`.
      Test: `C07.4:`
      Plan: P29 "a new version replaces the old one"
- [ ] C07.5 **new** — With `fetch` failing, the site's address, `index.html` and `words/words.csv` are
      answered from the cache; a request under `dashboard/`, one for another host and one that is not
      a GET are not answered by `sw.js` at all (no `respondWith`). Red today: no `sw.js`.
      Test: `C07.5:`
      Plan: P30 "with the connection off, the page opens and a session runs to its end"
- [ ] C07.6 **new** — `main.js` registers `sw.js` by a relative path, and a browser without service
      workers still opens the page: the call stands behind a check that they exist. The test reads the
      file's text with its comments removed, so a commented-out call does not pass. Red today:
      `main.js` does not name `sw.js`.
      Test: `C07.6:`
      Plan: P28 "the page, its scripts and the word file are kept on the phone"
- [ ] C07.7 **new** — `index.html` links `manifest.webmanifest`; it is JSON with `name` `Woordjes`,
      `display` `standalone`, `start_url` and `scope` `./`, and a 192 and a 512 pixel PNG icon,
      each there at the size it says (read from the PNG's header); `index.html` links the 192 pixel
      one as `apple-touch-icon`. `scripts/site.js` copies the manifest and both icons, and the
      `sw.js` it writes lists them. Red today: no manifest.
      Test: `C07.7:`
      Plan: P31 "the page can be put on the home screen"
- [ ] C07.8 **new** — The Words screen lists every word of the file in its order with `Dutch`,
      `English`, `Box 3` and `due 2 Jan`, `due today` for one due that day or earlier, and `New` with
      `not started` for a new one. A word the file has not is not listed. With a `problem`, the
      screen is the problem's sentence alone. Red today: no `wordsView`.
      Test: `C07.8:`
      Plan: P32 "every word with its box and the day it is next due"
- [ ] C07.9 **new** — A search keeps the words whose `Dutch` or `English` holds the text, whatever its
      case or accents (`cafe` finds `café`) and with the spaces around it cut; an empty one keeps all;
      one that finds nothing says `No word matches.` The search is the `words` screen's `search`
      field, set by `act` on `{ to: "search", text }`; `{ to: "words" }` opens the screen with
      `search` `""`. `findWords(words, text)`, in `app/words-view.js`, returns the words kept, in
      the file's order. Red today: no `findWords`.
      Test: `C07.9:`
      Plan: P32 "a search, and the words missed three times or more with their notes"
- [ ] C07.10 **new** — Above the list, `Missed three times or more` holds the words with 3 misses or
      more, most first and equal ones in the file's order, each with `Missed 4 times` and its `Notes`;
      not a word with 2, nor one whose entry has no `misses` (0), nor a word the file has not; no
      heading when there is none, and none while `search` is not empty. Red today: no `wordsView`.
      Test: `C07.10:`
      Plan: P32 "the words missed three times or more with their notes"
- [ ] C07.11 **new** — The tabs are `Today`, `Maps`, `Pairs`, `Words` and `Backup`, the open one marked
      `aria-current="page"`: `Today` on `today` and `done`, `Maps` on Day 3's three screens, `Pairs`
      on `pairs` and `both`, `Words` on `words`, `Backup` on `backup`; a card and a drill have none.
      `pageView(state, data, day)` ends with the screen's own view: `todayView(state, data, day)` on
      `today`, with the `day` it was given, `wordsView(state, data, day)` on `words`, `pairsView` on
      `pairs`, `bothView` on `both`, `doneView` on `done`, `backupView` on `backup` and Day 3's views
      on its screens; on a card it is `cardView` alone and on a drill `pairView` alone. The page
      opens on `Today`. Red today: there is no `Words`.
      Test: `C07.11:`
      Replaces: C06.11 — was: four tabs, without `Words`; its test in `tests/page.test.js` is retired
      Plan: P32 "The Words screen"
- [ ] C07.12 **hold** — C01.5's, C01.15's and C01.16's tests pass with the new code. To break, one
      each: `document.` in `wordsView` (C01.5, Track C); `scripts/site.js` leaves out
      `manifest.webmanifest` (C01.15, Track B); `dashboard.yml`'s `--build site/dashboard/index.html`
      step put before the copy (C01.16, Track A).
      Plan: P03 "A test holds it"; P09 "The files in the repository are the files the phone loads"

## By hand
The maintainer, on the phone; the closing PR's Notes say what was seen.
- Open the page once, turn the connection off, close it and open it: a session runs to its end.
- Put the page on the home screen and open it from there, with the connection off.
- After the next merge: the second opening shows the new version.
- Day 6's backup check once more, from the home screen.
- Type in the Words screen's search: each letter narrows the list, and the field keeps its focus.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 11); do grep -rq "C07\.$i:" tests || { echo "no test is titled C07.$i:"; exit 1; }; done
```

## Notes
- **Shared ground.** Every project page under `yusuprozimemet.github.io` shares one set of caches.
  Deleting "all caches but mine", as most examples do, would delete another project's: C07.4.
- **An old page and a new version.** The page loads all its files when it opens, so one that is open
  while a new version arrives goes on with the files it has, and the next opening is all new. The two
  are never mixed. GitHub Pages lets a browser keep a file for some minutes, hence `cache: "reload"`.
- **The one written file.** The published `sw.js` is the repository's with the version and the list
  written in: the one exception to P09 ("the files in the repository are the files the phone
  loads"), and the publishing's copy step is not a build of the app (P02). `plan.md` asks for it: the
  cache is named "by a version the publishing sets".
- **Assumed** — `sw.js`, published beside `index.html`, may answer for that whole folder, `dashboard/`
  included, which is why C07.5 leaves that path alone: not run: Track A, in a desktop browser on a
  local server, before its PR.
- **Assumed** — `navigator.serviceWorker.register("sw.js")`, called from the module `app/main.js`,
  resolves against the page, not the script: not run: Track A, in a desktop browser, before its PR.
- **Assumed** — the browser fetches `sw.js` afresh at each opening, past its own cache, and installs
  it when its bytes differ: that is "used at the next opening". Not run: Track A, in a desktop
  browser, before its PR; on the phone, the By hand line "after the next merge".
- **Assumed** — GitHub Pages lets a browser keep a file some minutes: not run: Track A, from the
  `Cache-Control` header of the published page, before its PR.
- **Assumed** — the phone's browser puts the page on the home screen from these manifest fields; iOS
  takes its icon from `apple-touch-icon` (C07.7): not run: Track B, on the
  phone, before its PR.
- **Assumed** — `$GITHUB_SHA` in `dashboard.yml` is the commit `actions/checkout` checked out, on a
  push, a `workflow_run` and a `workflow_dispatch` alike: not run: Track A, from the first run after
  its merge (the close reads the published `sw.js`'s version).
- **Taken from H06.2.** `app/main.js` reads a picked backup with `File.text()` and saves one through a
  link the page makes: neither asks the network, so both work offline unchanged. In scope names it.
- **Breaks to keep.** Every track runs `break.py --replay` on each entry of `specs/breaks/day-0*.json`
  whose `file` it edits, and pins with `break.py --retire <manifest> --what <what> --at <its base>`
  any whose find it rewrites. Today that is: Track A, Day 1's three `site.js` breaks (one
  `process.exit(1);` stays, and `copyFiles("words", ".csv")` if it can) and the `main.js` breaks of
  Days 1, 3, 4 and 5; Track C, Days 5 and 6's `carry(...)` finds beside `act`'s new routes; Track D,
  the same `main.js` breaks and Day 4's C04.13 find `data-to="maps"${current("maps")}` in the tabs.
  Track D also retires C06.11's test: it pins the seven entries of `specs/breaks/day-06.json` that
  run `^C06\.11:` the same way (Day 6's D06.23).
- **The search keeps its focus.** `draw()` replaces `#app`, which drops a focused field. `main.js`
  sends `{ to: "search", text }` on the field's `input` event, draws, and puts the focus and the
  caret back at the field's end. Only the By hand line checks it.
- `eslint.config.js` gives browser names to `app/` only: Track A adds `sw.js` with the service
  worker's.
- The two icons are drawn for this Day, from the mockups' blue sign with a `w`; the maintainer sees
  them in Track B's PR.
- Five tabs on a screen 390 pixels wide are 78 pixels each. The mockups never drew the five together:
  the maintainer looks at them on the phone.
- 636 rows are drawn at once. If typing in the search lags on the phone, drawing the first 100 with a
  button for the rest is a change of its own.
- **Spec change.** The spec-auditor's 17 findings, then the recheck's 3 and 3 notes, before any code; the lines that found something:
  C07.1, C07.2, C07.7, C07.10, C07.11, C07.12, In scope, Tracks, "The cache, exactly" and the Notes.
  Two notes were taken as known limits rather than tests: `sw.js` differs from the repository's (the
  Note "The one written file"), and C07.6 and C07.7's link stay checks of a file's text, with the By
  hand lines behind them.
- **Defect** D07.1 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · `Replaces: C06.11` retired all of C06.11 while C07.11 restated only its tab list: `pageView`'s view per screen, Today's `day` and a card or drill alone were left unguarded (same kind as D06.4).
- **Defect** D07.2 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No line named the retirement of C06.11's test in `tests/page.test.js`, which compares the whole tab list and fails once `Words` is added.
- **Defect** D07.3 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · The seven Day 6 breaks that run `^C06\.11:` would stop replaying once that test is retired, and no track was told to pin them.
- **Defect** D07.4 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · The tests' `sw.js` and fake were unsaid: the repository's `sw.js` with an empty list would pass C07.2, a bare `vm` has no `Request`, and the site's address needs a `location`.
- **Defect** D07.5 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No criterion checked that install takes over without waiting, on which "a new version replaces the old one by itself" depends.
- **Defect** D07.6 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · In scope left out `app/main.js`, `index.html`, `dashboard.yml`, `eslint.config.js`, `app/schedule.js` and `tests/page.test.js`, and H06.2 was not taken up.
- **Defect** D07.7 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · `--version` needs an argument check, and nothing said the usage line C01.15's test holds, and Day 1's `site.js` breaks, stay as they are.
- **Defect** D07.8 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · The Words screen in `app/views.js`, at 345 lines, would pass the 400-line limit.
- **Defect** D07.9 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · "Every file it copied" and "exactly the files in the folder" differ when the folder already holds a file, and the list's separator on Windows was unsaid.
- **Defect** D07.10 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · The Words screen with a problem, equal misses, an entry without `misses` and a word the file has not in the missed list were left unsaid.
- **Defect** D07.11 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No action or state field was named for the search, and redrawing `#app` on each key would drop the field's focus (same kind as D06.3).
- **Defect** D07.12 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C07.12 held three tests with one break that bit only C01.15, and its plan line missed P09.
- **Defect** D07.13 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · "A relative `start_url`" allowed one the worker does not answer, and nothing checked that the manifest and its icons are copied and listed.
- **Defect** D07.14 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · The browser behaviours the Day relies on (`register`'s path, the update at each opening, Pages' cache, the home screen's fields) were not listed as Assumed.
- **Defect** D07.15 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · Track C held five criteria with `schedule.js`, `main.js` and `page.test.js`, larger than Day 5's 481-line Track F.
- **Defect** D07.16 — found: auditor · at: recheck · cause: spec · made: Day 07 · catchable: auditor · The first fix gave C07.9 to Track C and `act`'s `search` and `words` routes, which its test calls, to Track D, so Track C's test would stay red.
- **Defect** D07.17 — found: auditor · at: recheck · cause: spec · made: Day 07 · catchable: auditor · The first fix's Assumed line said `index.html` links `apple-touch-icon`, which nothing linked or required.
- **Defect** D07.18 — found: auditor · at: recheck · cause: spec · made: Day 07 · catchable: auditor · The first fix's "Breaks to keep" left out Days 3 and 4's `main.js` breaks, Day 4's tabs break and Days 5 and 6's `act` breaks in files Tracks C and D edit.

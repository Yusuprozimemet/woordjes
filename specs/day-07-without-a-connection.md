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
- [x] C07.1 **new** — `scripts/site.js site --version abc` writes a `sw.js` whose cache is
      `woordjes-abc` and whose list is exactly the files it copied but `sw.js`, each with `/`: a
      file already in the folder before the run is not in it; without `--version` the cache is
      `woordjes-dev`. The usage line, its text `usage: node scripts/site.js <folder>` and its exit 1
      stay as C01.15's test holds them, and a `--version` with no value takes it. `dashboard.yml`
      runs `node scripts/site.js site --version "$GITHUB_SHA"`. Red today: it takes no `--version`.
      Test: `C07.1:`
      Plan: P28 "under a cache named by a version the publishing sets"
      Evidence: `grep -c "C07.1:" tests/sw.test.js` (#65); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `b9b3e4f`'s code: AssertionError [ERR_ASSERTION]: site.js refused --version (#65).
      broken: site.js ignores --version (C07.1) → AssertionError [ERR_ASSERTION]: the cache is not woordjes-abc (#65)
      broken: site.js lists one file less than it copied (C07.1) → AssertionError [ERR_ASSERTION]: the list is not the folder's files (#65)
- [x] C07.2 **new** — After install, the fake cache `woordjes-abc` holds every file of the list,
      each fetched once with `cache: "reload"`, and `skipWaiting` was called once. Red today: `sw.js`
      does not exist.
      Test: `C07.2:`
      Plan: P28 "the page, its scripts and the word file are kept on the phone"
      Evidence: `grep -c "C07.2:" tests/sw.test.js` (#65); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `b9b3e4f`'s code: AssertionError [ERR_ASSERTION]: site.js wrote no sw.js (#65).
      broken: the install fetches through the browser's cache (C07.2) → AssertionError [ERR_ASSERTION]: a file was not fetched with reload (#65)
- [x] C07.3 **new** — When one file's fetch is rejected, and again when one answers 404, install
      fails and the cache `woordjes-old` is as it was. Red today: no `sw.js`.
      Test: `C07.3:`
      Plan: P29 "a new version replaces the old one"
      Evidence: `grep -c "C07.3:" tests/sw.test.js` (#65); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `b9b3e4f`'s code: AssertionError [ERR_ASSERTION]: site.js wrote no sw.js (#65).
      broken: the install takes a 404 (C07.3) → AssertionError [ERR_ASSERTION]: Missing expected rejection: the install did not fail (#65)
- [x] C07.4 **new** — Activate deletes `woordjes-old`, and keeps `woordjes-abc` and another project's
      `other-1`. Red today: no `sw.js`.
      Test: `C07.4:`
      Plan: P29 "a new version replaces the old one"
      Evidence: `grep -c "C07.4:" tests/sw.test.js` (#65); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `b9b3e4f`'s code: AssertionError [ERR_ASSERTION]: site.js wrote no sw.js (#65).
      broken: activate deletes another project's caches (C07.4) → AssertionError [ERR_ASSERTION]: activate did not delete the old caches only (#65)
- [x] C07.5 **new** — With `fetch` failing, the site's address, `index.html` and `words/words.csv` are
      answered from the cache; a request under `dashboard/`, one for another host and one that is not
      a GET are not answered by `sw.js` at all (no `respondWith`). Red today: no `sw.js`.
      Test: `C07.5:`
      Plan: P30 "with the connection off, the page opens and a session runs to its end"
      Evidence: `grep -c "C07.5:" tests/sw.test.js` (#65); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `b9b3e4f`'s code: AssertionError [ERR_ASSERTION]: site.js wrote no sw.js (#65).
      broken: the site's address is not answered (C07.5) → AssertionError [ERR_ASSERTION]: offline, the site was not answered (#65)
      broken: the worker answers a POST (C07.5) → AssertionError [ERR_ASSERTION]: the worker answered POST index.html (#65)
- [x] C07.6 **new** — `main.js` registers `sw.js` by a relative path, and a browser without service
      workers still opens the page: the call stands behind a check that they exist. The test reads the
      file's text with its comments removed, so a commented-out call does not pass. Red today:
      `main.js` does not name `sw.js`.
      Test: `C07.6:`
      Plan: P28 "the page, its scripts and the word file are kept on the phone"
      Evidence: `grep -c "C07.6:" tests/sw.test.js` (#65); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `b9b3e4f`'s code: AssertionError [ERR_ASSERTION]: main.js does not register sw.js behind a check (#65).
      broken: main.js registers without the check (C07.6) → AssertionError [ERR_ASSERTION]: main.js does not register sw.js behind a check (#65)
- [x] C07.7 **new** — `index.html` links `manifest.webmanifest`; it is JSON with `name` `Woordjes`,
      `display` `standalone`, `start_url` and `scope` `./`, and a 192 and a 512 pixel PNG icon,
      each there at the size it says (read from the PNG's header); `index.html` links the 192 pixel
      one as `apple-touch-icon`. `scripts/site.js` copies the manifest and both icons, and the
      `sw.js` it writes lists them. Red today: no manifest.
      Test: `C07.7:`
      Plan: P31 "the page can be put on the home screen"
      Evidence: `grep -c "C07.7:" tests/home-screen.test.js` (#69); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `fb0639a`'s code: AssertionError [ERR_ASSERTION]: there is no manifest.webmanifest (#69).
      broken: site.js copies no manifest (C07.7) → AssertionError [ERR_ASSERTION]: site.js did not copy manifest.webmanifest (#69)
      broken: site.js copies no icons (C07.7) → AssertionError [ERR_ASSERTION]: site.js did not copy icons/icon-192.png (#69)
      broken: the manifest's display is browser (C07.7) → AssertionError [ERR_ASSERTION]: the manifest's display is not standalone (#69)
      broken: the 512 pixel icon is the 192 pixel file (C07.7) → AssertionError [ERR_ASSERTION]: the 512x512 icon is not a PNG of that size (#69)
      broken: index.html links no apple-touch-icon (C07.7) → AssertionError [ERR_ASSERTION]: index.html does not link the 192 pixel icon as apple-touch-icon (#69)
      broken: index.html links no manifest (C07.7) → AssertionError [ERR_ASSERTION]: index.html does not link the manifest (#69)
      broken: site.js copies the manifest but does not list it (C07.7) → AssertionError [ERR_ASSERTION]: the written sw.js does not list manifest.webmanifest (#69)
- [x] C07.8 **new** — The Words screen lists every word of the file in its order with `Dutch`,
      `English`, `Box 3` and `due 2 Jan`, `due today` for one due that day or earlier, and `New` with
      `not started` for a new one. A word the file has not is not listed. With a `problem`, the
      screen is the problem's sentence alone. Red today: no `wordsView`.
      Test: `C07.8:`
      Plan: P32 "every word with its box and the day it is next due"
      Evidence: `grep -c "C07.8:" tests/words-view.test.js` (#70); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `f4148f1`'s code: AssertionError [ERR_ASSERTION]: no wordsView (#70).
      broken: a word due earlier is not due today (C07.8) → AssertionError [ERR_ASSERTION]: a word due earlier is not due today (#70)
      broken: the month is one late (C07.8) → AssertionError [ERR_ASSERTION]: a later due day is not its day and month (#70)
      broken: a new word shows box 1 (C07.8) → AssertionError [ERR_ASSERTION]: a new word is not New and not started (#70)
      broken: the problem is not shown alone (C07.8) → AssertionError [ERR_ASSERTION]: with a problem the screen is not its sentence alone (#70)
      broken: the words action opens no screen (C07.8) → AssertionError [ERR_ASSERTION]: the words action does not open the Words screen (#70)
- [x] C07.9 **new** — A search keeps the words whose `Dutch` or `English` holds the text, whatever its
      case or accents (`cafe` finds `café`) and with the spaces around it cut; an empty one keeps all;
      one that finds nothing says `No word matches.` The search is the `words` screen's `search`
      field, set by `act` on `{ to: "search", text }`; `{ to: "words" }` opens the screen with
      `search` `""`. `findWords(words, text)`, in `app/words-view.js`, returns the words kept, in
      the file's order. Red today: no `findWords`.
      Test: `C07.9:`
      Plan: P32 "a search, and the words missed three times or more with their notes"
      Evidence: `grep -c "C07.9:" tests/words-view.test.js` (#70); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `f4148f1`'s code: AssertionError [ERR_ASSERTION]: no wordsView (C07.9 fails first on "no findWords", its Red today, #70) (#70).
      broken: the search minds accents (C07.9) → AssertionError [ERR_ASSERTION]: cafe does not find café (#70)
      broken: the search minds case (C07.9) → AssertionError [ERR_ASSERTION]: the search minds case or accents (#70)
      broken: the search keeps its spaces (C07.9) → AssertionError [ERR_ASSERTION]: the search keeps the spaces around it (#70)
      broken: the search does not look in the English (C07.9) → AssertionError [ERR_ASSERTION]: the search does not look in the English (#70)
      broken: a search that finds nothing says nothing (C07.9) → AssertionError [ERR_ASSERTION]: a search that finds nothing does not say so (#70)
      broken: the search action sets nothing (C07.9) → AssertionError [ERR_ASSERTION]: the search action does not set the search (#70)
      broken: the Words screen opens with no search field (C07.9) → AssertionError [ERR_ASSERTION]: the Words screen does not open with an empty search (#70)
      broken: the screen has no search field (C07.9) → AssertionError [ERR_ASSERTION]: the screen has no field with the search (#70)
      broken: the search changes another screen (C07.9) → AssertionError [ERR_ASSERTION]: the search changes a screen other than Words (#70)
- [x] C07.10 **new** — Above the list, `Missed three times or more` holds the words with 3 misses or
      more, most first and equal ones in the file's order, each with `Missed 4 times` and its `Notes`;
      not a word with 2, nor one whose entry has no `misses` (0), nor a word the file has not; no
      heading when there is none, and none while `search` is not empty. Red today: no `wordsView`.
      Test: `C07.10:`
      Plan: P32 "the words missed three times or more with their notes"
      Evidence: `grep -c "C07.10:" tests/words-view.test.js` (#70); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `f4148f1`'s code: AssertionError [ERR_ASSERTION]: no wordsView (#70).
      broken: words missed twice are missed (C07.10) → AssertionError [ERR_ASSERTION]: the missed words are not those with 3 or more (#70)
      broken: the missed words are not sorted (C07.10) → AssertionError [ERR_ASSERTION]: the missed words are not most first (#70)
      broken: the missed words show during a search (C07.10) → AssertionError [ERR_ASSERTION]: the missed words are shown during a search (#70)
      broken: the missed words have no notes (C07.10) → AssertionError [ERR_ASSERTION]: a missed word has no notes (#70)
      broken: the missed words sit below the list (C07.10) → AssertionError [ERR_ASSERTION]: the missed words are not above the list (#70)
      broken: a missed word without notes has an empty one (C07.10) → AssertionError [ERR_ASSERTION]: a missed word without notes has an empty one (#70)
- [x] C07.11 **new** — The tabs are `Today`, `Maps`, `Pairs`, `Words` and `Backup`, the open one marked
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
      Evidence: `grep -c "C07.11:" tests/page.test.js` (#71); `npm test` → `# pass 112`, `# fail 0` on the close's branch; seen red first on `be0ee46`'s code: AssertionError [ERR_ASSERTION]: the tabs are not Today, Maps, Pairs, Words and Backup (#71).
      broken: the page has no Words tab (C07.11) → AssertionError [ERR_ASSERTION]: the tabs are not Today, Maps, Pairs, Words and Backup (#71)
      broken: the Words tab goes to maps (C07.11) → AssertionError [ERR_ASSERTION]: the Words tab does not go to words (#71)
      broken: the Words screen marks no tab (C07.11) → AssertionError [ERR_ASSERTION]: on words aria-current is not on Words alone (#71)
      broken: the Words screen draws the maps (C07.11) → AssertionError [ERR_ASSERTION]: on words the page ends with the maps view (#71)
      broken: the Words screen counts a fixed day (C07.11) → AssertionError [ERR_ASSERTION]: on words the page does not pass the day 2027-01-09 (#71)
- [x] C07.12 **hold** — C01.5's, C01.15's and C01.16's tests pass with the new code. To break, one
      each: `document.` in `wordsView` (C01.5, Track C); `scripts/site.js` leaves out
      `manifest.webmanifest` (C01.15, Track B); `dashboard.yml`'s `--build site/dashboard/index.html`
      step put before the copy (C01.16, Track A).
      Plan: P03 "A test holds it"; P09 "The files in the repository are the files the phone loads"
      Evidence: `npm test` → `# pass 112`, `# fail 0` on the close's branch: C01.5's, C01.15's and C01.16's tests pass with `app/words-view.js`, the manifest and its icons, and `sw.js` in the publishing (#65, #69, #70).
      broken: the dashboard is built before the copy (C07.12, C01.16) → AssertionError [ERR_ASSERTION]: the copy, the folder, then the dashboard (#65)
      broken: site.js leaves out manifest.webmanifest (C07.12, C01.15) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#69)
      broken: wordsView reads the page (C07.12, C01.5) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#70)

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
- **The close.** All 12 criteria ticked: 11 `new`, each seen red on the code before its track, and
  the one `hold`, C07.12, broken on purpose once for each of its three tests. The 43 `broken:` lines
  were copied by a script from `specs/breaks/day-07.json`, which the tracks wrote with
  `break.py --record`; each ends with the PR whose body carries its `manifest:` line. Verify, run on
  the close's branch after `npm ci`: `npm test` 112 pass, 0 fail; `check-words.js` 636 words,
  70 groups, 121 links; every `C07.N:` title of the loop found.
- **Checked at the close: `$GITHUB_SHA`.** The published `sw.js` names the version
  `b15133db0cfc550e0261fe769c77225fafe049a5`, the merge commit of #71, whose `push` run of
  `dashboard.yml` published it. That Assumed holds for a push; a `workflow_run` and a
  `workflow_dispatch` have not run since Track A, so they stay not run.
- **Checked in Track A: GitHub Pages' cache.** The published page answered
  `Cache-Control: max-age=600` (#65): the Assumed holds, and `cache: "reload"` is why it does not
  matter.
- **By hand: not yet seen.** The five checks on the phone (offline after one opening; the home
  screen, offline; the new version at the second opening after a merge; Day 6's backup check from the
  home screen; the search narrowing at each letter with the field keeping its focus) are the
  maintainer's, and this unwatched session cannot report them. Nor were the Assumed lines that the
  Notes gave Tracks A and B to try before their PRs: no session had a desktop browser or a phone
  (#65, #69 each record it as a departure). `register("sw.js")` resolving against the page, the
  worker's reach over `dashboard/`, the browser fetching `sw.js` afresh, and the home screen's fields
  and `apple-touch-icon` are first checked by the By hand lines. `app/main.js`'s registration has
  only C07.6's text check, and its search typing no test at all (#71).
- **Departures in the tracks.** #65 was pushed by hand: the driver's token may not change workflow
  files, so the session parked (#64) and the maintainer pushed the branch unchanged. #65's tests
  clean up in a shared `afterEach`, not the brief's `finally`, and its fake leaves out `caches.match`,
  which the worker never calls. #69 found that "Breaks to keep" named no Track B entries (D07.28);
  its 7 entries were replayed. #70's test `load`s the missing file as an empty module, so the red is
  the spec's "no `wordsView`", not "no app/words-view.js". #71 retired C06.11's test and pinned
  Day 6's seven `^C06\.11:` breaks at `be0ee46`. #70 recorded its breaks before the track-reviewer
  read the diff, and its PR does not say so (D07.44).
- **Lines no test reaches**, judged small in the tracks: `sw.js`'s network fallback when the browser
  has dropped a cached file, `site.js`'s error for a `sw.js` missing a line it fills, the
  `--version --x` half of the usage check and `main.js`'s `.catch(() => {})` (#65); the escaping of
  `& < > "` in the Words screen and a search action without text (#70).
- **Local pre-push.** #69, #70 and #71 each saw "Every service is wired into compose and Prometheus"
  fail locally with 7 failures, and fail the same way on `main`; #65 traced it to `pyyaml` missing on
  the machine, and CI passed it each time.
- **The blind relabel of Phase 2** (Days 6 and 7, neither relabelled at its own close; `relabel.py
  compare`'s lines are in the closing PR). Agree: Day 6 stage 23, cause 17, made 23 of 29; Day 7
  stage 29, cause 28, made 29 of 44. Every tag is kept, by kind:
  - *Stage and made, the audit's lines* (D06.1 to D06.6, D07.1 to D07.15; the rater put
    `before_code` and `this`): the spec text they fault was written on Day 1, with the plan's Days,
    and the Days tag that `made: Day 01`, so an escape. The blind file strips `found:` and `made:`,
    and the text alone reads as the Day's own spec; kept, as Phase 1 kept its audit lines.
  - *Cause, `process` against `implementation`* (D06.10, .11, .12, .13, .16, .17, .19, .20, .21,
    .24, .26, .27; D07.19, .20, .21, .23, .24, .25, .29, .30, .33, .34, .37, .39, .40, .41, .43):
    faults in a brief's tests or a track's test or code, found before the merge. This repository tags
    them `process`, as Phase 1 did, so the counts stay comparable across the Days; the rater's
    reading is the other defensible one, and the split, 27 of 73 here, is the finding.
  - *Cause, `process` against `environment`* (D07.27): the brief ran prettier on a CRLF working tree.
    The tree is the machine's, but CLAUDE.md names the trap; the brief's not heeding it is kept
    `process`.
- **Hand-off** H07.1 → the maintainer: the By hand lines above, and the five tabs at 78 pixels each
  and the icons, are yours to look at on the phone; a keyboard that loses or doubles letters while
  composing is a spec change, since the spec sends the search on each `input` (#71).
- **Hand-off** H07.2 → the maintainer, for CLAUDE.md: the local `pre-push.py`'s "Every service is
  wired into compose and Prometheus" needs `pyyaml`, which `npm ci` does not install; three tracks
  in a row read its failure as the machine's. A line on installing it, as CI's workflow does, would
  spare the next session the check.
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
- **Defect** D07.19 — found: track-reviewer · at: Track A brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief compared the `fetch` options the worker builds with `deepEqual`, which fails on an object made in the `vm`'s realm even when the worker is right.
- **Defect** D07.20 — found: track-reviewer · at: Track A brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief had C07.2–C07.5 assert `site.js`'s status first, so on `main` they would fail on `--version`, not on the spec's Red today ("no `sw.js`").
- **Defect** D07.21 — found: track-reviewer · at: Track A brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief left C07.1's items in one or several tests, and the workflow's assert without a fixed message.
- **Defect** D07.22 — found: track-reviewer · at: Track A brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief left out C07.12's C01.16 break and the Notes' Assumed lines that Track A was to try before its PR.
- **Defect** D07.23 — found: track-reviewer · at: Track A diff · cause: process · made: Day 07 · catchable: track-reviewer · C07.1's backslash assert checked the paths the test joined itself, not the list `site.js` wrote, so a Windows `join` would have passed. It now reads the written `sw.js`.
- **Defect** D07.24 — found: track-reviewer · at: Track A diff · cause: process · made: Day 07 · catchable: track-reviewer · The draft PR said a failed install leaves no half-filled cache, but no test checked it. C07.3 now asserts it.
- **Defect** D07.25 — found: track-reviewer · at: Track A diff · cause: process · made: Day 07 · catchable: track-reviewer · Three assert messages each covered several cases (two usage checks, three offline answers, four requests left alone), so a break's report would not say which one failed. Each now names its case.
- **Defect** D07.26 — found: Track A · at: Track A build · cause: process · made: Day 07 · catchable: review · The brief's test file, as specified, took the diff to 428 changed lines, over the 400 limit.
- **Defect** D07.27 — found: track-reviewer · at: Track B brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief had prettier check `scripts/site.js` and `index.html` in a CRLF working tree, which fails on `main` already, and said to keep LF in them.
- **Defect** D07.28 — found: track-reviewer · at: Track B brief · cause: spec · made: Day 07 · catchable: auditor · The spec's "Breaks to keep" names no entries for Track B, which edits `scripts/site.js` and `index.html` (7 earlier entries).
- **Defect** D07.29 — found: track-reviewer · at: Track B brief · cause: process · made: Day 07 · catchable: track-reviewer · C07.12's C01.15 break reports the generic deep-equal line, which two other asserts of the same test share.
- **Defect** D07.30 — found: track-reviewer · at: Track B diff · cause: process · made: Day 07 · catchable: track-reviewer · No break reached C07.7's assert that the written `sw.js` lists each copied file, so the PR's claim was not shown. A break that copies the manifest but leaves it out of the list now does.
- **Defect** D07.31 — found: review · at: Track B build · cause: process · made: Day 07 · catchable: review · The implementer reported the test file at 71 lines and the manifest at 16; they are 83 and 13.
- **Defect** D07.32 — found: track-reviewer · at: Track C brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief's seen red expected "no app/words-view.js", not the spec's Red today ("no `wordsView`", "no `findWords`"), which the test's import failure would never print.
- **Defect** D07.33 — found: track-reviewer · at: Track C brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief wrapped the missed words' markup across two lines without saying it is one line; a copied newline would have failed C07.10 for a reason no one named.
- **Defect** D07.34 — found: track-reviewer · at: Track C brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief's accent regex held the raw combining marks U+0300 and U+036F, invisible in review and easy to lose in a copy; it now uses `\p{M}`.
- **Defect** D07.35 — found: Track C · at: Track C build · cause: process · made: Day 07 · catchable: track-reviewer · The brief's `--expect` ended in `$`, which the spec reporter's trailing diff never matches, so seen red stopped the implementer on a test that was red for the right reason.
- **Defect** D07.36 — found: track-reviewer · at: Track C diff · cause: process · made: Day 07 · catchable: track-reviewer · The words route's break was recorded with a find ending in CRLF, which an LF checkout never holds, so its replay in CI and at the close would have failed.
- **Defect** D07.37 — found: track-reviewer · at: Track C diff · cause: process · made: Day 07 · catchable: track-reviewer · Eight breaks shared three reports (the rows, the search's English and spaces, the missed words' rule, order and notes), one of them a message for two causes; each now has its own assertion.
- **Defect** D07.38 — found: track-reviewer · at: Track C diff · cause: process · made: Day 07 · catchable: track-reviewer · The PR draft said C01.5's test has one assert; it also has `assert.fail("no file of app/ to read")`.
- **Defect** D07.39 — found: track-reviewer · at: Track C diff · cause: process · made: Day 07 · catchable: track-reviewer · No test held the search field, a search on another screen or the missing notes paragraph; each now has an assertion and a break.
- **Defect** D07.40 — found: track-reviewer · at: Track D brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief checked that the page passes its `day` to `todayView` and `wordsView` with a progress of no words, where both give the same screen on any day, so the check could not fail; it now uses a word due that day.
- **Defect** D07.41 — found: track-reviewer · at: Track D diff · cause: process · made: Day 07 · catchable: track-reviewer · The guard added after the brief review, sending the search only once a phone keyboard ended its composition, departed from the spec's send on each `input` and its By hand line ("each letter narrows the list"), unrecorded; it is taken out and the composition risk left to the By hand line.
- **Defect** D07.42 — found: track-reviewer · at: Track D brief · cause: process · made: Day 07 · catchable: track-reviewer · The brief left out the pinning of Day 6's seven `^C06\.11:` breaks, which the retired test name could no longer catch, and any break for the new tab.
- **Defect** D07.43 — found: review · at: Track D diff · cause: process · made: Day 07 · catchable: track-reviewer · The implementer's header comment in `app/main.js` broke its sentence over a short line; rewrapped.
- **Defect** D07.44 — found: close · at: close · cause: process · made: Day 07 · catchable: self · Track C recorded its breaks (`68389fd`) before the track-reviewer read the diff, against CLAUDE.md's order, and #70 did not say so; the read then had them recorded again (`4cc1389`, D07.36, D07.37), as on Days 5 and 6 (D05.49, D06.28, D06.29).

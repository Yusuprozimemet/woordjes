# Day 07 — Without a connection, and the Words screen

**Phase:** 2 · **Depends on:** Day 6 · **Expected PRs:** 5

## Goal
The page opens and a session runs with the phone offline, a new version replaces the old one by
itself, and the maintainer can look up any word and see which ones keep going wrong.

## In scope
- `sw.js`: keeps the site's files on the phone, under a cache named by a version.
- `scripts/site.js`: writes the version and the list of files into the published `sw.js`.
- `manifest.webmanifest` and two icons: the page on the home screen.
- `app/views.js`: the Words screen, a fifth tab.

## Out of scope
- The dashboard without a connection: `/dashboard/` is never kept.
- Telling the maintainer a new version is there: it is used at the next opening.
- Changing a word from the Words screen (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | `sw.js` and the version: C07.1–C07.6 |
| B | | the home screen: C07.7 |
| C | | the Words screen: C07.8–C07.12 |

## The cache, exactly

`node scripts/site.js site --version <commit>` copies the app and writes into `site/sw.js` the
version and the list of every file it copied, `sw.js` itself left out. The cache is
`woordjes-<version>`. A test runs `sw.js` in Node's `vm` with a fake `self`, `caches` and `fetch`: no
browser and no network.

| Event | What `sw.js` does |
|---|---|
| install | fetches every file of the list past the browser's own cache (`cache: "reload"`), stores them, and takes over without waiting |
| activate | deletes the other caches whose name starts with `woordjes-` |
| fetch | answers a GET for a file of the list, or the site's address itself, from the cache; leaves everything else to the browser |

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C07.1 **new** — `scripts/site.js` with `--version abc` writes a `sw.js` whose cache is
      `woordjes-abc` and whose list is exactly the files in the folder but `sw.js`; without
      `--version` the cache is `woordjes-dev`. `dashboard.yml` passes the commit's SHA. Red today: it
      takes no `--version`.
      Test: `C07.1:`
      Plan: P28 "under a cache named by a version the publishing sets"
- [ ] C07.2 **new** — After install, the fake cache holds every file of the list, each fetched with
      `cache: "reload"`. Red today: `sw.js` does not exist.
      Test: `C07.2:`
      Plan: P28 "the page, its scripts and the word file are kept on the phone"
- [ ] C07.3 **new** — When one file cannot be fetched, install fails and the cache of the version before
      is as it was. Red today: no `sw.js`.
      Test: `C07.3:`
      Plan: P29 "a new version replaces the old one"
- [ ] C07.4 **new** — Activate deletes `woordjes-old`, and keeps `woordjes-abc` and another project's
      `other-1`. Red today: no `sw.js`.
      Test: `C07.4:`
      Plan: P29 "a new version replaces the old one"
- [ ] C07.5 **new** — With `fetch` failing, the site's address, `index.html` and `words/words.csv` are
      answered from the cache; a request under `dashboard/`, one for another host and one that is not
      a GET are not answered by `sw.js` at all. Red today: no `sw.js`.
      Test: `C07.5:`
      Plan: P30 "with the connection off, the page opens and a session runs to its end"
- [ ] C07.6 **new** — `main.js` registers `sw.js` by a relative path, and a browser without service
      workers still opens the page: the call stands behind a check that they exist. The test reads the
      file's text. Red today: `main.js` does not name `sw.js`.
      Test: `C07.6:`
      Plan: P28 "the page, its scripts and the word file are kept on the phone"
- [ ] C07.7 **new** — `index.html` links `manifest.webmanifest`; it is JSON with `name` `Woordjes`,
      `display` `standalone`, a relative `start_url` and `scope`, and a 192 and a 512 pixel PNG icon,
      each there at the size it says (read from the PNG's header). Red today: no manifest.
      Test: `C07.7:`
      Plan: P31 "the page can be put on the home screen"
- [ ] C07.8 **new** — The Words screen lists every word of the file in its order with `Dutch`,
      `English`, `Box 3` and `due 2 Jan`, `due today` for one due that day or earlier, and `New` with
      `not started` for a new one. A word the file has not is not listed. Red today: no `wordsView`.
      Test: `C07.8:`
      Plan: P32 "every word with its box and the day it is next due"
- [ ] C07.9 **new** — A search keeps the words whose `Dutch` or `English` holds the text, whatever its
      case or accents (`cafe` finds `café`) and with the spaces around it cut; an empty one keeps all;
      one that finds nothing says `No word matches.` Red today: no `findWords`.
      Test: `C07.9:`
      Plan: P32 "a search, and the words missed three times or more with their notes"
- [ ] C07.10 **new** — Above the list, `Missed three times or more` holds the words with 3 misses or
      more, most first, each with `Missed 4 times` and its `Notes`; not a word with 2; no heading when
      there is none, and none while a search is typed. Red today: no `wordsView`.
      Test: `C07.10:`
      Plan: P32 "the words missed three times or more with their notes"
- [ ] C07.11 **new** — The tabs are `Today`, `Maps`, `Pairs`, `Words` and `Backup`, the open one marked
      `aria-current="page"`, on every screen but a card and a drill; the page opens on `Today`. Red
      today: there is no `Words`.
      Test: `C07.11:`
      Replaces: C06.11 — was: four tabs, without `Words`
      Plan: P32 "The Words screen"
- [ ] C07.12 **hold** — C01.5's, C01.15's and C01.16's tests pass with the new code. To break: have
      `scripts/site.js` leave out `manifest.webmanifest`.
      Plan: P03 "A test holds it"

## By hand
The maintainer, on the phone; the closing PR's Notes say what was seen.
- Open the page once, turn the connection off, close it and open it: a session runs to its end.
- Put the page on the home screen and open it from there, with the connection off.
- After the next merge: the second opening shows the new version.
- Day 6's backup check once more, from the home screen.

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
- **Assumed** — `sw.js`, published beside `index.html`, may answer for that whole folder, `dashboard/`
  included, which is why C07.5 leaves that path alone: not run: Track A, in a desktop browser on a
  local server, before its PR.
- `eslint.config.js` gives browser names to `app/` only: Track A adds `sw.js` with the service
  worker's.
- The two icons are drawn for this Day, from the mockups' blue sign with a `w`; the maintainer sees
  them in Track B's PR.
- Five tabs on a screen 390 pixels wide are 78 pixels each. The mockups never drew the five together:
  the maintainer looks at them on the phone.
- 636 rows are drawn at once. If typing in the search lags on the phone, drawing the first 100 with a
  button for the rest is a change of its own.

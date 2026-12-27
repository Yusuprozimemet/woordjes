# Day 01 — The word list, its links, and a page that counts them

**Phase:** 0 · **Depends on:** none · **Expected PRs:** 7

## Goal
The maintainer opens the site's address on the phone and reads `636 words, 70 groups, 121 links`,
counted by the page from three files that CI has checked.

## In scope
- `app/words.js`, `app/links.js`: read and check the three files of `words/`.
- `app/check-words.js`: the command that refuses a bad file, run on the real files by `npm test`.
- `scripts/import-graphs.js`: makes `groups.csv` and `links.csv` from the Mermaid graphs, once.
- `words/words.csv`, `words/groups.csv`, `words/links.csv`.
- `index.html`, `app/main.js`, `app/views.js`: one screen, the counts.
- `scripts/site.js` and `.github/workflows/dashboard.yml`: the app at the site's address, the
  dashboard under `/dashboard/`.

## Out of scope
- Any rule about boxes or days — Day 2. Maps — Day 3. Cards and saved progress — Day 4.
- The pairs' gap sentences and the check on them — Day 5: `Sentence` and `Other` are empty today.
- What a changed word file does to progress — Day 6. Use without a connection — Day 7.
- Looks beyond a readable page: the mockups' look comes with the screens it draws, from Day 3.

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | `app/words.js`: C01.1–C01.5 |
| B | | `app/links.js`: C01.6–C01.9 |
| C | | `app/check-words.js`: C01.10, C01.11 |
| D | | `scripts/import-graphs.js` and the three files of `words/`: C01.12, C01.13 |
| E | | the page and its publishing: C01.14–C01.17 |

## The files, exactly

**A row's number** is its number in the maintainer's sheet: the header is row 1, the first word
row 2. A line break inside a quoted cell starts no new row. Rows whose cells are all empty are
skipped and still counted.

`readWords(text)` returns `{ words, problems }`. A word is `{ row, dutch, english, example,
category, topic, grammar, notes, learned }`, every cell trimmed. `readGroups(text, words)` returns
`{ groups, problems }`, a group being `{ name, words }`, `words` a list of `Dutch` cells.
`readLinks(text, words)` returns `{ links, problems }`, a link being `{ from, to, kind, note,
sentence, other }`. A problem is one string.

| File | Problem | Its string |
|---|---|---|
| any | a column it needs is missing, or there twice | `column English is missing`, `column English is there twice` |
| any | a row with more or fewer cells than the header | `row 4: 7 cells, the header has 8` |
| any | a quoted cell never closed | `row 4: a quoted cell is not closed` |
| words | an empty cell | `row 4: Dutch is empty`, `row 4: English is empty` |
| words | a `Dutch` cell seen before | `row 6: "huis" is already in row 3` |
| groups | a word the list has not | `row 4: "huiss" is not in the word list` |
| groups | a word in a second group | `row 5: "huis" is already in group "Home"` |
| groups | a group that starts again after another | `row 7: group "Home" already ended` |
| links | a word the list has not | `row 4: "huiss" is not in the word list` |
| links | a kind not in the plan's four | `row 4: unknown Kind "synonym"` |
| links | the same two words again, either way round, whatever the kind | `row 5: "a" and "b" are already linked in row 2` |
| links | a word linked to itself | `row 5: "a" is linked to itself` |

`words.csv` needs `Dutch` and `English`; `groups.csv` needs both its columns; `links.csv` needs
`From`, `To` and `Kind`. Any other column of the plan's that is missing reads as empty cells.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C01.1 **new** — `readWords` on bytes that start with a byte-order mark, end their lines with
      CRLF, hold the columns in another order and one unknown column, gives the same words as the
      plain file, with no problem. Red today: `app/words.js` does not exist.
      Test: `C01.1:`
      Plan: P05 "columns are found by name, in any order"
- [ ] C01.2 **new** — A quoted cell keeps its commas, its doubled quotes as one quote each, and its
      line break; the row after it has the next number. Red today: no `app/words.js`.
      Test: `C01.2:`
      Plan: P06 "commas and line breaks inside quotes"
- [ ] C01.3 **new** — A file with an empty `Dutch`, an `English` of spaces only, a repeated `Dutch`
      and a row one cell short gives exactly those four problems, in row order, as the table above
      writes them. `Huis` and `huis` are two words. Red today: no `app/words.js`.
      Test: `C01.3:`
      Plan: P07 "refuses a row with an empty `Dutch` or `English` cell and a `Dutch` cell seen in an earlier row"
- [ ] C01.4 **new** — A missing `English` column, a `Dutch` column there twice, a quote never closed
      and an empty file (`column Dutch is missing`, `column English is missing`) each give their
      problem and no exception. Red today: no `app/words.js`.
      Test: `C01.4:`
      Plan: P07 "naming the row's number"
- [ ] C01.5 **new** — No file of `app/` but `main.js` holds `Date.now`, `new Date()`, `document.`,
      `window.`, `localStorage` or `fetch(`; the test fails when it finds no file to read. Red
      today: there is no `app/`.
      Test: `C01.5:`
      Plan: P03 "No file of `app/` except `main.js` reads the clock, the page or the storage"
- [ ] C01.6 **new** — `readGroups` gives the groups in the file's order, and each group's words in
      the file's order. Red today: `app/links.js` does not exist.
      Test: `C01.6:`
      Plan: N01 "puts a word in at most one group"
- [ ] C01.7 **new** — An unknown word, a word in two groups and a group that starts again each give
      the table's string. Red today: no `app/links.js`.
      Test: `C01.7:`
      Plan: N03 "a word in two groups"
- [ ] C01.8 **new** — `readLinks` gives one link of each of the four kinds with its six fields; a
      file without the `Sentence` and `Other` columns reads them as empty. Red today: no
      `app/links.js`.
      Test: `C01.8:`
      Plan: N02 "`Kind` is `opposite`, `same root`, `similar` or `easy to confuse`"
- [ ] C01.9 **new** — An unknown word in `From` and one in `To`, an unknown kind, a pair given again
      the other way round with another kind, and a word linked to itself each give the table's
      string. Red today: no `app/links.js`.
      Test: `C01.9:`
      Plan: N03 "an unknown `Kind` and a pair given twice"
- [ ] C01.10 **new** — In a folder the test writes, `node app/check-words.js <folder>/words.csv`
      reads the two files beside it, prints `3 words, 2 groups, 2 links` and nothing else, and
      exits 0. Red today: Node cannot find `app/check-words.js`.
      Test: `C01.10:`
      Plan: P08 "exits 0 and prints the counts"
- [ ] C01.11 **new** — With a problem in each file it prints every one, each after its file's name
      (`links.csv: row 4: unknown Kind "synonym"`), prints no counts, and exits 1. A file that is
      not there prints `groups.csv: cannot be read` and exits 1. Red today: no `app/check-words.js`.
      Test: `C01.11:`
      Plan: P07 "names each refused row by its number and exits 1"
- [ ] C01.12 **new** — `node scripts/import-graphs.js <graphs.md> <folder>` on a graph written in the
      test writes the exact `groups.csv` and `links.csv` beside it, by the rules under "The import".
      The graph holds each case those rules name. Red today: no `scripts/import-graphs.js`.
      Test: `C01.12:`
      Plan: N02 "are made once, by a script, from the maintainer's Mermaid graphs"
- [ ] C01.13 **new** — The check of C01.10 passes on the repository's own `words/words.csv`. The test
      asserts exit 0 and the line's form, not its numbers, so that a longer list does not fail it;
      Verify holds the numbers of this close. Red today: there is no `words/`.
      Test: `C01.13:`
      Plan: P01 "The words come from one file in the repository"; P07 "A bad word file cannot merge"
- [ ] C01.14 **new** — `countsView({ words: 636, groups: 70, links: 121 })` gives text holding
      `636 words, 70 groups, 121 links`; `problemView` gives the problem it is handed, with `<`, `&`
      and `"` escaped. Red today: `app/views.js` does not exist.
      Test: `C01.14:`
      Plan: P04 "a screen is a function from the state to text"
- [ ] C01.15 **new** — `node scripts/site.js <folder>` copies the app's files, and in the copy every
      path that `index.html` names, every `import` of `app/` and every file `main.js` fetches is
      there. None starts with `/` or names another host. Red today: no `scripts/site.js`.
      Test: `C01.15:`
      Plan: P09 "The files in the repository are the files the phone loads"
- [ ] C01.16 **new** — `dashboard.yml` runs `node scripts/site.js site` and builds the dashboard to
      `site/dashboard/index.html`; nothing in it still builds to `site/index.html`. Red today: it
      builds to `site/index.html`.
      Test: `C01.16:`
      Plan: P10 "the app at the address itself and the dashboard under `/dashboard/`"
- [ ] C01.17 **hold** — `package.json` has no `dependencies` and `npm test` is `node --test`
      (`tests/package.test.js`, there today). To break: add a dependency to `package.json`.
      Plan: P02 "`package.json` has no `dependencies`, and there is no build step"

## The import

What `scripts/import-graphs.js` does, each rule from a case counted in the maintainer's graphs on
26 Dec 2026 (96 graphs, 636 words, 160 lines between words, after the corrections in the Notes):

1. Each `###` heading outside the topic "Easy to confuse" is a group, in the file's order: 70.
2. Two groups are both called "Insurance". A name used twice gets its topic: `Insurance (Health &
   body)` and `Insurance (Money & shopping)`.
3. Dashed "ghost" boxes are copies of words from other groups. They put no word in a group; a line
   to one is a link like any other.
4. Two words linked more than once are one link: 160 lines become 121. Where the lines differ in
   kind, `easy to confuse` wins, since only that kind has a drill: 4 pairs (`slagen (voor)` with
   `halen – gehaald` and with `zakken (voor)`, `wou / wilde` with `willen – wilden`, `verklaren`
   with `uitleggen`).
5. `Note` is the line's label for `easy to confuse` (`fact vs person/place`), empty for `mix-up!`
   and for the other kinds, whose label is the kind itself.
6. A name that starts with two apostrophes loses one (3 names, such as `''s avonds`), and HTML's
   `&amp;` becomes `&`. The word list has them so.

The result: 43 `similar`, 32 `same root`, 30 `easy to confuse`, 16 `opposite`.

## By hand
The maintainer, after Track E merges; the closing PR's Notes say what was seen.
- The site's address on the phone shows `636 words, 70 groups, 121 links`.
- `/dashboard/` at that address draws the dashboard, with Day 1 in it.

## Verify
```bash
npm test
node app/check-words.js words/words.csv | grep -x "636 words, 70 groups, 121 links"
for i in $(seq 1 16); do grep -rq "C01\.$i:" tests || { echo "no test is titled C01.$i:"; exit 1; }; done
```

## Notes
- **Decided, 26 Dec 2026: `TRACK_RED_RUNNER` is `node --test --test-name-pattern {test}`**, set in the
  repository's variables. It was `npm`, and the kit's `npm` runner looks for a summary line
  `Tests …`, while Node's test runner prints `ℹ tests 1`: every `new` criterion of every track would
  have failed "Track tests seen red". `plan.md` still names `npm`; a plan change of its own corrects it.
- **Assumed** — with `npm` the check finds no test in Node's output, and with that command it tells a
  red test from one that passes already: `python tooling/breaks/track-red.py --branch
  day-01/track-a-x --base base0 --runner <runner>` in a scratch clone with two such tests → `npm`:
  `ran no test on f4d0c19: no summary line`, twice; the command: `seen red: C01.1:` for the first,
  `it does not see the change` for the second (Node 24.15.0, 26 Dec 2026).
- **How a criterion names a JavaScript test** (open in `plan.md`, "Unverified"). Every test's title
  starts with its criterion's ID and a colon, `C01.1: …`, and `Test:` holds that prefix; the colon
  keeps `C01.1:` from matching `C01.10:`. The replay after a close reads only Python test names, so
  the closing PR's `Evidence:` cites a command it does read,
  `grep -c "C01.1:" tests/words.test.js`, beside the `broken:` line, and Verify runs the tests.
- **A pattern that matches no test passes** in Node (`--test-name-pattern "C01.9:"` with no such test
  exits 0), so Verify also looks for each title.
- Tests import the module under test with `await import(…).catch(() => ({}))`: a static import of a
  file that is not there fails the whole file, and every criterion in it would look red.
- **Decided by the maintainer, 26 Dec 2026: nine links corrected.** `sterven` and `dood`,
  `ontslagen worden` and `werkloos`, `eten` and `de maaltijd`, `vieren` and `het feest`,
  `op ... zitten` and `het lid` were `same root` and are `similar`; `de oom` and `de tante`,
  `de neef` and `de nicht` were `same root` and are `opposite`; `beweren` and `bewijzen` were
  `same root` and are `easy to confuse`; `eenvoudig` and `onmogelijk` (`opposite`) is taken out, since
  the opposite of `eenvoudig` is `moeilijk`. The corrections are in `docs/word-graphs.md` itself, so
  the import needs no exceptions: 122 links became 121, and 161 lines 160.
- The word list was read in full on 26 Dec 2026: 98,000 bytes, a byte-order mark, 637 CRLF lines,
  the plan's 8 columns, 636 rows. No `Dutch` or `English` is empty, no `Dutch` is there twice, no
  cell holds a quote or a line break, and every `Learned` is `YYYY-MM-DD`. Every word is in exactly
  one group, and each group's words share one `Topic`.
- **Where the two files are.** The maintainer put them in this checkout as `docs/words.csv` and
  `docs/word-graphs.md` (26 Dec 2026), and chose to commit both before Day 1, so that a session in a
  fresh clone has them. Track D moves the first to `words/words.csv` (`git mv`), so that the list is in
  the repository once, and runs the import on the second, which stays where it is as the import's
  source: after the import, `groups.csv` and `links.csv` are what is changed (`plan.md`).
- `words/words.csv` is the maintainer's export copied byte for byte. The word list and its notes
  become public with the merge (`plan.md`, "Decisions made before the work").
- `.gitattributes` may change the line endings git stores; the reader takes both, so a changed
  ending breaks nothing.
- Track D is over 400 changed lines, all but the script and its test being the three data files:
  its PR carries an `Oversized:` line.
- Track E changes the dashboard's address where it is written: `CLAUDE.md` (two places),
  `docs/procedure.md`, `docs/workflow.md`, `.claude/agents/instrument-auditor.md` and `README.md`.
  `CLAUDE.md` lists the first four and not `README.md`.
- No web font: the mockups load Overpass from Google, and the page must work without a connection
  (Day 7). It uses the phone's own sans-serif.
- **Assumed** — `spec-drift.py --build site/dashboard/index.html` writes one page with nothing
  beside it: not run: Track E, before its PR.
- **Defect** D01.1 — found: spec-change PR · at: spec-change PR · cause: environment · made: none · catchable: spec-change PR · `TRACK_RED_RUNNER` was `npm`, whose summary line Node's test runner never prints: every `new` criterion would have failed "Track tests seen red".
- **Defect** D01.2 — found: spec-change PR · at: spec-change PR · cause: spec · made: Day 01 · catchable: spec-change PR · these Notes said `CLAUDE.md` names `TRACK_RED_RUNNER=npm`; only `plan.md` does.
- **Track A departs from the Note above on loading:** each test loads `app/words.js` through a helper
  that fails by `assert.fail("app/words.js cannot be loaded: <code>")` instead of
  `.catch(() => ({}))`, so the red names the missing file and holds no absolute path, where the
  Note's form fails on a `TypeError`. Track A's other choices, beyond the spec's words: a refused row
  still counts for a later repeated `Dutch` (`plan.md`: "a `Dutch` cell seen in an earlier row"); a
  line break written `\r\n` inside a quoted cell reads as `\n`, so a CRLF file gives the same words;
  any of the plan's eight columns there twice is refused, not only `Dutch` and `English`.
- **Defect** D01.3 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · C01.1's fixture could not fail on its byte-order mark or CRLF halves: `trim()` removes `\uFEFF` and `\r`, so a reader that handled neither passed. Now a quoted first header cell catches the first, and a `\r\n` inside a quoted cell the second; a `\r` at a line's end outside quotes is still removed by `trim()` either way.
- **Defect** D01.4 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief did not say that `readWords` sorts the table's problems with its own by row: put one after the other, C01.3's row 6 came first.
- **Defect** D01.5 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief let a refused row not count for a later repeated `Dutch`, against `plan.md`'s "a `Dutch` cell seen in an earlier row", and its C01.3 fixture pinned that.
- **Defect** D01.6 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief's loading helper departed from these Notes' `.catch(() => ({}))` without saying so.
- **Defect** D01.7 — found: track-reviewer · at: Track A brief · cause: environment · made: Day 01 · catchable: track-reviewer · the seen-red command had no `--test-reporter=spec`: piped, Node 22 prints TAP, and the `seen red:` line ended on a duration.
- **Defect** D01.8 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief wrote the byte-order mark as the invisible character itself, which ESLint refuses in a regular expression.
- **Defect** D01.9 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief's C01.4 asked `words: []` of every case, and of its third case the row 2 word.
- **Defect** D01.10 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief expected `tests 5` without saying the tests have no subtests, which Node counts.
- **Defect** D01.11 — found: track-reviewer · at: Track A brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief did not say that an empty row is skipped before its cells are counted, so a blank line could be refused as `1 cells`.
- **Defect** D01.12 — found: review · at: Track A diff · cause: implementation · made: Day 01 · catchable: review · `app/words.js` compared with the byte-order mark as the invisible character itself; it is written `\uFEFF` now.
- **Defect** D01.13 — found: self · at: Track A diff · cause: process · made: Day 01 · catchable: self · Track A's breaks ran before the track-reviewer read the diff, not after.
- **Defect** D01.14 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 01 · catchable: track-reviewer · no test held a blank line, so deleting the skip of an empty row failed nothing; C01.2 now reads one.
- **Track B's choices beyond the spec's words:** a refused row still names its word for a later
  row of `groups.csv`, and its pair for a later row of `links.csv`, as `readWords` does (D01.5;
  `plan.md`: the check refuses "a word in two groups … and a pair given twice"); a pair given again
  is refused whatever other problem its row has; any row of `table.rows`, refused or not, ends the
  group before it, and once ended every later row of that group is refused; a row refused for its
  cell count never reaches the rows, so it ends no group; a group appears only once a row of it is
  accepted; `"a" and "b" are already linked` names the current row's `From` and `To`, in its order.
  `app/words.js` now exports `rowOf`, so the two readers sort problems alike: in scope by "In
  scope", though Track B's row names only `app/links.js`.
- **Defect** D01.15 — found: track-reviewer · at: Track B brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief let a refused row not count for a later word in a second group or a pair given again, against D01.5 and `plan.md`'s "a word in two groups … and a pair given twice"; C01.7's row 7 and C01.9's row 8 now pin it.
- **Defect** D01.16 — found: track-reviewer · at: Track B brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief's "otherwise, the pair already linked" left open whether a row with an unknown `Kind` is also checked for a repeated pair.
- **Defect** D01.17 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 01 · catchable: track-reviewer · no test gave `readGroups` or `readLinks` a row of the wrong cell count, so dropping the table's problems or their sort failed nothing, and the PR's draft said Track A's C01.4 covered it, which reads only `readWords`; C01.7's row 8 and C01.9's row 11 now hold one.
- **Defect** D01.18 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 01 · catchable: track-reviewer · no test pinned that a refused row ends the group before it, or that a row refused for its cell count ends none; C01.7's rows 8 to 11 now do.
- **Defect** D01.19 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 01 · catchable: track-reviewer · the only word linked to itself was a known word given once, so deleting either `from !== to` guard failed nothing; C01.9's rows 9 and 10 (`x,x` unknown, `c,c` again) now do.
- **Defect** D01.20 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 01 · catchable: track-reviewer · no repeated pair had another problem, so D01.16's rule was not pinned; C01.9's row 8 is now `a,c,synonym` and gives both strings.
- **Track C's choices beyond the spec's words:** C01.10 and C01.11 are red today by the test's own
  `app/check-words.js is not there` (it checks the file before it runs Node), not by Node's "cannot
  find": Node's message holds an absolute path. Problems go to stderr, the counts to stdout. When
  `words.csv` cannot be read, or gives a column problem (no word read), `groups.csv` and `links.csv`
  are not checked, so that one problem does not print a line for every row of the other two; a
  missing one still says `cannot be read`. With no argument it prints a usage line and exits 1, the
  plan naming only 0 and 1. Each is pinned in C01.11. Not tested: a word file named other than
  `words.csv` (the name printed is the given file's). Not checking groups and links without a word
  list is pinned only by a crash: without that guard, the command throws.
- **Hand-off to Track E:** `app/check-words.js` imports `node:fs`, `node:path` and `node:process`.
  C01.15's check of "every `import` of `app/`" must leave this file, or `node:` imports, out:
  the page never loads it.
- **Defect** D01.21 — found: track-reviewer · at: Track C brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief asked for a usage line with no argument, beyond the spec, and no test checked it; C01.11 now does, with exit 1.
- **Defect** D01.22 — found: track-reviewer · at: Track C brief · cause: process · made: Day 01 · catchable: track-reviewer · no case had two missing files, so skipping groups and links without a word list, and the order of `cannot be read` lines, were not pinned; C01.11's fourth case now is.
- **Defect** D01.23 — found: track-reviewer · at: Track C brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief changed the spec's Red today (Node's "cannot find") to the test's own message without saying it is a departure; it is recorded above.
- **Defect** D01.24 — found: track-reviewer · at: Track C brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief left a word file with a column problem checking groups and links against no words, a line for every row; they are not checked then, and C01.11's fifth case pins it.
- **Defect** D01.25 — found: self · at: Track C diff · cause: implementation · made: Day 01 · catchable: self · the command built its counts line even with problems, reading `undefined` there; it builds it only when there are none.
- **Defect** D01.26 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 01 · catchable: track-reviewer · C01.10's groups and links counts were both 2, so printing one in the other's place failed nothing; C01.10 now also reads `3 words, 1 groups, 2 links`.
- **Track D's choices beyond the spec's words:** where a pair's lines differ in kind and none is
  `easy to confuse`, the first line's kind stays; a merged link keeps its first line's place, From and
  To, and takes the first Note that is not empty (`groot`/`lang` in C01.12: `mix-up!` first, a label
  later). `&amp;` is decoded in topics and Notes too, and the `''` rule is applied to every name the
  graphs give, not only words; a label's surrounding double quotes are not part of it. The import
  refuses, with one line on stderr, exit 1 and no file written: not two arguments (a usage line), a
  graph file it cannot read, a line naming a box its own graph has not, and any line of a graph it
  does not understand (an arrow other than the four, a box without `<b>`), stopping at the first.
  On the real graphs it refuses nothing. It reads `\r\n` ends as `\n` (the graphs are CRLF in a
  Windows checkout) and writes `\n`, without a byte-order mark. Each is pinned in C01.12 (a Note's
  and a heading's `&amp;`, a blank line in a graph, a doubled quotation mark and three arguments
  since the diff's review), except a box without `<b>`, the `''` rule on anything but a word, and a
  graph block left open at the end of the file, which is read as closed.
- Track D's tests check the script and the word list with `existsSync` before running them, as
  Track C's do, not with `.catch(() => ({}))`: a command is run, not imported. The refusal cases run
  in the test's folder with relative paths, so that no absolute path reaches a failure's report.
- Track D, on the real files: `node scripts/import-graphs.js docs/word-graphs.md words` printed
  `70 groups, 121 links`; `node app/check-words.js words/words.csv` printed
  `636 words, 70 groups, 121 links`; the kinds are 43 `similar`, 32 `same root`, 30
  `easy to confuse`, 16 `opposite`, as "The import" counted. `words/words.csv` is `git mv`'d from
  `docs/words.csv`, its blob unchanged.
- **Defect** D01.27 — found: track-reviewer · at: Track D brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief said the import reads `\r\n` ends, and no fixture had one; a `\r` left on a `##` line would have made Easy to confuse's 26 headings groups. C01.12 now runs the graph with CRLF ends too.
- **Defect** D01.28 — found: track-reviewer · at: Track D brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief marked only two of its choices as beyond the spec; the refusals, the decoding of topics and notes and the quotes taken off a label are now in the Notes above.
- **Defect** D01.29 — found: track-reviewer · at: Track D brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief said to make the output folder "first", against "write no file" on a refusal; it now says after the whole file is read.
- **Defect** D01.30 — found: track-reviewer · at: Track D brief · cause: process · made: Day 01 · catchable: track-reviewer · no fixture pinned the first kind kept when neither line is `easy to confuse`, nor stopping at the first refusal; C01.12 now holds both.
- **Defect** D01.31 — found: self · at: Track D diff · cause: process · made: Day 01 · catchable: self · the breaks ran before the track-reviewer's read of the diff, against CLAUDE.md's order; five more were run after it, on the branches it found untested.
- **Defect** D01.32 — found: track-reviewer · at: Track D diff · cause: implementation · made: Day 01 · catchable: track-reviewer · the Notes said each choice was pinned in C01.12, but a Note's and a heading's `&amp;`, a blank line in a graph, a doubled quotation mark and three arguments could each be removed with every test green; the fixture now holds all five, each broken once.
- **Defect** D01.33 — found: track-reviewer · at: Track D diff · cause: process · made: Day 01 · catchable: track-reviewer · the PR's draft cited a D01.31 that was in no Notes; it is above now.
- **Defect** D01.34 — found: self · at: Track D diff · cause: process · made: Day 01 · catchable: self · the PR's `Oversized:` line first counted 1,018 lines of data where `git diff --numstat` gives 759; recounted.
- **Assumed, now checked:** `spec-drift.py --build site/dashboard/index.html` writes one page with
  nothing beside it: after `node scripts/site.js /tmp/te/site` (`9 files copied`), the build into
  `/tmp/te/site/dashboard/index.html` left that one file in `dashboard/` (27 Dec 2026, Track E).
- **Track E departs from the spec's Note on the addresses:** the session that built it may not edit
  `CLAUDE.md` (the driver's rule), so `CLAUDE.md`'s two lines (110, 279) still name the old address
  for the dashboard, which the app now takes. **Hand-off** to the maintainer: change both to
  `https://yusuprozimemet.github.io/woordjes/dashboard/`. The other four places are changed, and
  `docs/end-to-end.md`'s drawing of the site too.
- **Track E's Red today are the tests' own messages,** as Track A's: `app/views.js cannot be loaded:
  ERR_MODULE_NOT_FOUND` for "`app/views.js` does not exist", `scripts/site.js is not there` for "no
  `scripts/site.js`", `dashboard.yml builds to site/index.html` for "it builds to `site/index.html`".
- **Track E's choices beyond the spec's words:** `scripts/site.js` copies `index.html`, every `.js` of
  `app/` (`check-words.js` too, which the page never loads) and every `.csv` of `words/`, from the
  repository whatever the current directory, deletes nothing, and with no folder named prints a
  usage line and exits 1 (pinned in C01.15). C01.15 follows the imports from the scripts
  `index.html` names, so `check-words.js` and its `node:` imports are never reached (the hand-off
  above); it refuses any specifier not starting with `./` or `../`, and any `fetch(` of `main.js`
  whose path is not a literal. `site/` is ignored by git, ESLint and Prettier. `app/main.js` shows
  each problem as `app/check-words.js` prints it: a sheet that cannot be read is always said, and
  groups and links are checked only when the words have no column problem. `problemView` escapes
  `>` too. `main.js` is **untested** by any test (no browser in CI): seen once in
  Node with a stand-in `fetch` and `document` over the copy, `<p>636 words, 70 groups, 121
  links</p>`, and with `links.csv` taken away, `links.csv: cannot be read`. The by-hand check on
  the phone is the maintainer's.
- **Prettier fails on 12 files of `main` in this checkout,** none of Track E's: the working tree is
  CRLF here (`git ls-files --eol`: `w/crlf`) and CI's is LF. A 13th, `eslint.config.js`, failed until
  `prettier --write` rewrote its working copy to LF. Track E's files were checked by name.
- **Defect** D01.35 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief had the implementer run the whole suite, against the implementer's brief and CLAUDE.md; it runs the new files and the two that read what they touch.
- **Defect** D01.36 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · C01.15's import walk asserted no minimum and missed side-effect, `export … from` and wrapped imports, so a walk that matched nothing passed; it now matches all three and requires the four modules of the page.
- **Defect** D01.37 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · the site test ran the script in the repository's root, so a script reading the current directory passed; it now runs from an empty folder.
- **Defect** D01.38 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief asked for a usage line beyond the spec with no test, as Track C's did (D01.21); C01.15's second test pins it.
- **Defect** D01.39 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief's page showed `<name> cannot be read` without the colon and checked groups and links after a column problem, both unlike `app/check-words.js`; it now follows it.
- **Defect** D01.40 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · the brief changed the spec's Red today to the tests' messages without saying so, as D01.23; recorded above.
- **Defect** D01.41 — found: track-reviewer · at: Track E brief · cause: spec · made: Day 01 · catchable: spec-auditor · the spec's Note has Track E edit `CLAUDE.md`, which a driver's session may not; recorded above as a departure and a hand-off.
- **Defect** D01.42 — found: track-reviewer · at: Track E brief · cause: process · made: Day 01 · catchable: track-reviewer · nothing kept a local `site/` out of the style check, where its `check-words.js` fails `no-undef`; `site/` is now ignored by git, ESLint and Prettier.
- **Defect** D01.43 — found: track-reviewer · at: Track E diff · cause: implementation · made: Day 01 · catchable: track-reviewer · `mkdir -p site/dashboard` could be removed from the workflow with every test green, and the build, which makes no folder, would fail on `main`; C01.16 now requires it between the copy and the build.
- **Defect** D01.44 — found: track-reviewer · at: Track E diff · cause: implementation · made: Day 01 · catchable: track-reviewer · C01.15's failure messages printed the script's stderr, a stack trace with temporary paths that `break.py` refuses; they are fixed words now.
- **Defect** D01.45 — found: track-reviewer · at: Track E diff · cause: implementation · made: Day 01 · catchable: track-reviewer · the page fetched groups and links only when the words had no column problem, so a missing sheet went unsaid where `app/check-words.js` says it; it now fetches all three.
- **Defect** D01.46 — found: track-reviewer · at: Track E diff · cause: process · made: Day 01 · catchable: track-reviewer · the Notes gave no cause for `eslint.config.js` failing Prettier, where `git ls-files --eol` shows its working copy was CRLF like 12 others, and counted five places changed where there are four.
- **Defect** D01.47 — found: track-reviewer · at: Track E diff · cause: implementation · made: Day 01 · catchable: track-reviewer · `problemView`'s `>` escape could be removed with every test green; C01.14 now checks it.

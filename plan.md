# Woordjes plan

<!-- plan.md says what and why; the day specs in specs/ say how. It changes rarely, and only in a
plan-change PR. Keep it short. -->

Woordjes is a page on a phone that teaches its one user Dutch words by their links: a group of
related words is met on a map and practised on cards, as many a day as the user wants, each brought
back just before it would be forgotten. It costs nothing and works without a connection. Whoever
signs in has the same progress on a phone and a computer (Phase 4); without signing in, everything
else works. It is also the first app to carry the dashboard built
in agentic-workflow-driver, which came with the kit (see "The dashboard").

## Verdict: the cards are easy; the dates, a word file that changes and data kept in a browser are hard

It starts as an empty repository copied from the agentic-workflow-kit and ends as a static page,
published by GitHub Pages, that reads one word file and keeps the user's progress in the browser.
Showing a card and two buttons is easy. The hard part is that everything worth getting right is
invisible on the screen: which words are due on which day, what happens to progress when the
word file is replaced, and what is left when the phone's browser clears its data.

| Hard part | Why | Fix |
|---|---|---|
| **Dates** | "Due today" depends on the phone's clock and time zone, and a test that reads the real clock passes today and fails tomorrow | Phase 1: every rule takes the day as an argument, a local calendar date written `YYYY-MM-DD`; no rule reads the clock |
| **Screens as checks** | A criterion such as "the card looks right" cannot fail | All phases: the rules and the screens are functions with no page, storage or clock in them; a screen is a function from the state to text, and a press is a call of a rule; Node tests both |
| **The word file is messier than it looks** | Cells hold commas, quotes and line breaks; an export may start with a byte-order mark and end its lines with CRLF | Phase 0: the reader is tested on bytes written in the test, each case by name, and on the real file |
| **The word file changes** | Rows are added, removed and corrected while progress exists for the old rows | Phase 2: a word is known by its `Dutch` cell; an added row is new, a removed row is retired with its progress kept, a corrected spelling is a new word |
| **Progress lives in a browser** | A browser can clear a site's saved data, and a change of the saved format can make old progress unreadable | Phase 2: a backup file saved and loaded from the page; the saved format carries a version from the first day it is written (Phase 1) |
| **The same progress on two devices** | Both can be used without a connection, so each may hold answers the other has not seen, and the saved progress does not say when a word was answered | Phase 4: each answer is saved with its moment, and the two are merged word by word, by a rule with no network in it that Node tests |
| **An old page served from the cache** | A page that works offline keeps its files, so a new word file or a fix may not arrive | Phase 2: the cache is named by a version the publishing sets, and a new version replaces the old one |
| **A map on a phone** | A group holds up to 22 words, and a graph of that size cannot be read on a small screen | Phase 1: a group is drawn as its linked pairs, and the word map shows one word with its neighbours, a tap moving to the next |
| **The links are data too** | A link can name a word that was renamed or removed, or be wrong about the language | Phase 0: a check refuses a link or a group that names no word of the list; the maintainer reads the links before Day 1 merges them |
| **One site, two pages** | GitHub Pages gives a repository one site, and the kit's dashboard takes it | Phase 0: one workflow publishes both, the app at the address itself and the dashboard under `/dashboard/` |

## Decisions made before the work

Decided by the maintainer on 26 Dec 2026:

- **Dutch words only.** One list, no other subject.
- **The words come from one file in the repository,** `words/words.csv`. That file is the
  word list itself (decided 29 Dec 2026, Phase 6; until then it was exported from a list the
  maintainer kept elsewhere, and replaced whole). It changes only in a pull request that the
  maintainer reads and merges, and a session may propose its rows there when the maintainer asks for
  it. Words are never added or edited in the app.
- **Progress is the same on the phone and the computer** (decided 28 Dec 2026, Phase 4). Each device keeps its own full copy and works from it. A
  copy at Supabase, on its free plan and behind a login, carries the answers from one to the other. A
  downloaded copy can still be committed to the repository (Phase 3).
- **Words are learned by their links** (decided later the same day, see "Course corrections"): word
  maps, and the linked words on the back of a card. The flashcard the user judges, with two buttons, "knew it" and
  "did not", stays the daily practice.
- **GitHub Pages, no server of our own.** The maps are fixed data that the phone draws itself. A
  server was to be weighed again if progress had to be the same on two devices, and on 28 Dec 2026
  it had to be: Supabase holds the progress and nothing else (Phase 4), and from Day 12 the
  maintainer's notes are part of the progress (Phase 6). It is weighed again only if
  words must be added in the app, or the list must be private.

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
  new words one after another until the user taps **Stop** (decided 27 Dec 2026, Phase 3; until Day 8
  is built, 8 a day, a setting). No number limits the new words of a day, and a word not reached
  stays new. New words come group by
  group, in the order of the groups file, so a group is finished before the next begins; a word in
  no group comes after them, the oldest `Learned` date first, then the file's order. A topic chosen
  on the Today screen narrows both to that `Topic`.
- **Groups and links are two files beside the word list.** `words/groups.csv` (`Group`, `Dutch`)
  puts a word in at most one group. `words/links.csv` (`From`, `To`, `Kind`, `Note`, `Sentence`,
  `Other`) holds the links; `Kind` is `opposite`, `same root`, `similar` or `easy to confuse`. Both
  are made once, by a script, from the maintainer's Mermaid graphs, and changed in a pull request
  after that.
- **Two maps.** The group map draws a group as its linked pairs. Each word on the group map shows its
  example sentence (Phase 3). The word map puts one word in the
  middle with its linked words around it, and a tap on one moves there. The back of a card lists the
  word's links. Colours follow `Category` and the line follows `Kind`, as in the maintainer's
  graphs; the kind is also written beside the line. The page draws them itself, without Mermaid.
- **No pair drill** (decided 27 Dec 2026, Phase 3; Day 5 built one, and Day 8 takes it out). The Pairs
  tab, its drill, its side-by-side screen and the ready pairs on Today go. The links `easy to confuse`
  stay on the maps and on the back of a card, and `words/links.csv` keeps its columns. The back of a
  card shows the `Note` of a link beside the linked word (decided 28 Dec 2026), since the screens that
  showed it go.
- **The progress is downloaded in the app and put back from the repository** (decided 27 Dec 2026,
  Phase 3). A button on the Today screen downloads the progress as one file. The Backup tab and the
  field that loads a file go. The maintainer puts a downloaded file back from VS Code, not by picking
  it on the phone. They commit it, and it is public there, as the word list is (decided 28 Dec 2026).
  When the phone has no progress, the page offers to load the file from the site.
- **Progress is merged word by word, and the newest answer to a word wins** (decided 28 Dec 2026,
  Phase 4). The winner's whole entry is taken, the day the word was started included, and nothing is
  added up: when both devices answered a word without seeing each other, the older answer is lost,
  its miss included. A word that only one device has is kept. "Newest" is by the clock of the device
  that took the answer. Two different answers with the same moment keep the lower box, then the
  higher count of misses, then the earlier due day, then the earlier start day, so both devices
  choose the same one. The settings, and the pairs saved before Day 8, stay with each device and are
  not sent.
- **An answer from before Day 9 gets its day back from its box:** the due day less the box's interval,
  counted as the start of that day in UTC.
- **The maintainer's own notes on a word are part of the saved progress** (decided 29 Dec 2026,
  Phase 6). They are a list beside the word entries, never inside one, since a merge takes the
  winner's whole entry. They travel in the `copy` column of the table that is there: no new table, no
  function and no key.
- **A merge keeps every note from both devices, in either order** (decided 29 Dec 2026, Phase 6). A
  note can be changed; when both devices hold the same note, the newest change wins. A deleted note
  leaves a marker without its text, so the other device does not bring it back. Proposed with this:
  each note gets an identifier when it is written, one no other note has on either device; deleting
  counts as a change; "newest" is by the clock of the device that made the change, so the older of two
  changes to one note is lost, and a change made after a deletion brings the note back; when two
  changes have the same moment a deletion wins, and otherwise a fixed order of the texts, so both
  devices choose the same one.
- **The notes are in the downloaded progress file, and public once it is committed** (decided
  29 Dec 2026, Phase 6). Git's history keeps a committed note after it is deleted in the app.
- **One account, made by hand.** The maintainer makes it in Supabase, with an e-mail address and a
  password, and new sign-ups are switched off. No link by e-mail: it may open in the browser and not
  in the page on the home screen, which may keep its data apart.
- **Supabase is called with the browser's own `fetch`,** without its client library, since nothing
  the phone loads comes from a package. The project's address and its publishable key are in this
  public repository, as they are in every page that uses them; the rules of the table, not the key,
  protect the rows.
- **The app gets an address of its own, `https://woordjes.yusup.dev/`,** with the dashboard at
  `/dashboard/` on it (decided 28 Dec 2026, Phase 4; moved the same day). GitHub Pages still
  publishes both, and the old addresses lead to the new ones. A browser keeps saved data by site
  address, and all of the maintainer's GitHub Pages sites share one, so at the old address each of
  them could read the saved login.
- **The word file's columns are found by name, in any order:** `Dutch`, `English`, `Example`,
  `Category`, `Topic`, `Grammar`, `Notes`, `Learned`. Other columns are ignored. `Dutch` and
  `English` are required in every row, and no two rows share a `Dutch` cell.
- **A bad word file cannot merge.** `node app/check-words.js words/words.csv` names each refused
  row by its number and exits 1, and CI runs it; so the app never meets a file it would refuse.
  It also reads the two files beside it, and refuses a group or a link that names a word not in the
  list, a word in two groups, an unknown `Kind` and a pair given twice.
- **A word is known by its `Dutch` cell.** Progress is saved under it.
- **Plain JavaScript modules, no framework and no build step.** The files in the repository are
  the files the phone loads. Nothing the phone loads comes from a package: `package.json` has no
  `dependencies`. Tools for the style check may be `devDependencies`.
- **Tests run on Node's own test runner** (`node --test`, through `npm test`), so the kit's
  "Track tests seen red" runs with `TRACK_RED_RUNNER` set to
  `node --test --test-name-pattern {test}`. No browser in CI.
- **Progress is one JSON value in the browser's `localStorage`,** with a version number in it.
- **A public repository, published by GitHub Pages.** The word list and its notes are public
  with it, and so is a progress file committed there (Phase 3), with the maintainer's own notes in
  it (Phase 6).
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
  links.js            reads and checks the groups and the links
  check-words.js      the command CI runs on words/words.csv
  list-notes.js       the command that lists the notes not yet used (Phase 6)
  schedule.js         the rules: the boxes, what is due, a day's session, what a press does
  progress.js         the saved progress: its format and version, a new word file, the backup file,
                      the maintainer's notes (Phase 6)
  sync.js             the merge of two progresses, and what is sent to Supabase and read back (Phase 4)
  views.js            each screen as text, from the state
  main.js             the only file that touches the page, the storage, the clock and the network
words/
  words.csv           the maintainer's word list, the original from Phase 6 on
  groups.csv          which words are learned together, in order
  links.csv           opposites, same roots, similar words and pairs easily confused
  used-notes.json     the notes the word list has already used: identifier and moment of change (Phase 6)
progress/
  progress.json       the downloaded progress the maintainer commits (Phase 3), with the notes (Phase 6)
fonts/                the page's font and its licence (Phase 5)
supabase/             the SQL that makes the table and its rules, run by the maintainer (Phase 4)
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
  required checks, `TRACK_RED_RUNNER` as decided above, a style check, Pages built by GitHub
  Actions.
- `words/words.csv`, the maintainer's export, and `app/words.js` that reads it: quoted cells,
  commas and line breaks inside quotes, a byte-order mark, CRLF endings, the columns by name.
  `app/check-words.js` refuses a row with an empty `Dutch` or `English` cell and a `Dutch` cell
  seen in an earlier row, naming the row's number.
- `words/groups.csv` and `words/links.csv`, made from the maintainer's Mermaid graphs, and
  `app/links.js` that reads them. `app/check-words.js` refuses what does not match the word list.
- A page at the site's address that reads the files and shows how many words, groups and links they
  hold. The
  kit's dashboard is published under `/dashboard/` by the same workflow.
- **Done when:** `npm test` passes in CI; `python tooling/start/setup-check.py` exits 0;
  `node app/check-words.js words/words.csv` exits 0 and prints the counts of words, groups and
  links, and the page at the site's address shows the same counts.

### Phase 1 — Practice
**Goal:** a daily session the maintainer can use on the phone.
- Day 2, the rules, with no screen: the boxes and their intervals, which words are due on a
  given day, a day's session and its order by group, what each press does to a word, when a pair is ready and
  what its answer does.
- Day 3, the maps: the list of topics and groups, the group map, and the word map with a tap to
  each linked word.
- Day 4, the practice screen: the day's cards one at a time, turn, two buttons, the end of the
  session; the back of a card with the word's links; progress saved after every press, with its
  version.
- Day 5, the pair drill, and the Today screen: the next group, the pairs that are ready, how many words are due, how many are new, how many are in each box,
  and a topic to narrow the session; the setting that turns the card round and the setting for
  new words a day.
- **Done when:** `npm test` passes in CI, and one of its tests plays 40 days of presses on a
  word list written in the test and compares each day's session with the one written beside it;
  by hand on the phone, after a session, closing the page and opening it again shows the same
  counts and no card of that session again.

### Phase 2 — Safe to rely on
**Goal:** the maintainer can add words, change phones and lose the connection without losing
progress.
- Day 6, a new word file: an added row is a new word; a removed row is retired, in no session
  and no count, its progress kept and taken up again if the row returns; a changed `Dutch` cell
  is a new word and the old one retired. The backup file: a button saves the progress as one
  file, and loading one shows what it holds before it replaces anything; a file that is not a
  backup, or one of a later version than the page knows, is refused and nothing changes.
- Day 7, without a connection: the page, its scripts and the word file are kept on the phone,
  under a cache named by a version the publishing sets; the page can be put on the home screen.
  The Words screen: every word with its box and the day it is next due, a search, and the words
  missed three times or more with their notes.
- **Done when:** `npm test` passes in CI, with tests for each case of the new word file and the
  backup file; by hand on the phone, with the connection off, the page opens and a session runs
  to its end; and after a backup is saved, the site's data cleared and the backup loaded, the
  Today screen shows the counts it showed before.

### Phase 3 — At the user's own pace
**Goal:** the maintainer learns as many words a day as they want, on an app without the parts they
do not use.
- Day 8, own pace: the session without a daily number; the Pairs tab and its drill taken out; the
  Backup tab replaced by the download button on Today and the way back from the repository; the
  example sentences on the group map; the notes of the links on the back of a card. Progress saved
  before Day 8 is still read, with every word in its box and on its day.
- **Done when:** `npm test` passes in CI, with a test that reads progress saved before Day 8; by hand
  on the phone, a session gives new words until Stop, and after the progress is downloaded, the
  site's data cleared and the file put back, the Today screen shows the counts it showed before.

### Phase 4 — The same progress on two devices
**Goal:** the maintainer practises on the phone or the computer, and each goes on where the other
stopped.
- Day 9, the merge, with no network and nothing new on the screen: every answer is saved with its
  moment, in a new version of the saved format; progress and downloaded files from before Day 9 are
  still read, with every word in its box and on its day; two progresses are merged into one, and the
  order of the two makes no difference to the words.
- The move to `https://woordjes.yusup.dev/`, after Day 9's close and before Day 10. It is not a Day:
  no rule and no screen changes. Saved progress does not follow to a new address, so the order
  matters:
  1. On the phone, the maintainer opens the page where they practise, the icon or the browser, with a
     connection, downloads the progress and answers no more cards there. The version in the file must
     be Day 9's; if it is not, they open the page again and download again. They note how many words the
     file holds, and the box and due day of a few words not due for a week. The file is committed as
     `progress/progress.json` and merged, and the published file is seen to hold those words.
  2. The maintainer sets the domain in the repository's Pages settings, and after that makes the DNS
     record: a `CNAME` from `woordjes.yusup.dev` to `yusuprozimemet.github.io`. HTTPS is enforced as
     soon as GitHub offers it, and step 3 waits for that. No `CNAME` file is needed, since a workflow
     publishes the site.
  3. The new page goes on the home screen and is opened from there, since the icon may not see what was
     saved in the browser. The maintainer loads the file before answering any card: the page offers it
     only while it has no progress. If there is no offer, they open the page again with a connection.
     The offer names the number of words noted in step 1, and after loading, the Words screen shows the
     noted words in the same box and on the same day. Only then does the old icon come off: the old page is kept on the phone and would go on opening, with progress of its own.
  4. A pull request changes the old address where the repository names it as the live one: this plan,
     `README.md`, `CLAUDE.md`, `docs/procedure.md`, `docs/workflow.md`,
     `.claude/agents/instrument-auditor.md`, the address in `tests/sw.test.js` and the comment on shared
     caches in `sw.js`. The specs of Days 4 and 7 are closed and stay as they are.

  How it went, 28 Dec 2026: steps 1 and 3 had no progress to carry over, and the committed
  `progress/progress.json` holds no words, so the check by hand of the downloaded file's words has
  nothing to compare. The new address is live with HTTPS enforced. The old addresses of the app and
  the dashboard each answer 301 to the new one.
- Day 10, the login and the copy at Supabase: sign in and sign out on the Today screen, which also
  says whether everything has been sent. When the page is opened or looked at again, it fetches the
  copy and merges it. An answer is saved on the device first and then sent; one that could not be
  sent goes with the next answer, or when the page is opened or looked at again. The copy follows
  the rule of the merge: an older answer never replaces a newer one there. The first sign-in on a
  device merges what it holds and replaces nothing. Signing out leaves the progress on the device.
- Day 10 does not start before the move is done. Before its first track, the maintainer makes the
  Supabase project and the account, runs the SQL of `supabase/`, and gives the project's address and
  publishable key.
- **Done when:** `npm test` passes in CI, with tests of the merge, of progress saved before Day 9, and
  of what is sent and read back against answers written in the test; by hand, the new address shows the
  words of the downloaded file in the same boxes and on the same days; words answered on the phone
  without a connection and other words answered on the computer give the same counts on both Today
  screens once both have been online; a word answered on both has its newest answer on both; and while
  the table holds the account's progress, a request with the publishable key and no login reads no row
  and writes none.

### Phase 5 — The look of yusup.dev
**Goal:** the app looks like the maintainer's own site, `yusup.dev`, and does what it did.
- Day 11, the new look: white text, grey where it is quiet, red for a problem and one light blue,
  on black, in light and in dark mode; one typeface, Bricolage Grotesque; what matters on a screen
  is set very large, and the five boxes stand on one line. On the maps each kind of word keeps a
  colour of its own, a dark one with a bright edge. The font is a file of this repository, never
  asked of another site, so the page looks the same without a connection. No screen, sentence,
  press or rule changes.
- Day 11 starts after Day 10 has closed.
- **Done when:** `npm test` passes in CI, with tests of what the style declares; by hand on the phone,
  every screen is black and can be read, in light and in dark mode, and the letters are the same
  without a connection.

### Phase 6 — My notes on a word
**Goal:** what the maintainer wonders about on a card is written down there, comes back with the word
on both devices, and in time makes the word list better.
- Day 12: my notes on a word. The back of a card has a "My notes" box under the word list's `Notes`,
  where the maintainer writes, changes and deletes notes on that word. When the word comes back, its
  notes are shown. They are saved in a new version of the saved format, merged by a rule of their own,
  sent with the copy at Supabase and written in the downloaded file. Progress, copies and downloaded
  files from before Day 12 are still read, as progress without notes. Notes work without a connection,
  as the session does. Proposed with this: a note on a word that leaves the word list is kept, as the word's progress is.
- Day 13: notes from a word's page. A word's page has the same "My notes" box
  as the back of its card. On the Words screen a word opens its page, and Back returns to the same
  search. What is typed there is saved when the maintainer leaves the page.
- Day 14: from notes to the word list. The maintainer downloads the progress with the button on Today
  and commits it as `progress/progress.json`; no script logs in to Supabase. A command lists the notes
  not yet used, and `words/used-notes.json` remembers the used ones. When the maintainer asks, a
  session drafts one pull request from that list: `Notes` cells and new rows in `words/words.csv`, and
  new lines in `words/links.csv`. The maintainer reads it and merges it. Nothing is scheduled, and
  nothing merges by itself. Proposed with this: the same pull request marks its notes as used, the ones
  the maintainer turned down included; a used note is remembered with the moment of its last change, so
  a note changed after that is listed again; and the names of the command and of that file.
- Day 14 does not start until the maintainer has used the notes for a while and says so. What they
  wrote by then may change its outline, in a plan change.
- **Done when:** `npm test` passes in CI, with tests of the merge of notes in both orders, of a deleted
  note that stays deleted, of progress saved before Day 12, and of the command on a progress file
  written in the test; by hand, a note written on the phone without a connection is on the computer
  once both have been online, and a note deleted on one is gone from the other; and one pull request
  drafted from real notes has been read and merged, after which the command no longer lists them.

## Stopping points

Both were lifted for one test run of the driver, which built Days 1 to 7 and is over ("Course
corrections", 27 Dec 2026). What follows is what each stop was for; what
was left unchecked belongs to the week of use.

- **Day 1 (Phase 0) is a stopping point.** No project from the kit has been JavaScript. The
  maintainer opens the page on the phone, and the plan-auditor reads the plan against what Day 1
  showed about the kit's checks on this stack, before any rule is written. The
  dashboard is checked at this stop, not built (see "The dashboard").
- **Day 5 (Phase 1) is a stopping point.** The maintainer uses the app for a week. What that week
  shows decides what Phase 2 builds and in what order; stopping here, with a working daily
  session, is a valid end.

## Constraints

- No file of `app/` except `main.js` reads the clock, the page or the storage. A test holds it.
  None of them calls the network either.
- `package.json` has no `dependencies`, and there is no build step.
- Tests never use the network. What only a real Supabase project can show is checked by hand.
- The page never waits for Supabase: when it is slow, paused or gone, or nobody is signed in, a
  session runs as it did before Phase 4.
- The login is used only at `https://woordjes.yusup.dev/`, never at an address shared with another
  site.
- No secret key of Supabase, no password and no login token is ever in this repository. Each row of
  the table can be read and written only by the account it belongs to.
- The saved progress carries a version. A change of its format is a new version with a step
  that reads the old one; progress is never dropped silently.
- A press is saved before the next card is shown.
- The kit's files in this repository (`tooling/`, `dashboard/`, `.claude/`, `.github/`,
  `specs/README.md`) stay as copied, except the `PROJECT:` placeholders, what the kit leaves to
  the project, the publishing workflow, and fixes of the kit's own faults. A fault of the kit may be
  fixed here first; its pull request says that it changes the kit's files, and the fix is listed
  under "Course corrections" until the kit has it. The kit is not copied here again while a fix on
  that list is missing from it: the copy would undo the fix.

## What we are not doing

- **No typed answers.** The user judges each card with two buttons.
- **No other subject than Dutch words.**
- **No server of our own, and no accounts for others.** Supabase holds one account's progress,
  the notes in it included, in one table; the words, the maps and the rules stay in the static page.
- **No LLM.** None in the app, and no key or function for one. A session that drafts a pull request
  from the notes works in the repository, when the maintainer asks (Phase 6).
- **No adding or editing words in the app.** The word file is the only place words are written. A note
  is not a word: it changes the list only through a pull request (Phase 6).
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
  as git and GitHub have it, and its tests pass in CI; at the Day 5 stop, the same for
  Days 2 to 5. A fault found there follows the rule on the kit's files ("Constraints").

## Unverified

Still open on 28 Dec 2026. The first two are for the week of use, the other two for Day 10:

- **Not every link is known to be checked as Dutch.** The maintainer corrected nine on
  26 Dec 2026, one of them taken out, which leaves 121 (PR #4; Day 1's Notes list them). No read of
  the other 113 is recorded.
- **How long a phone's browser keeps a site's saved data,** and whether putting the page on the
  home screen changes it. It was to be checked before Phase 2 and was not. The page opened from the
  home screen may not see progress made in the browser, so it goes on the home screen before the
  week starts. The downloaded file is the guard either way.
- **What a pause does to the page.** Supabase pauses a free project after about a week of low
  activity, and its documentation gives a year to resume one by hand. Whether daily practice is
  enough activity, and what a paused project answers, has not been tried.
- **What else can read the login.** After the move, no other site of the maintainer has the app's
  address. The dashboard still does, so its scripts could read the saved login. They all come from this
  repository; its page also loads fonts from Google. Day 10's spec says what is stored and for how long.

## Course corrections

<!-- Added by plan-change PRs, newest first: what a stopping point or audit found, and what the
maintainer chose. Empty at the start. A stop's decisions go under their own heading,
"## Course correction after Phase N", N the stop item's phase: that heading lifts the stop. An
entry left here lifts it only if it names "Phase N"; one that names only the day does not. -->

- **30 Dec 2026, after Day 12: Day 13 is notes from a word's page.** The maintainer saw
  "No linked words." on the page of `ernstig`, wanted `serieus` beside it, and had no place to write
  that down outside a practice session. They chose to search the word on the Words screen, open its
  page and write a note there. Adding a word in the app was weighed and not chosen: the word file stays
  the only place words are written, and the Day that reads the notes moved
  from 13 to 14.
- **29 Dec 2026, after Day 11: Phase 6, the maintainer's own notes on a word.** A card makes the
  maintainer wonder about a word, and the app had no place to write that down. They chose notes inside
  the saved progress, on both devices, and later a pull request drafted from those notes on their
  request. They decided against an LLM in the app, accounts for others and a table for the notes. They
  confirmed that the repository becomes the home of the word list, that the notes are public in the
  committed progress file, that a deleted note leaves a marker without its text, and that the newest
  change of a note wins. A second, private file for the notes was weighed and not chosen: it needs
  another button and another step each time.
- **28 Dec 2026, before Day 10: Phase 5, the look of yusup.dev.** The maintainer asked for the look of
  their own site and saw a working mock-up of it beside today's page. It ends the look of the mock-ups
  of 27 Dec 2026, the blue sign, the white panels and the orange button, and the choice of the
  phone's own font: the page may carry a font, as a file of its own. Always dark was proposed with
  the mock-up. It waits for Day 10, which adds the login to Today.
- **28 Dec 2026, before Day 9: the app gets its own address before the login.** Phase 4 left open that
  the maintainer's other GitHub Pages sites could read the saved login. The maintainer chose to move the
  app to `woordjes.yusup.dev`, after Day 9 and before Day 10, with the dashboard under it, and to carry
  the progress over as a committed file. The order of the steps was proposed with this change.
- **28 Dec 2026, after Day 8: Phase 4, the same progress on two devices.** The maintainer needs the
  same progress on the phone and the computer, the first of the reasons this plan named to weigh a
  server again. They chose Supabase on its free plan with a login, the app still on GitHub Pages and
  working without a connection, and a merge word by word in which the newest answer wins. The rest of
  Phase 4 was proposed with this change. The download and the committed file of Phase 3 stay, as a
  copy that does not depend on Supabase. Phase 3's checks by hand are still open and stay so.
- **28 Dec 2026, before Day 8: the progress file may be public, and the links keep their notes.** "Unverified"
  left open on 27 Dec how a downloaded file gets back to the phone. The maintainer commits it here,
  on the condition that this is safe. It holds the Dutch words and the pairs practised, with their
  boxes, days and misses, the day each word was started, the settings and the day it was saved, and
  no name. On this date only the maintainer can write to the repository,
  so nobody else's file gets in unless they merge it. A committed file stays in the history after it
  is deleted. They also keep the short notes, such as "fact vs person/place", on the back of the card.
  Day 8's spec says what the page offers when the saved progress cannot be read, which today is
  repaired by loading a backup.
- **27 Dec 2026, after Day 7: Phase 3, from the maintainer's first use.** The entry below asked for a
  reason from the week of use. The maintainer gave one early: they learn at their own speed, sometimes
  much faster and sometimes slower, never 8 words a day, and see no use for the Pairs and Backup tabs.
  They chose: no daily number; no pairs; a download of the progress in place of the Backup tab, put
  back from VS Code; and, on the group map, the example sentences. The week of use goes on beside
  Phase 3. Its by-hand checks of the pairs and of loading a backup are dropped, and so is the read of
  the pairs' 14 sentences; Phase 3's "Done when" holds the check that progress can be put back.
- **27 Dec 2026, after Day 7: the run is over, and the current step is the week of use.** All seven
  Days are closed and no Day follows. The maintainer uses the app on the phone for a week, and in it
  does what the lifted stops left: the "By hand" checks of Days 1 and 3 to 7, which hold the phone's
  part of each phase's "Done when"; the look at the dashboard with Days 2 to 5 drawn, which the
  Day 5 stop asked for; and what "Unverified" lists. The plan-auditor's read came after the run, at
  the end of Phase 2. The driver stays parked (issue #73), since it has no next step.
  A Phase 3 is written only if the week gives a reason: the phone loses progress, or one of the
  reasons this plan names to weigh a server again ("GitHub Pages, no server"). A fault found in the
  week needs no phase: it is fixed on the rung of the size-of-change ladder it needs
  (`specs/README.md`), a Day of its own when a Day's criteria cover it. Without a reason, the plan
  ends here.
- **27 Dec 2026, after Day 7: faults of the kit were fixed here.** Pull requests #74, #75, #76 and #77
  changed the kit's code in `dashboard/` and `tooling/`, against the rule that it stays as copied.
  The rule now allows it ("Constraints"). To send to the kit: the fixes in all four, and one from
  PR #1, in `test_the_projects_tests_run_before_the_dashboards`, which the kit's #123 does not have.
  What names this project's own files stays here: `dashboard/config.json` and the list `READS` with
  its test in #74, and the `app/` entry of `dashboard/page/file-stations.json` with its test in #76.
- **Phase 0 stop:** lifted on 27 Dec 2026, before Day 1. The maintainer chose to test
  agentic-workflow-driver on this project at its level 3, Days 1 to 7 in one run, and to let it run:
  the test succeeds or it fails. The run does not wait after Day 1 for the page to be opened on the
  phone; what the stop would have checked is read after the run. Nor does it wait for the maintainer's
  two reads, of the links before Day 1 merges them and of the pairs' sentences drafted for Day 5: a
  read not done by then comes after the run.
- **Phase 1 stop:** lifted on 27 Dec 2026, for the same run. Phase 2 is built as this plan has it, Day 6
  and then Day 7, without waiting for the week of use, which comes after Day 7.
- **27 Dec 2026, before Day 1: the driver finds the kit's scripts.** It starts `scripts/spec-drift.py`
  and `scripts/pr-names.py`, the paths they had before `kit-v3`. Two small files there run the kit's
  own, and the kit's files stay as copied.
- **26 Dec 2026, before Day 1: the seen-red check runs Node's test runner itself.** The plan named
  the kit's `npm` runner, which looks for a summary line Node's test runner never prints, so every
  new test would have failed the check. The maintainer set `TRACK_RED_RUNNER` to
  `node --test --test-name-pattern {test}`.
- **26 Dec 2026, before Day 1: words are learned by their links.** The plan treated each word as a
  card of its own; the maintainer learns from graphs of related words and pairs, and saw mockups of
  both. The maintainer chose GitHub Pages over a server on Railway. The plan gained the groups, the
  links, the maps and the pair drill, and one Day: seven, with the second stop after Day 5.
- **26 Dec 2026, before Day 1: the kit was copied again at `kit-v3`** (PR #1), and it brought the
  dashboard this plan meant to port at the Day 1 stop. The maintainer chose: no port from
  agentic-workflow-driver; Day 1 publishes the page under `/dashboard/`; the stops after Day 1 and
  Day 4 (now Day 5) check it and build nothing. The paths in this plan are the new copy's.

## Day-by-day specs

The phases are broken into day specs in [`specs/`](specs/). Read
[`specs/README.md`](specs/README.md) for the workflow.

1. Phase 0: Day 1. **Stop and evaluate.**
2. Phase 1: Days 2-5. **Stop and evaluate.**
3. Phase 2: Days 6-7.
4. Phase 3: Day 8.
5. Phase 4: Days 9-10, with the move to `woordjes.yusup.dev` between them.
6. Phase 5: Day 11.
7. Phase 6: Days 12-14.

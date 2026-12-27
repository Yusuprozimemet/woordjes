# Day 08 — Own pace

**Phase:** 3 · **Depends on:** Day 7 · **Expected PRs:** 11

## Goal
A session gives new words until the user taps Stop, the Pairs and Backup tabs are gone, and progress
lost from the phone can be loaded again from a file the maintainer committed.

## In scope
- `app/schedule.js`: a session without a daily number, what Today counts, the presses `loadOffer` and
  `restart`; the drill's and the Backup screen's rules go.
- `app/views.js`: the card's place line, Today, the examples on the group map, the notes on the back of
  a card, three tabs. The Pairs screens go, and so does `app/backup-view.js`.
- `app/offer-view.js`, new: the offer, and Today when the saved progress cannot be read.
- `app/links.js`: `neighbours` gives each link's note.
- `app/progress.js`: `offerOf`. The saved format does not change ("The saved format").
- `app/main.js`: fetches the committed progress, downloads the unreadable text; the picked file goes.
- `progress/progress.json`, new: the committed progress, at first with no words. `scripts/site.js`
  publishes it. `.prettierignore` gains `progress/`, since the app writes the file on one line.
- `index.html`: the style of what is new; the style only the drill or the Backup screen used goes.
- The tests of every criterion replaced below ("What each track removes").

## Out of scope
- Merging two progresses: a load replaces the phone's, which has no words or cannot be read.
- Loading the committed file over progress that has words: clear the site's data first (Notes).
- The examples and the notes on the word map: `plan.md` asks for them on the group map and the card.
- Taking `Sentence` and `Other` out of `words/links.csv`: `plan.md` keeps them, so C05.1 and C05.2 stay
  in force.
- Committing a real progress file: the maintainer's (H08.1).

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | what must stay true: C08.1–C08.4 |
| — | | an area PR, `tooling/lift-the-test-count`, that takes `test_count` out of `dashboard/config.json` ("The test count") |
| A | | the card's place and Today's numbers: C08.5–C08.7 |
| B | | the session without a number: C08.8–C08.11 |
| C | | the examples and the notes: C08.12, C08.13 |
| D | | the committed file and the rules of loading it: C08.14–C08.16 |
| E | | the offer, the download and the unreadable progress on Today: C08.17–C08.20 |
| F | | three tabs, and the Backup screen gone: C08.21, C08.22 |
| G | | the pair drill gone: C08.23; `test_count` put back |

A comes before B so that no merge publishes "Card 3 of 636" or "636 new words". E comes before F so
that no merge leaves unreadable progress without a way out. G deletes whole test files and will pass
400 changed lines: it carries an `Oversized:` line.

**The test count.** "Frozen files stay unedited" fails a pull request that leaves fewer tests than it
found, and Tracks A, B, F and G each remove more tests of replaced criteria than they add. The rule is
read from `main`, so it is lifted there first, after Track 0 merges, by a pull request that does only
that; Track G puts it back unchanged (`docs/procedure.md`, "Before pushing"). It takes the
maintainer's agreement, asked in this spec's PR. In between no pull request has its tests counted;
`lost-asserts.py` still warns of each test or assert removed, and each track's PR says why.

## The screens, exactly

**A card's place.** `start` puts `due` in the card's state: how many of its cards are words to repeat.
They come first, so the card at `at` (from 0) says, front and back:

| Card | Line |
|---|---|
| `at` < `due` | `Repeating 3 of 12` (`at` + 1 of `due`) |
| any other | `New word 4` (`at` − `due` + 1, counted in this session) |

**Today,** top to bottom, with progress that can be read:

1. the message, when there is one; the offer, when there is one;
2. the topics; on the sign `12 words to repeat`, `5 new words started today` and `Start repeating`;
3. `Next: <group>, 8 words, 3 not started` with `Open its map`;
4. the five boxes, `240 words not started`, the card front;
5. `Your progress is only on this phone.` and `Download my progress`, once a word is started.

`5 new words started today` takes the place of the count of new words to come, which without a daily
number would only repeat "not started". The user sees what they did, not what is left of a quota.

**The offer,** a panel:

> The owner of this site keeps a copy of their own progress here: 312 words, saved 2027-01-02.
>
> Load it only if you are the owner. If you are a visitor, leave it: your own progress is kept on your
> phone.
>
> [I am the owner: load this progress]

**Today, when the saved progress cannot be read,** shows no topic, count or start, but the message and:

| Problem | What it offers |
|---|---|
| `The saved progress cannot be read.` | `Download what is saved`; `Loading a copy or starting again removes what is saved on this phone. Download it first if you want to keep it.`; the offer, when there is one; `Remove it and start again` |
| `This progress was saved by a newer version of the page.` | `Close the page and open it again to get the newer version.` and `Download what is saved`; nothing that would write over it |

`Download what is saved` gives the saved text as it is, in a file `woordjes-unreadable.txt`.

## The committed file

- **One path:** `progress/progress.json`, in the repository and on the site. It holds what
  `Download my progress` gives (C06.5's text). The download keeps its dated name, so the maintainer
  saves it over that path; a test refuses a second file in `progress/`, so a forgotten rename fails CI.
- **At first it has no words,** which is no offer (C08.15). So the path `main.js` fetches is always on
  the site, and C01.15's test holds unedited.
- **Published, not kept offline.** `scripts/site.js` copies it and leaves it out of `sw.js`'s list. From
  the list it would be answered from the phone's cache, and the first opening after a commit would
  offer the older copy; once that is loaded, the page never offers the newer one. It would also be
  stored on every visitor's phone. The price: without a connection there is no offer.
- **When it is fetched:** `main.js` draws Today first, then, only when the progress has no words or
  cannot be read, fetches it with `cache: "no-store"`, puts `offerOf(text)` in `data.offer`, and draws
  again if the screen is still `today`. A fetch that fails gives no offer and no message; it never
  joins the problems of the word files, which stop the page.

## The saved format

It stays version 1, `pairs` and `settings.newPerDay` included. No screen reads the two any more, a new
progress still starts with `pairs` `{}` and `newPerDay` 8, and an answer keeps what they hold. Without
them `readProgress` refuses a text, so leaving them out would take a version 2 and a step that reads
version 1, to save a few bytes. C04.1 to C04.3 stay in force, and a file downloaded before Day 8 loads.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C08.1 **hold** — A text saved before Day 8, written out in the test (version 1, a word in each
      of the five boxes, one pair, `newPerDay` 5, `front` `Dutch`), gives through `firstState` every
      word with its box, day, misses and `started`, and Today's five boxes at 1; after one answer,
      `writeProgress` of the progress `save` was given still holds the pair, `newPerDay` 5 and the other
      four words as they were. To break, one each: `readProgress` refuses a text whose `pairs` is not
      empty; `writeProgress` writes `pairs: {}`.
      Test: `C08.1:`
      Plan: N20 "Progress saved before Day 8 is still read, with every word in its box and on its day."; P18 "progress is never dropped silently"
- [ ] C08.2 **hold** — With a row removed from the word file, its word is in no session, no box's count
      and not among those not started, and after the next answer the saved text still holds its progress
      as it was. To break: in `writeProgress`, `{ ...progress, version: 1 }` →
      `{ ...progress, words: {}, version: 1 }`.
      Test: `C08.2:`
      Replaces: C06.2 — was: the same, and the word in no ready pair
      Plan: P25 "in no session and no count, its progress kept"
- [ ] C08.3 **hold** — A link of kind `easy to confuse` is drawn with its kind on the group map, on the
      word map of each of its two words, and under `Linked words` on the back of each one's card. To
      break, one each: `groupMap` leaves out the links of that kind; `neighbours` gives `kind: ""`.
      Test: `C08.3:`
      Plan: N19 "stay on the maps and on the back of a card"
- [ ] C08.4 **hold** — On a `today` and on a `maps` state with a `problem`, each of `start`, `turn`,
      `knew`, `didNot` and `stop` gives the state back unchanged and never calls `save`; `today` and
      `maps` give their screen with `progress: null` and the `problem` kept, `today`'s as
      `{ screen: "today", topic: "", message: "", progress: null, problem }`. Without a problem,
      `{ to: "today" }` gives `{ screen: "today", topic: "", message: "", progress }` from any screen,
      Today with a topic included, and `today`, `maps` and `group` give no `problem` key. To break:
      `carry` leaves the `problem` out.
      Test: `C08.4:`
      Replaces: C05.15 — was: the same, with the `pairs` screen among those that keep the problem
      Plan: P18 "progress is never dropped silently"
- [ ] C08.5 **new** — `start` gives a card state whose `due` is the number of its cards that are words
      to repeat, and `cardView` writes the lines of "A card's place" on front and back: with two words
      to repeat and two new, `Repeating 1 of 2`, `Repeating 2 of 2`, `New word 1`, `New word 2`; with
      none to repeat the first card says `New word 1`. No card says `Card`. The front holds the meaning,
      a button `Turn` (`data-to="turn"`) and a button `Stop` (`data-to="stop"`), and not the word, its
      `Example`, `Grammar`, `Notes` or a linked word; `act`, given each button's `data-to`, gives the
      back and the end screen. Red today: the first card says `Card 1 of 4`.
      Test: `C08.5:`
      Replaces: C04.9 — was: the same front, with `Card 4 of 12` as its place
      Plan: P22 "The card shows the meaning first"; P19 "the day's cards one at a time, turn, two buttons"; N15 "No number limits the new words of a day"
- [ ] C08.6 **new** — `today(data, progress, day, topic)` gives exactly
      `{ due, started, boxes, notStarted, next }`: the words to repeat, the words whose `started` is that
      day, the words in each of the five boxes, those not started, and the first group with a word not
      started as `{ name, size, notStarted }`, `null` when every group is started. A word the file has
      not is in no count, one started that day included. Red today: it gives `fresh` and `ready`, and no
      `started`.
      Test: `C08.6:`
      Replaces: C05.7, C06.13 — was: `today` counts the new words of today's session, the pairs ready and how many of today's new words the next group has; a retired word started that day takes no new word's place in the daily number
      Plan: P23 "how many words are due, how many are new, how many are in each box"; N14 "the next group stays"; P25 "in no session and no count"
- [ ] C08.7 **new** — `todayView(state, data, day)` holds every number of C08.6 with its name, 0 in the
      plural: `1 word to repeat` / `2 words to repeat`, `1 new word started today` /
      `2 new words started today`, `Box 1: 3` to `Box 5: 0`, `1 word not started` /
      `2 words not started`, `Next: <name>, 1 word, 1 not started` / `…, 2 words, 2 not started` with a
      button `Open its map` (`data-to="group"`, `data-name`); `Start repeating` (`data-to="start"`), left
      out when nothing is to repeat and nothing is not started; the topics to choose from; the card
      front; the state's `message`. It names no pair and has no `Compare them`. With a `problem` it shows
      the problem's sentence and none of these but the `message`; the test looks for each one's absence,
      so what C08.19 adds does not fail it. Red today: it says `1 new word`, `1 new today` and
      `1 pair ready`.
      Test: `C08.7:`
      Replaces: C05.10 — was: Today with `1 new word`, `1 new today`, `1 pair ready` and `Compare them`
      Plan: P23 "and a topic to narrow the session"; N14 "the ready pairs go from Today"
- [ ] C08.8 **new** — `session(data, progress, day, { topic })` gives every word to repeat, then every
      word not started, in C02.7's order, whatever `settings.newPerDay` holds (0 and 8 in the test) and
      however many words were started that day (9 in the test). A word answered that day is not in the
      session asked for again on that day, whatever the answer, and a new word not reached is. With a
      `topic` it holds only that `Topic`'s words; a topic no word has gives an empty session. Red today:
      without `newPerDay` it gives no new word.
      Test: `C08.8:`
      Replaces: C02.6, C02.8 — was: `session` adds new words up to `newPerDay`, less those started that day in any topic
      Plan: N15 "No number limits the new words of a day, and a word not reached stays new."; P14 "is every word due on that day or earlier, the longest overdue first"; P15 "narrows both to that `Topic`"
- [ ] C08.9 **new** — With a topic chosen, every number of C08.6 and the session `start` deals from Today
      are that topic's, all its new words included with `newPerDay` 1; choosing `All topics` undoes it.
      The choice is not saved, and with a `problem` `chooseTopic` gives the state back. Red today:
      `start` deals one new word.
      Test: `C08.9:`
      Replaces: C05.8 — was: the topic narrows the due words, the day's new words, the boxes, the next group and the session, and not the pairs ready
      Plan: P15 "A topic chosen on the Today screen narrows both to that `Topic`."
- [ ] C08.10 **new** — The 40 days below, played by the test, give each day's session as written here:
      the words answered, then those not reached; an empty one on every other day of the 40; and after
      day 40 the boxes and due days under the table. Red today: day 1's session has no word.
      Test: `C08.10:`
      Replaces: C02.11 — was: 40 days played with `newPerDay` 2
      Plan: P16 "plays 40 days of presses on a word list written in the test"
- [ ] C08.11 **new** — `setFront` saves `English` or `Dutch` and gives the state back for any other
      value; a saved setting clears the `message`; one that is not saved leaves the progress as it was,
      with C04.6's message. With a `problem` it gives the state back and never calls `save`.
      `setNewPerDay` gives the state back and never calls `save`, and Today has no `New words a day`.
      Red today: `setNewPerDay` saves.
      Test: `C08.11:`
      Replaces: C05.9 — was: `setNewPerDay` saves a whole number from 0 to 50 and refuses the rest with a message; `setFront` as here
      Plan: P24 "the setting for new words a day goes; the setting that turns the card round stays"
- [ ] C08.12 **new** — In `groupView` every box, in a pair or alone, holds its word's `Example` under the
      `English`, escaped, in an element with `lang="nl"`; a word drawn in two pairs shows it in both, and
      an empty `Example` leaves no element. (Already true: the boxes round a word on the word map hold
      none.) Red today: no box holds an `Example`.
      Test: `C08.12:`
      Plan: N18 "Each word on the group map shows its example sentence"
- [ ] C08.13 **new** — `neighbours(dutch, links)` gives the other word, the kind and the `note` of every
      link that names the word, in `From` or in `To`, in the links file's order, across groups too; an
      empty list for a word with none. On the back of a card each linked word with a `note` shows it,
      escaped and as text; an empty one leaves no element. (Already true: the word map shows no note.)
      Red today: `neighbours` gives no `note`, and the back shows none.
      Test: `C08.13:`
      Replaces: C03.3 — was: `neighbours` gives the other word and the kind only
      Plan: N21 "shows the `Note` of a link beside the linked word"; N11 "The back of a card lists the word's links."; N09 "The word map puts one word in the middle with its linked words around it"
- [ ] C08.14 **new** — In the repository `progress/` holds `progress.json` and nothing else, and
      `readBackup` accepts its text. `scripts/site.js site --version abc` copies it, and writes a `sw.js`
      whose cache is `woordjes-abc` and whose list is exactly the files it copied but `sw.js` and
      `progress/progress.json`, each with `/`; a file already in the folder before the run is not in it.
      (Already true: `sw.js` calls no `respondWith` for a file not on its list; the test asks for
      `progress/progress.json`.) Without `--version`
      the cache is `woordjes-dev`; the usage line and exit 1 stay as C01.15's test holds them, a
      `--version` with no value takes it, and `dashboard.yml` runs
      `node scripts/site.js site --version "$GITHUB_SHA"`. Red today: there is no `progress/`.
      Test: `C08.14:`
      Replaces: C07.1 — was: the list is exactly the files `site.js` copied but `sw.js`
      Plan: N17 "The maintainer puts a downloaded file back from VS Code, not by picking it on the phone"; P28 "under a cache named by a version the publishing sets"
- [ ] C08.15 **new** — `offerOf(text)` gives `{ saved, progress }` for the text `backupOf` gives for
      progress with a word, and `null`, without throwing, for `null` (the fetch failed), for a text
      `readBackup` refuses (one that is not JSON and one of version 2 in the test) and for a file with no
      words. Red today: no `offerOf`.
      Test: `C08.15:`
      Plan: N22 "When the phone has no progress, the page offers to load the file from the site."
- [ ] C08.16 **new** — `loadOffer` on Today, with `data.offer` and either progress with no words or the
      problem `The saved progress cannot be read.`, calls `save` once with the offer's progress and gives
      `{ screen: "today", topic: "", message: "", progress }` holding it, its settings included and the
      `problem` gone. When it is not saved the state stays as it was, with C04.6's message. With no
      offer, with a word in the progress, on another screen or with the newer version's problem, it gives
      the state back and never calls `save`. Red today: `act` knows no `loadOffer`.
      Test: `C08.16:`
      Replaces: C06.8 — was: `replace` saves the progress of a picked backup file, over progress with words too
      Plan: N17 "The maintainer puts a downloaded file back from VS Code, not by picking it on the phone"; P27 "the maintainer puts a downloaded file back from the repository"
- [ ] C08.17 **new** — With `data.offer` and progress that has no words, Today shows the three texts of
      "The offer", in that order and before `Start repeating`: the number of entries under `words` in the
      offer's progress as `1 word` / `2 words`, its `saved` day, and the button with
      `data-to="loadOffer"`. A setting saved before any word is started leaves the offer there. With a
      word in the progress, or with no offer, Today has none of the three. Red today: no offer is shown.
      Test: `C08.17:`
      Replaces: C06.9 — was: the Backup screen says what a picked file and this phone hold, with `Replace my progress` and `Keep what I have`
      Plan: N22 "When the phone has no progress, the page offers to load the file from the site."; P27 "loading one shows what it holds before it replaces anything"
- [ ] C08.18 **new** — Today says `Your progress is only on this phone.` and has a button
      `Download my progress` (`data-to="saveBackup"`, which `main.js` answers with C06.5's file) when the
      progress has a word, and neither when it has none or cannot be read. Red today: Today has neither.
      Test: `C08.18:`
      Plan: N16 "A button on the Today screen downloads the progress as one file."; P26 "a button on the Today screen downloads the progress as one file"
- [ ] C08.19 **new** — With each of the two problems, Today shows the sentence, the `message` and what
      its row of the table under "The screens, exactly" lists, in that order, the warning before every
      button that replaces what is saved, and no `data-to="start"`:
      `Download what is saved` has `data-to="saveUnreadable"`, `Remove it and start again` has
      `data-to="restart"`. `restart` with `The saved progress cannot be read.` calls `save` once with the
      progress `readProgress(null)` gives and opens Today on it, the `problem` gone; when it is not saved
      the state stays, with C04.6's message. With the newer version's problem, or with none, `restart`
      gives the state back and never calls `save`. Red today: Today shows the sentence alone.
      Test: `C08.19:`
      Replaces: C06.10 — was: the Backup screen shows the sentence and the file field, and a picked file can replace the unreadable progress
      Plan: P18 "progress is never dropped silently"
- [ ] C08.20 **new** — The next group and the offer are each on a white panel. The words to repeat with
      their button, and a card's word on the front in both languages and on the back, are in a sign, blue
      with white text and a white line. `Start repeating`, `Turn` and `Next word` are orange, and no
      other button is. Red today: the offer has no panel.
      Test: `C08.20:`
      Replaces: S-mockup-look.1, S-mockup-look.2, S-mockup-look.6 — was: the same looks, with a pair's sentence on blue, `Next` and `Replace my progress` orange, and the ready pairs and a picked backup on panels
      Plan: none — how the page looks is the mockups', and `plan.md` commits to no colour
- [ ] C08.21 **new** — The tabs are `Today`, `Maps` and `Words`, the open one marked
      `aria-current="page"`: `Today` on `today` and `done`, `Maps` on `maps`, `group` and `word`, `Words`
      on `words`; a card has none. `pageView(state, data, day)` ends with the screen's own view:
      `todayView(state, data, day)` on `today`, with the `day` it was given, `wordsView(state, data, day)`
      on `words`, `doneView` on `done`, and `mapsView`, `groupView` and `wordView` on theirs; on a card it
      is `cardView` alone. The page opens on `Today`. Red today: there are `Pairs` and `Backup` tabs.
      Test: `C08.21:`
      Replaces: C07.11 — was: five tabs, with `Pairs` and `Backup`, and a drill's `pairView` alone
      Plan: P32 "The Words screen"; P26 "the Backup tab goes"; N05 "dropped with the pair drill"
- [ ] C08.22 **new** — `{ to: "backup" }` gives the state back from Today, with a problem and without, and
      no file of `app/` holds `type="file"`. (Already true off the Backup screen: `pickBackup`, `keep` and
      `replace` give the state back and never call `save`.) Red today: `backup` opens the Backup screen.
      Test: `C08.22:`
      Replaces: C06.7 — was: `backup` opens the Backup screen, `pickBackup` reads a picked file there and `keep` drops it
      Plan: P27 "the field that loads a file goes"
- [ ] C08.23 **new** — With a pair the drill would have had ready, and with a pair that has no
      `Sentence`, `compare`, `pairs` and `both` give the state back and never call `save`, and
      `app/schedule.js` and `app/views.js` export no `pairKey`, `readyPairs`, `answerPair`, `rightForm`, `pairView`,
      `pairsView` or `bothView`. (Already true off the drill: `choose` and `nextPair` give the state
      back.) Red today: `compare` starts the drill.
      Test: `C08.23:`
      Replaces: C02.9, C02.10, C05.3, C05.4, C05.5, C05.6, C06.15 — was: the pairs that are ready, their boxes, the drill, its answer, the Pairs screens, and a pair that left the word file during the drill
      Plan: N05 "dropped with the pair drill"; N06 "dropped with the pair drill"; N12 "dropped with the pair drill"; N13 "dropped with the pair drill"

## The 40 days

Words `a` to `f` in the file's order; groups G1: `b`, `a`; G2: `c`, `d`; `e` and `f` in no group,
`f` learned before `e`. First day 2026-12-27. Each day the user answers every word to repeat and then
as many new words as they like: three on day 1, none on day 2, one on day 3, none on day 4, two on
day 5. Every answer is "knew it" but the one marked `*`. A session is the words answered followed by
those not reached.

| Day | Date | Answered | Not reached | Day | Date | Answered |
|---:|---|---|---|---:|---|---|
| 1 | 2026-12-27 | b a c | d f e | 13 | 2027-01-08 | a |
| 2 | 2026-12-28 | a b c | d f e | 14 | 2027-01-09 | d |
| 3 | 2026-12-29 | d | f e | 16 | 2027-01-11 | a e f |
| 4 | 2026-12-30 | d | f e | 23 | 2027-01-18 | a |
| 5 | 2026-12-31 | a b c f e | | 26 | 2027-01-21 | b c |
| 6 | 2027-01-01 | e f | | 28 | 2027-01-23 | d |
| 7 | 2027-01-02 | d | | 30 | 2027-01-25 | e f |
| 9 | 2027-01-04 | e f | | 37 | 2027-02-01 | a |
| 12 | 2027-01-07 | a* b c | | | | |

After day 40 every word is in box 5: `a` due 2027-03-03, `b` and `c` 02-20, `d` 02-22, `e` and `f` 02-24.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 23); do grep -rq "C08\.$i:" tests || { echo "no test is titled C08.$i:"; exit 1; }; done
```

By hand, on the phone (the maintainer): a session gives new words until Stop; and after the progress is
downloaded, committed as `progress/progress.json` and published, and the site's data cleared, the page
offers it, and once loaded Today shows the counts it showed before. In a desktop browser: with the text
`x` stored under `woordjes` and the page opened again, `Download what is saved` gives a file holding `x`.

## Notes
- **What each commitment that changed rests on now.** N05, N06: C08.23 (N05 also C08.21). N12, N13:
  C05.1 and C05.2, which check the two columns the plan keeps, and C08.23. N14: C08.6 and C08.7. P14,
  P15: C08.8 (P15 also C08.9). P16: C08.10. P24: C08.11. P26: C06.5, C08.18 and C08.21. P27: C06.6,
  C08.16, C08.17 and C08.22. N15: C08.5 and C08.8; N16: C08.18; N17: C08.14 and C08.16; N18: C08.12;
  N19: C08.3; N20: C08.1; N21: C08.13; N22: C08.15 and C08.17.
- **C07.11, not C06.11.** Day 7 replaced C06.11 with C07.11, so C07.11 is the one in force, and C08.21
  replaces it.
- **Decided here:** the words of the offer and of the unreadable progress, the place line, and
  `5 new words started today`. The maintainer reads them in the spec's PR.
- **What each track removes.** A criterion's old test goes in the track that lands its replacement,
  except where the old code stays longer: C06.8, C06.9, C06.10 and the Backup half of S-mockup-look.6
  go with the Backup screen in Track F, and S-mockup-look.1's `.sentence` and .2's `.replace` leave
  C08.20's test out of account until the style goes (Tracks F and G). `tests/backup.test.js` keeps
  C06.5's and C06.6's tests.
- **Breaks to retire (H05.2).** CI replays the breaks of a replaced criterion until this Day's close
  ticks the replacement, so each track pins with `break.py --retire` those whose find it removes, and
  re-records those of a criterion still in force: C05.13's `new Date()` in `today` (Track A), both of
  C06.12's, in `app/backup-view.js` (Track F), C04.13's `data-to="maps"` in the tabs (Track F) and its
  problem return in `todayView` (Track E) among them. Track C re-records C08.3's `neighbours` break,
  since it adds `note` to that line.
- **Tests of criteria still in force that a track edits.** Only what the change makes wrong; what they
  expect of the rules stays.
  - Track 0 deletes the tests of C05.15 and C06.2.
  - Track A: C04.4's whole card state gains `due`; C05.11's place line; `today()`'s `fresh` and `ready`
    in the tests of C06.1, C06.3, C06.4 and C05.8 (C05.8 is replaced in Track B); the ready pairs'
    panel in S-mockup-look.6.
  - Track B: `newPerDay` handed to `session` in the tests of C02.7, C04.4, C04.7, C06.1, C06.3 and
    C06.4, and the word lists of those that count on it to end a session.
  - Track D: C07.2's test takes the files of the folder for the list; it leaves out
    `progress/progress.json` as it does `sw.js`.
  - Track G: `tests/new-word-file.test.js`, `tests/page.test.js` and `tests/today-views.test.js` import
    `pairKey`, `readyPairs` or `rightForm` by name, and one missing export fails the whole file.
- **Between Tracks A and B** Today counts every word not started while a session still stops at the
  daily number: after it, `Start repeating` leads to `Nothing to practise today.` until B merges.
- **The offer is gone once a word is started.** An owner who starts practising before loading has to
  clear the site's data to see it again. A load over progress with words would need a choice between
  two, which this Day leaves out.
- **Storage the browser blocks** reads as `The saved progress cannot be read.` `restart` and `loadOffer`
  then say `Not saved. The phone refused to store it.`, and `Download what is saved` does nothing.
- **What only the By hand lines check:** `main.js`'s fetch, its second draw and its two downloads. No
  test runs `main.js`; C01.15's test holds that the fetched path is on the site.
- **Assumed** — a request `sw.js` does not answer goes to the network, and `cache: "no-store"` passes the
  browser's own cache: not run: Track E, in a desktop browser on a local server, before its PR.
- **Assumed** — the phone's browser saves a file the page makes, from the home screen too: not run since
  Day 6: the maintainer, in the By hand lines.
- **Spec written and audited.** The plan-auditor read Phase 3 first: no plan change, 10 findings, taken
  up while writing. The spec-auditor then made 9 findings, all fixed before any code: D08.1–D08.9.
- **Defect** D08.1 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  four tracks lower the test count, which a required check refuses, and no pull request lifted the rule.
- **Defect** D08.2 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  Track A breaks tests of criteria in force that the spec gave to Track B, or to no track.
- **Defect** D08.3 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  Track D breaks C07.2's test, which was not named.
- **Defect** D08.4 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  C08.7 left the `message` out of Today with a `problem`, and C08.19 shows it.
- **Defect** D08.5 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  the 40 days said two answers are marked `*`; the table marks one.
- **Defect** D08.6 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  loading the offer over unreadable progress came with no warning that it removes what is saved.
- **Defect** D08.7 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  `Download what is saved` had no file name and nothing that checks it.
- **Defect** D08.8 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  C08.20 let `Stop` or `Knew it` be orange, which S-mockup-look.2 refuses.
- **Defect** D08.9 — found: auditor · at: audit · cause: spec · made: Day 08 · catchable: auditor ·
  the Notes missed three breaks and three test files, and did not say whether `pairKey` goes.
- **Hand-off** H08.1 → the maintainer: committing a real progress file. Save the download as
  `progress/progress.json` over the one there, on a branch `docs/<slug>` (`main` takes no direct push),
  and open a pull request; the page offers it once that merge has published.

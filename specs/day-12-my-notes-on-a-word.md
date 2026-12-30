# Day 12 — My notes on a word

**Phase:** 6 · **Depends on:** Day 11 · **Expected PRs:** 8

## Goal
On the back of a card the maintainer writes, changes and deletes their own notes on that word, and the notes are
saved with the progress, come back with the word, and are the same on both devices.

## In scope
- `app/sheets.js`, new: `textOf` and `readAs`, moved out of `app/main.js` as they are, to make room (Track 0).
- `app/notes.js`, new: what a note is, the merge of two lists of notes, and the three changes to a list.
- `app/progress.js`: the saved format is version 3, with `notes`; versions 1 and 2 are still read.
- `app/sync.js`: the merge, the copy, the exchange, `takeIn` and `holdsNoNewer` carry the notes with the words.
- `app/schedule.js`: the presses of the box, the answers and `Stop` that keep what was typed, and `loadOffer`.
- `app/views.js`: the box on the back of a card; Today's download when the progress has a note and no word.
- `app/main.js`: the text typed in the box, a note's identifier, and a change to the notes alone asks for an exchange.
- `app/offer-view.js`: two comments (H11.2), no code.
- `index.html`: the style of the box, in the colours of Day 11's table.
- `tests/sheets.test.js`, `tests/notes.test.js`, `tests/notes-merge.test.js`, `tests/notes-exchange.test.js`, `tests/notes-presses.test.js`,
  `tests/notes-view.test.js` and `tests/notes-page.test.js`, new; the tests named under
  "Tests of earlier Days that write the version".

## Out of scope
- From notes to the word list: the command, `words/used-notes.json`, the pull request — Day 13.
- Notes on the Words screen, on a word's map and on a group's map — no day owns it; the plan shows them on the card.
- An offer from a committed file that holds notes and no word — no day owns it. Such a file comes only from a device
  that answered no word, and its notes are still on that device and in the copy. `offerOf` stays as it is.
- A limit to a note's length, and notes with pictures or links — no day owns it. A save the phone refuses says
  `Not saved. The phone refused to store it.`, as an answer does.
- `supabase/progress.sql`, the six requests, the login — unchanged (C12.17).
- `README.md`'s account of the notes — the close.

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | room in `app/main.js`, and Day 11's break of `app/` retired: C12.1, C12.2 |
| A | | the saved format, version 3: C12.3–C12.7 |
| B | | the merge of notes: C12.8–C12.11 |
| C | | the copy and the exchange: C12.12–C12.17 |
| D | | the presses: C12.18–C12.22 |
| E | | the box and the page: C12.23–C12.29 |

Every merge is published to the phone, so each must be fit to use, and the order is the reason: no note can be
written (Track E) before the format holds it (A), the merge keeps it (B) and the exchange sends it (C).
C12.2 holds through the Day: Track 0 records its breaks on `app/sheets.js`, Track A on `app/notes.js`.

## The notes, exactly

**A note** is `{ id, word, text, at }`: `id` a text that is not empty, `word` the `Dutch` of the card it was
written on, `text` not empty, `at` the moment of its last change, written as a word's `at` is
(`YYYY-MM-DDTHH:MM:SS.sssZ`). **A deleted note** is the marker `{ id, word, at, deleted: true }`, with no `text`.
Nothing else is a note. The notes are the list `notes` of the progress, beside `words`, and no two of a list have
the same `id`.

**The identifier** is made in `app/main.js`, at the press: the press's moment, `-`, and at most eight characters of
`Math.random().toString(36)`. `act` takes it from the action (`action.id`) and makes none. Read as texts, the
identifiers sort in the order the notes were written, and that is the order a card shows them in.

**The format.** `writeProgress` writes version 3. `readProgress` reads versions 1, 2 and 3 and gives version 3;
a text without `notes`, of any version, is progress without notes (`notes: []`); `notes` that is there and is not
a list of notes makes the text one that cannot be read, in any version; version 4 and later is a newer version.
The backup file and the copy follow: `copyOf` gives `{ version: 3, words, notes }`.

**The merge** (`mergeNotes(mine, theirs)`), by `id`:

| Both lists hold the note, and | The result holds |
|---|---|
| one has the later `at` | that one, whole: a text, or the marker |
| the same `at`, one is a marker | the marker |
| the same `at`, two texts | the one whose `text` is the lesser by `<`; with one text, the lesser `word` |
| the same `at`, two markers | the one with the lesser `word` |

A note only one list holds is kept as it is. The result is sorted by `id`, and neither list is changed. So a
deleted note stays deleted against every older change, and a change made after the deletion, on a device that
had not heard of it, brings the note back.

**The presses**, all on the back of a card; anywhere else, and where this table does not say otherwise, the
state comes back as it was and nothing is saved. `typed` is the text of the new note's field and `editing`
(`{ id, text, was }`) the note that is open, `was` being the text it had when it was opened; a card that comes up has neither. "Trimmed" is without the white space
at its ends. A save that is refused or throws leaves the state as it was, with the message
`Not saved. The phone refused to store it.`, `typed` and `editing` kept.

| Action | What it does |
|---|---|
| `typeNote`, `text` | `typed` is the text; with `note` equal to `editing.id`, `editing.text` is. Saves nothing. |
| `addNote`, `id` | With `typed` that is not blank and an `id` no note has: the note `{ id, word, text: typed trimmed, at }` joins the list, saved once; `typed` is `""`. |
| `changeNote`, `note` | A note of this word that has a text is open: `editing` is `{ id, text, was }`, both texts the note's. Saves nothing. An open one is closed first, its typed text dropped. |
| `saveNote` | The open note gets `editing.text` trimmed and `at`, saved once; `editing` is gone. A blank text: nothing. A text that is `was`, both trimmed: `editing` is gone, nothing saved. |
| `deleteNote` | The open note becomes its marker, with `at`, saved once; `editing` is gone. |
| `cancelNote` | `editing` is gone. Saves nothing. |
| `knew`, `didNot`, `stop` | First what the fields hold is kept: `typed`, when not blank, as `addNote` would (`id` from the action); an open note whose text is neither blank nor `was`, both trimmed, as `saveNote` would. Then the press, as today. One save for all of it; a `stop` with nothing to keep saves nothing, as today. |

`saveNote` and `deleteNote` on an open note that the list no longer shows (another device deleted it meanwhile)
close it and save nothing. `at` is the moment of the press.

What was typed is compared with `was` and not with the text the note has now: a newer text from the other device
can come in while the note is open (`takeIn`, at a return to the page), and a press with nothing typed must not
write the old text over it with a newer `at`.

**The box**, on the back only, after the cells (`Example`, `Grammar`, `Notes`, each left out when empty) and
before `Linked words`:

`<section class="my-notes"><h3>My notes</h3>` + the list + `<textarea data-to="typeNote" aria-label="A new note">` + `typed` +
`</textarea><button data-to="addNote">Add note</button></section>`

- The list is `<ul class="my-list">` with one `<li>` for each note of the card's word that has a text, in the
  order of their `id`; with none, there is no `<ul>`. Markers and other words' notes are not shown.
- A note: `<li><p class="my-note">` + its text + `</p><button data-to="changeNote" data-note="` + its id + `">Change</button></li>`.
- The open note: `<li><textarea data-to="typeNote" data-note="` + its id + `" aria-label="This note">` + `editing.text` +
  `</textarea><button data-to="saveNote">Save</button><button data-to="deleteNote">Delete</button><button data-to="cancelNote">Cancel</button></li>`.
- Every text and identifier goes through `escape`. `.my-note` keeps the lines of its text (`white-space: pre-wrap`).
- `Delete` is there only on an open note, so no single press deletes.

**The page.** Typing in a field of the box changes the state and draws nothing. A press of the box draws the
card and leaves the page where it is; every other press scrolls to the top, as today. A press that changes a
word or a note saves the login as not sent and asks for an exchange.

**Notes and no words.** A note can be written on a new word's card before any answer. A marker
counts as a note here: the other device must hear of the deletion.

| Place | Today | With a note and no word |
|---|---|---|
| `rounds`, `app/sync.js:283` | no row and no words: `sent`, nothing written | the note is written: only no row, no words and no notes writes nothing |
| `todayView`, `app/views.js:250` | no sentence `Your progress is only on this phone.` and no `Download my progress` | both, as with a word |
| `loadOffer`, `app/schedule.js:234` | the offer's progress replaces the device's | with no note on the device, the offer's progress as it is; else the offer's progress, with `mergeNotes` of the device's notes and the offer's |
| `offer`, `app/main.js:390` | the offer is fetched | the same |
| `offerOf`, `app/progress.js:130` | a file with no word is no offer | the same (Out of scope) |

## Tests of earlier Days that write the version

Tried on 2026-12-29 on `6039e2e`, with version 3 and `notes: []` written into `app/progress.js` and
`app/sync.js` and nothing else: `node --test` gave 177 of 197 passing, and the 20 that failed are the tests of
C05.14, C08.19, C09.6, C09.7, C09.8, C09.9, C09.10, C09.11 (2), C09.15, C10.6, C10.7 (3), C10.8 (3), C10.10 and
C10.11, and one of H10.2's in `tests/login-gaps.test.js`. That trial changed both files at once and nothing on a
card; the spec-auditor built the tracks one after another in a scratch clone, and found C04.11, C09.16 and C11.4 too.

- **Replaced**, each by the criterion that names it: C09.6, C09.7, C09.8, C09.9, C09.10, C09.11, C09.15, C10.6,
  C10.7, C10.10, C10.11, C10.13 for Today's download, and C11.4 for the font of a `textarea`. Its test takes the
  new ID in its name.
- **A literal only**, the criterion as it reads still true: C05.14 and C08.19 (Track A) and C10.8 (Track C) write
  `version: 2` in an expected progress or copy, and the H10.2 test writes a copy of version 3 as the newer one.
  Their track changes those literals to version 3 with the notes, and the newer copy to version 4, and nothing
  else in them; the tests keep their names, so their recorded breaks live on. C04.11's test (`tests/cards.test.js:313`)
  counts three buttons on a back, and `Add note` is a fourth: Track E changes the 3 to 4 and the
  message with it, pins Day 4's recorded break `a neighbour is a button`, which reports the old message, and
  records the same break again for Day 12.
- **The newer version is 4 from Track A on.** Where a test writes `{"version":3}` for a newer version, Track A writes
  `{"version":4}`: `tests/page.test.js:95` and `:272`, `tests/login-view.test.js:57`, `tests/offer-view.test.js:126`,
  `:172`, `:173`, `:188` and `:257`, and `tests/take-in.test.js:173`. Left as they are, most would stay green and
  test an unreadable text.
- **Version 3 from `mergeProgress` in Track A,** not B: C09.16 reads back what it gave, and would be red between the
  two. Track A changes that one `version` in `app/sync.js` and the literal in the tests of C09.15 and C10.11.
  Track B's `notes` field goes into C10.11's literal, until Track C replaces that test.
- **Still in force, its test not edited:** C08.16. It speaks of an offer over progress that could hold no note, and
  with no note on the device `loadOffer` does what it says; C12.22 adds the case of a note.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").

- [ ] C12.1 **new** — `textOf` and `readAs` are exported by `app/sheets.js`, and `app/main.js` imports both from
      it and declares neither. Red today: there is no `app/sheets.js`.
      Test: `C12.1:`
      Plan: none — it makes room under the 400 lines a code file may hold, for the lines Tracks C and E add
- [ ] C12.2 **hold** — The tests of `tests/page.test.js`, `tests/main.test.js` and `tests/site.test.js`
      pass, none edited but for the versions named under "Tests of earlier Days that write the version", and
      so do C01.5's and C10.19's: no file of `app/` but `main.js` reads the clock, the page or the storage,
      and the published copy holds every file `app/` imports. And on the faked page, with `words/groups.csv`
      answering a status that is not ok and one row of `words/words.csv` with an empty `Dutch`, `#app` holds
      `groups.csv: cannot be read` and `words.csv: row <that row>: Dutch is empty`; no test holds this
      today, so Track 0 adds it before it moves the two functions, and it is green before and after. To
      break, one each: `readAs` leaves the sheet's name out of `cannot be read`, then out of a row's
      problem; `textOf` gives `""` for a status that is not ok; `app/sheets.js`, then `app/notes.js`, calls
      `new Date()`; `scripts/site.js` leaves `app/notes.js` out of the copy.
      Test: `C12.2:`
      Plan: none — it holds what Days 1 and 10 promised through a move of code

- [ ] C12.3 **new** — `readProgress(null)` gives
      `{ version: 3, words: {}, pairs: {}, settings: { newPerDay: 8, front: "English" }, notes: [] }`, a new
      object and a new list at each call. Red today: version 2 and no `notes`.
      Test: `C12.3:`
      Replaces: C09.6 — was: it gives version 2, and no `notes`
      Plan: P17 "with a version number in it"; N39 "They are a list beside the word entries, never inside one"
- [ ] C12.4 **new** — Progress of version 3 with two words, a pair, changed settings and three notes (one on each
      word, and a marker on a word that has no entry) comes back equal through `writeProgress` and
      `readProgress`, and the text holds `"version":3`; so does the text written for a progress whose `version`
      is 2. A progress without `notes` is written without them and read back with `notes: []`. Red today: the
      text holds `"version":2`.
      Test: `C12.4:`
      Replaces: C09.7 — was: the text holds `"version":2`
      Plan: P18 "The saved progress carries a version"; N48 "a note on a word that leaves the word list is kept, as the word's progress is."
- [ ] C12.5 **new** — A text saved by Day 11's page, written out in the test (version 2, two words with an `at`,
      a pair, `newPerDay` 5, `front` `Dutch`), gives through `readProgress` those words, that pair and those
      settings, with version 3 and `notes: []`; a text of version 1 gives the same with the moments C09.9
      names for its boxes, and a pair gets none. Red today: version 2 and no `notes`.
      Test: `C12.5:`
      Replaces: C09.9 — was: a text of version 1 gives version 2
      Plan: N46 "Progress, copies and downloaded files from before Day 12 are still read, as progress without notes."; N24 "with every word in its box and on its day"
- [ ] C12.6 **new** — A text of version 4 says `This progress was saved by a newer version of the page.` Each text
      C09.8's test refuses but its version 3 one is refused as it was, and so is each of these, in version 2
      and in version 3, with `The saved progress cannot be read.`: `notes` that is `null`, `{}` or `"x"`; a
      list that holds `null`; a note with no `id`, with `id` `""` or `5`; with no `word` or `word` `""`; with
      no `at` or `at` `2027-03-01`; with neither `text` nor `deleted`; with `text` `""` or `5`; with a `text`
      and `deleted: true`; with `deleted` `false` or `"yes"` and no `text`; two notes with one `id`. Red
      today: a version 3 text says it was saved by a newer version, and a version 2 text with `notes: null`
      is read.
      Test: `C12.6:`
      Replaces: C09.8 — was: version 3 is a newer version, and `notes` a field the check does not know
      Plan: P18 "progress is never dropped silently"
- [ ] C12.7 **new** — `backupOf(progress, day)` gives, for progress with no words on 2026-12-26, the text
      `{"app":"woordjes","saved":"2026-12-26","progress":{"version":3,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"},"notes":[]}}`;
      `readBackup` of the text for progress with two words, a note and a marker gives the same progress and
      day, and `offerOf` gives it as `{ saved, progress }`. A file downloaded before Day 12, written out in the
      test (version 2, two words), is read and offered with `notes: []`. A file of version 4 says
      `This backup was saved by a newer version of the page.`, one whose `notes` is `null` says
      `This is not a Woordjes backup.`, and a file with a note and no word is no offer. Red today: the text
      holds `"version":2`.
      Test: `C12.7:`
      Replaces: C09.10, C09.11 — was: the file holds version 2, and one of version 3 is refused as newer
      Plan: N43 "The notes are in the downloaded progress file, and public once it is committed"; P26 "a button on the Today screen downloads the progress as one file"; P27 "one of a later version than the page knows, is refused"; N22 "When the phone has no progress, the page offers to load the file from the site."

- [ ] C12.8 **new** — `mergeNotes(mine, theirs)` keeps a note only one of the two has, whichever it is. Of a note
      both have, in both orders: the text changed at the later moment; the marker, when the deletion is later
      than the change, and the result holds no `text` for it; the text, when the change is later than the
      deletion. Red today: no `app/notes.js`; at Track B's start, it exports no `mergeNotes`.
      Test: `C12.8:`
      Plan: N41 "when both devices hold the same note, the newest change wins"; N42 "A deleted note leaves a marker without its text, so the other device does not bring it back."
- [ ] C12.9 **new** — Of two with the same `at`, `mergeNotes` gives, in both orders: the marker and not the text;
      of the texts `aap` and `noot`, `aap`; of one text on the words `boom` and `huis`, the one on `boom`;
      of two markers on `boom` and `huis`, the one on `boom`. Red today: no `app/notes.js`; at Track B's start,
      it exports no `mergeNotes`.
      Test: `C12.9:`
      Plan: N40 "A merge keeps every note from both devices, in either order"
- [ ] C12.10 **new** — For every two of a list of lists written in the test (no notes; one note; that note changed
      later; deleted later; with another text at the same moment; another note; two notes in the other
      order), `mergeNotes(a, b)` equals `mergeNotes(b, a)`, sorted by `id`; `mergeNotes(a, a)` holds what `a`
      holds; and for every three, merging in either grouping gives the same. The lists handed in, frozen in the
      test, are unchanged. Red today: no `app/notes.js`; at Track B's start, it exports no `mergeNotes`.
      Test: `C12.10:`
      Plan: N40 "A merge keeps every note from both devices, in either order"
- [ ] C12.11 **new** — `mergeProgress(mine, theirs)` gives `notes` that are `mergeNotes` of the two, a side without
      `notes` counting as none, and version 3; the words are merged as before, and the note of a word whose
      entry loses, and of a word neither has an entry for, stays. The `settings` and `pairs` are `mine`'s, and
      neither progress handed in, both frozen, is changed. Red today: the result has version 2 and `mine`'s
      notes alone; at Track B's start, version 3 and `mine`'s notes alone.
      Test: `C12.11:`
      Replaces: C09.15 — was: its `version` is 2
      Plan: N39 "They are a list beside the word entries, never inside one"; N40 "A merge keeps every note from both devices, in either order"

- [ ] C12.12 **new** — The copy written for a progress with two words, two notes, a pair and changed settings is
      `{ version: 3, words, notes }` and no other field, and `readCopy` gives its words and notes back. A copy
      from before Day 12, `{ version: 2, words }`, gives those words and `notes: []`. A copy of version 4 is
      `newer`; one whose `notes` is `null`, and each copy C10.6's test refuses, is `unreadable`. Red today:
      the copy is `{ version: 2, words }`.
      Test: `C12.12:`
      Replaces: C10.6 — was: the copy is `{ version: 2, words }`, and `readCopy` gives the words
      Plan: N54 "They travel in the `copy` column of the table that is there: no new table, no function and no key."; N46 "Progress, copies and downloaded files from before Day 12 are still read, as progress without notes."; P18 "The saved progress carries a version"
- [ ] C12.13 **new** — With an `ask` that plays the table, `exchange` gives `{ result: "sent", words, notes, known }`,
      `known` being `{ rev, words, notes }`, and: with no row and a note but no word, one first write whose
      copy holds the note; with a row of version 2 holding the device's words, one next write, at version 3,
      with the device's note; with a row holding another note, one write with both, and both in `notes`; with
      a known row holding the same words and the device's note changed later, one write with the change; with
      a marker later than the row's text, one write with the marker; with a row that holds the device's words
      and notes, in another order, no write; with a row of version 2 holding the device's words, and no note on
      the device, no write. A marker is a note in each of these. With no row, no words and no notes it writes nothing. Each case
      of C10.7's tests gives what it gave, with the copy at version 3. Red today: a change to the notes alone
      writes nothing, and the result has no `notes`.
      Test: `C12.13:`
      Replaces: C10.7 — was: the copy written, the result and the known row hold the words alone
      Plan: N54 "They travel in the `copy` column of the table that is there: no new table, no function and no key."; N42 "A deleted note leaves a marker without its text, so the other device does not bring it back."; N28 "The first sign-in on a device merges what it holds and replaces nothing."; N27 "An answer is saved on the device first and then sent"
- [ ] C12.14 **new** — A fetched copy of version 4 gives `newer`, and one of version 3 whose `notes` is `null`
      `unreadable`, both with no write; a copy of version 3 that holds the device's words and notes gives
      `sent`; every other case of C10.10's test gives what it gave. Red today: a
      copy of version 3 gives `newer`.
      Test: `C12.14:`
      Replaces: C10.10 — was: a copy of version 3 gives `newer`
      Plan: P18 "progress is never dropped silently"; N29 "when it is slow, paused or gone"
- [ ] C12.15 **new** — `takeIn(state, copy, save)`, `copy` being `{ words, notes }`, merges both into the state's
      progress, calls `save` once with it and gives the state with it and nothing else changed: on a card, the
      cards, the place, the side, the counts, `typed` and `editing` are the same. It saves when only a note
      changes; when no word and no note changes, the same notes in another order included, it gives the state
      back and never calls `save`; when `save` answers `false` or throws, and for progress that cannot be
      read, it gives the state back. `holdsNoNewer(progress, copy)` is `false` when the progress holds a note
      the copy lacks, or a later change or a deletion of one, as it is for a word, and for `null`. Red today:
      `takeIn` takes the words alone, so a copy handed whole is merged as two words named
      `words` and `notes`.
      Test: `C12.15:`
      Replaces: C10.11 — was: `takeIn(state, words, save)` takes the words alone
      Plan: N28 "merges what it holds and replaces nothing"; P04 "a press is a call of a rule"
- [ ] C12.16 **new** — On the faked page at `https://woordjes.yusup.dev`, signed in with `sent` `false`, with a
      stored progress of version 3 that holds one word and a note, and a row that holds the same word and
      another note: after the opening the row's copy holds both notes, the storage holds both, and
      `woordjes-login` has `sent` `true`. Red today: nothing is written, and the storage holds its own note
      alone.
      Test: `C12.16:`
      Plan: N40 "A merge keeps every note from both devices, in either order"; N54 "They travel in the `copy` column of the table that is there: no new table, no function and no key."
- [ ] C12.17 **hold** — C10.3's and C10.4's tests pass, neither edited: `supabase/progress.sql` is the SQL of Day
      10's "The table", and the six requests are what they were. To break, one each: a column `notes` in
      the table; a second path in `nextWriteRequest`.
      Plan: N54 "They travel in the `copy` column of the table that is there: no new table, no function and no key."

- [ ] C12.18 **new** — `typeNote` on a back gives the state with `typed` the text, and with `note` equal to
      `editing.id` the state with `editing.text` the text; it never calls `save`, and the state handed in,
      frozen, is unchanged. On a front, on Today, and with a `note` that is not the open one, the state comes
      back as it was. Red today: `act` knows no `typeNote`, and the state has no `typed`.
      Test: `C12.18:`
      Plan: N44 "where the maintainer writes, changes and deletes notes on that word"; P04 "a press is a call of a rule"
- [ ] C12.19 **new** — `addNote` on a back with `typed` `"  waarom de?  "`, `id` `n1` and the moment
      `2027-03-01T10:00:00.000Z` calls `save` once with the progress whose `notes` end with
      `{ id: "n1", word: <the card's word>, text: "waarom de?", at: "2027-03-01T10:00:00.000Z" }`, every word
      and earlier note as it was, and gives the card as it was with that progress, `typed` `""` and no
      message. With `typed` `""` or `"  "`, with an `id` a note or a marker already has, and on a front, it
      gives the state back and never calls `save`. When `save` answers `false` or throws it gives the state
      with the message `Not saved. The phone refused to store it.`, `typed` kept and the progress as it was.
      Red today: `act` knows no `addNote`.
      Test: `C12.19:`
      Plan: N44 "where the maintainer writes, changes and deletes notes on that word"
- [ ] C12.20 **new** — `changeNote` with the `id` of a note of the card's word opens it (`editing` is its `id`,
      its text and the same text as `was`) and saves nothing; with the `id` of a marker, of another word's note or of none, the state comes
      back. `cancelNote` closes it. `saveNote` saves once the list in which that note has `editing.text`
      trimmed and the press's moment, its `id` and `word` kept, and closes it; with a blank text it does
      nothing, and with the text it was opened with it closes and saves nothing, also when the note
      in the list has a newer text by then, which stays. `deleteNote` saves once the list
      in which that note is `{ id, word, at, deleted: true }`, with no `text`, and closes it. A refused save
      keeps `editing` and gives the message. On an open note the list no longer holds with a text,
      `saveNote` and `deleteNote` close it and save nothing. Red today: `act` knows none of the four.
      Test: `C12.20:`
      Plan: N44 "where the maintainer writes, changes and deletes notes on that word"; N42 "A deleted note leaves a marker without its text, so the other device does not bring it back."
- [ ] C12.21 **new** — `knew` and `didNot` on a back with `typed` `"later"` call `save` once, with the progress
      that holds both the note (the action's `id`, the press's moment) and the answered word, and give the
      next card's front with no `typed` and no `editing`; with an open note whose text was changed, that note
      is changed in the same save; with an open note whose text was not changed, and a newer text for it in
      the progress by then, the newer text and its `at` stay. `stop` with `typed` saves once and gives the done screen with that
      progress; with nothing typed it calls no `save`. When the save is refused the card stays, with the
      message, `typed` and `editing`, and nothing is counted. Red today: the saved progress holds no note.
      Test: `C12.21:`
      Plan: N44 "where the maintainer writes, changes and deletes notes on that word"; P04 "a press is a call of a rule"
- [ ] C12.22 **new** — `loadOffer` on Today, with progress that has no word and one note, and an offer whose
      progress has words and another note, calls `save` once with the offer's progress whose `notes` are both,
      and opens Today on it; over progress with no word and no note, and over
      progress that cannot be read, it saves the offer's as it is. Red today: the
      device's note is not in what is saved.
      Test: `C12.22:`
      Plan: P18 "progress is never dropped silently"

- [ ] C12.23 **new** — `cardView` on a back shows the box as "The box" writes it: after the cells and before
      `Linked words`, also for a word with no `Notes` cell; the notes of the card's word that have a text, in
      the order of their `id`, whatever their order in the list; no marker and no other word's note; no `<ul>`
      for a word with none; the new note's field holding `typed`; the open note as its field and three
      buttons. A text `<b>&"` and an identifier `"><i>` are written escaped. The front holds no `my-notes`
      and no note's text, with `front` `English` and with `Dutch`. Red today: the back holds no `my-notes`.
      Test: `C12.23:`
      Plan: N44 "box under the word list's `Notes`"; N45 "When the word comes back, its notes are shown."
- [ ] C12.24 **new** — With progress that has a note and no word, Today has `Download my progress`, and the
      sentence `Your progress is only on this phone.` when `data.login` is `null` or not given. A marker
      alone counts as a note. With no word and no note it has neither; with a word everything is as C10.13
      had it. Red today: neither is there.
      Test: `C12.24:`
      Replaces: C10.13 — was: the sentence and the button are there only when the progress has a word
      Plan: N16 "A button on the Today screen downloads the progress as one file."; N26 "says whether everything has been sent"; N43 "The notes are in the downloaded progress file, and public once it is committed"
- [ ] C12.25 **new** — The style of `index.html` gives `textarea` the ground `#000000`, the text `#ffffff`, a border
      of `#6b6b6b`, the page's font (`font: inherit`) and the box's whole width, and `.my-note`
      `white-space: pre-wrap`. `body` declares the `font-family` C11.4 gives it, outside `@font-face` no other
      rule has one, and the only `font:` is `inherit`, on `button`, `select`, `input` and `textarea`. Red
      today: the style names no `textarea` and no `.my-note`.
      Test: `C12.25:`
      Replaces: C11.4 — was: the only `font:` is `inherit`, on `button`, `select` and `input`
      Plan: N44 "box under the word list's `Notes`"
- [ ] C12.26 **hold** — The tests of `tests/new-look.test.js`, `tests/looks.test.js`,
      `tests/mockup-look.test.js` and `tests/today-look.test.js` pass, none edited but C11.4's, which C12.25
      replaces, and `index.html` has at most 500 lines (`python tooling/gates/code-size.py`). To break, one
      each: `textarea` gets the ground `#101010`, a colour of neither table (C11.8); `index.html` gets lines
      until it has 501.
      Plan: none — it holds Day 11's look through the new rules
- [ ] C12.27 **new** — On the faked page, with a card turned: an `input` on the new note's field writes nothing to
      `#app`; `Add note`, pressed at 10:00:00 UTC, puts in the storage a note with the card's word, the typed
      text, `at` that moment and an `id` that starts with that moment and `-`, and draws the card with it; a
      second note gets another `id`; neither press calls `scrollTo`, and `Turn` did. `Change`, an `input` on
      the open field and `Save` put the changed text in the storage; `Change` and `Delete` leave the marker.
      Red today: the storage holds no `notes` with a note.
      Test: `C12.27:`
      Plan: N44 "where the maintainer writes, changes and deletes notes on that word"; N45 "When the word comes back, its notes are shown."
- [ ] C12.28 **new** — Signed in, with every request to Supabase failing: `Add note` leaves the note in the storage
      and `woordjes-login` with `sent` `false`. At the next opening, with the table answering, the row's copy
      holds the note and `sent` is `true`. With the table answering, a note changed and a note deleted are
      each written to the row at the press, the deleted one as its marker. Red today: a press that changes a
      note alone leaves `sent` as it was and asks for no exchange.
      Test: `C12.28:`
      Plan: N47 "Notes work without a connection, as the session does."; N42 "A deleted note leaves a marker without its text, so the other device does not bring it back."
- [ ] C12.29 **new** — With a note on a word whose row is out of the word list, a session starts and ends, a word
      is answered and a note is added on another card, and the saved progress still holds the first note as
      it was; with the row back and the word's card turned, the back shows it. Red today: no card shows a
      note.
      Test: `C12.29:`
      Plan: N48 "a note on a word that leaves the word list is kept, as the word's progress is."

## Verify
```bash
npm test
npm run style
python tooling/gates/plan-links.py
```
By hand, by the maintainer, after Track E is published and both devices have opened the new page once with a
connection (a device still on Day 11's page reads the new copy as one of a newer version and sends nothing, until it is opened again):
1. On the phone, signed in, in flight mode: turn a card, write a note, answer. Switch flight mode off and open
   the page. On the computer, open the page and turn that word's card: the note is there.
2. On the computer, change the note. On the phone, open the page: the changed text is there.
3. On the phone, delete the note. On the computer, open the page: it is gone from the card.
4. On Today, `Download my progress`: the file holds the notes, and for the deleted one a marker without its text.

## Notes
- **Proposed with this spec, and the maintainer's to take or change by merging it** (the plan-auditor's a to d,
  and what `plan.md` leaves open):
  - The notes are shown on the back of a card only (`plan.md`: "When the word comes back, its notes are shown").
  - "Under the word list's `Notes`" is after the cells: `app/views.js:176` draws `Notes` only when its cell has text.
  - A deleted note stays deleted against every older change; a later change on a device that had not heard of
    the deletion brings it back (`plan.md`, "Decisions"). The test "of a deleted note that stays deleted" is C12.8's and C12.13's.
  - The "fixed order of the texts" is the lesser text by `<`, then the lesser word.
  - The identifier is the press's moment and at most eight random characters, not `crypto.randomUUID()`: a browser
    without that function would throw at every press. Two notes collide only when written in the same
    millisecond with the same characters.
  - `Delete` only on an open note; an answer or `Stop` keeps a note that was typed and not added, so that
    "wonder, type, answer" loses nothing.
  - A marker keeps the note's `word`, and never its text.
- **Why version 3.** Day 11's page reads a copy of version 3 as `newer` and writes nothing over it
  (`app/sync.js:170`, `app/login-view.js:36`); had the version stayed 2, it would have written the words back
  without the notes. The first page of Track A saves version 3 on the phone at its first save.
- **C11.1's last sentence ends with Track 0:** "no file of `app/` differs from the commit that closes Day 10"
  was Day 11's, which changed no file of `app/`. Its break `a sentence of app/ says review (C11.1)` in
  `specs/breaks/day-11.json` runs `git diff --exit-code 075ef94 -- app`, which fails without the break once
  `app/` changes; Track 0 retires it (`break.py --retire specs/breaks/day-11.json --what "a sentence of app/ says review (C11.1)"`).
  The rest of C11.1 stays in force. With it gone H11.2 can be done: Track E corrects the comment in `app/views.js` and
  the two in `app/offer-view.js` (lines 2 and 25).
- **Recorded breaks to settle, each by the track that changes the line or the test it finds** (counted on
  `6039e2e`; a replaced test takes the new ID, so a break that finds it by the old one is dead and is pinned
  with `break.py --retire`, or kept alive by a find that still fits):
  - Track A: in `day-09.json` the 11 that name C09.6, C09.7, C09.8, C09.9, C09.10 and C09.11, the 2 whose find
    holds the version (C09.1, C09.2), and the 3 that name C09.15, whose find is the line of `mergeProgress` it
    changes: these 3 are pinned (`--retire`) and not recorded again, since Track B writes that line and test anew. Those of Days 4, 6 and 8 with a find in `app/progress.js` are pinned already or still fit.
  - Track C: in `day-10.json` the 6 that name C10.6, C10.7, C10.10 and C10.11, and C10.21's with the find
    `holdsNoNewer(stored, out.words)) {`.
  - Track D: C08.23's with the find `if (action.to === "stop") return stop(state);` and C09.4's with `day, save, at);`;
    by how it is written, also Day 4's `= answerWord(progress, dutch, knew, day` and C08.16's `if (!kept) return …`.
  - Track E: in `day-10.json` the 4 that name C10.13, in `day-11.json` the one that names C11.4, and, by how it is
    written, C09.5's `save, new Date().toISOString());`.
  - Every track counts the finds of the files it changed before its PR: a find that no longer fits once is dead.
- **`app/main.js`** has 398 of its 400 lines. Track 0 takes out 22 (`textOf`, `readAs` and their comments, less one
  `import`); Track C adds none (`takeIn` and `holdsNoNewer` take the exchange's result whole); Track E adds about
  16 (the spec-auditor's stand-in ended at 392): the `input` of a `textarea`, the identifier, no scroll for the
  box, `data-note`, and the notes beside the words in `pressed`. The 400 lines are the size check's to hold.
- **One `input` listener on `#app`:** `tests/fake-page.js` keeps one listener for each kind of event, so Track E puts
  the box's typing in the listener the search has, and adds no second.
- **29 criteria, over the 24 a Day may have** (`specs/README.md`, "Rules"): a departure, and the maintainer's to
  take by merging this spec. The way without it is a plan change that ends Day 12 after Track C (17 criteria) and
  gives the presses and the box (12) to a Day of their own. Kept whole because `plan.md` gives the box to Day 12,
  and a Day that ends after Track C shows the maintainer nothing.
- **Text typed in an open note is dropped by `Change` on another note,** and by a draw of Today; no draw happens
  on a card but at a press (`app/main.js:273`, `:349`).
- **The plan-auditor on Phase 6, 2026-12-29:** 8 findings, no plan change. Settled here: Day 11's break (1); what
  carries only words, with `pressed`, `rounds`, `takeIn` and `actionOf` added to PR #170's list (2); notes and
  no words (3); the room in `main.js` (4); the `Replaces:` lines (5); two devices on the new page (6, Verify).
  For Day 13 (8): `scripts/site.js:50` publishes every `.js` of `app/`, so a command put there is cached on the phone.
- **Assumed** — texts compare by UTF-16 code units with `<`, the same on both devices:
  `node -e "console.log('aap' < 'noot', '2027-03-01T10:00:00.000Z-a' < '2027-03-01T10:00:00.001Z-a')"` → `true true` (the spec-auditor, node v24.15.0, Windows).
- **Assumed** — `Math.random().toString(36).slice(2, 10)` gives at most eight characters of `0-9a-z`:
  `node -e "console.log(Math.random().toString(36).slice(2, 10))"` → `az0rebvf`; of 5,000,000 draws 33 were shorter
  (6 or 7) and none held another character (the spec-auditor). The identifier is never empty: the moment and `-` are always there.
- **Assumed** — an `input` typed into a `textarea` reaches the listener on `#app`, on the phone's browser:
  not run: the maintainer, by hand in Verify, step 1.
- **Hand-off** H12.1 → the maintainer: Verify's four steps by hand, on the phone and the computer.
- **Hand-off** H12.2 → Day 13: the committed `progress/progress.json` is version 1 with no words (H08.1); the
  command reads a file the maintainer commits after Day 12, of version 3.
- **Defect** D12.1 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  C12.25 and C12.26 contradicted each other: C11.4's test allows `font:` on three elements, and `textarea` is a fourth.
- **Defect** D12.2 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  C04.11's test counts three buttons on a back, and no line of the spec said that `Add note` breaks it.
- **Defect** D12.3 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  two breaks of C12.2 were caught by no test: that the page names a sheet it cannot read is untested today.
- **Defect** D12.4 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  C12.1's 380 lines would have been red again at Track E, whose lines it was making room for.
- **Defect** D12.5 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  C09.16 would have been red from Track A to Track B: the trial changed both files at once.
- **Defect** D12.6 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  the Red today of C12.8, C12.9 and C12.10 was stale at Track B's start, where Track A has made `app/notes.js`.
- **Defect** D12.7 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  C12.14 did not name the version of its unreadable copy, and could pass before Track C.
- **Defect** D12.8 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  an answer on a card with an untouched open note would have written its old text over a newer one from the other device.
- **Defect** D12.9 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  the Day has 29 criteria, over the limit of 24, and the spec did not say so.
- **Defect** D12.10 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  `loadOffer` would have changed what C08.16 saves with no note on the device, and the spec did not name C08.16.
- **Defect** D12.11 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  the counts of Track A's recorded breaks took in breaks that are pinned already.
- **Defect** D12.12 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  live breaks whose find Tracks C, D and E rewrite were not listed (C10.21, C08.23, C09.4).
- **Defect** D12.13 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  C12.15's Red today was false: a copy handed whole is merged as two words, not as none.
- **Defect** D12.14 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  the spec did not say whether a marker alone counts as a note.
- **Defect** D12.15 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  H11.2 names two comments in `app/offer-view.js` that Track E left out.
- **Defect** D12.16 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  the identifier has at most eight random characters, not always eight.
- **Defect** D12.17 — found: auditor · at: audit · cause: spec · made: Day 12 · catchable: auditor ·
  small gaps: C12.4's three notes could not be written, two markers of one moment had no row, one `input` listener, a row of version 2 without notes.
- **Defect** D12.18 — found: auditor · at: recheck · cause: spec · made: Day 12 · catchable: auditor ·
  the fix for C04.11 changed the message a live break reports, which the replay compares.
- **Defect** D12.19 — found: auditor · at: recheck · cause: spec · made: Day 12 · catchable: auditor ·
  C12.2 said none of `tests/page.test.js` is edited, where Track A changes the versions of C05.14's test.
- **Defect** D12.20 — found: auditor · at: recheck · cause: spec · made: Day 12 · catchable: auditor ·
  nine places in the tests write version 3 for a newer version, and only H10.2's was named; most would have stayed green for the wrong reason.
- **Defect** D12.21 — found: auditor · at: recheck · cause: spec · made: Day 12 · catchable: auditor ·
  C12.26's break of 501 lines is caught by `code-size.py` and by none of the four tests it named.
- **Defect** D12.22 — found: auditor · at: recheck · cause: spec · made: Day 12 · catchable: auditor ·
  the fixed C12.24 had a broken sentence.
- **Defect** D12.23 — found: auditor · at: recheck · cause: spec · made: Day 12 · catchable: auditor ·
  the Notes did not say that C09.15's three breaks are pinned, so Track A would have recorded breaks that die in Track B.
- **The answer to the question in #186** (an agent's, for this test run): Keep the message at tests/cards.test.js:313 and the count 4: this spec's C04.11 line and D12.18 hold, and no spec-change PR is needed. Add one comment above the assertion: the count includes Add note; the old wording stays because Day 4's recorded break reports it. Leave specs/breaks/day-04.json and the Day 4 spec alone. In #185's description, record the reviewer's finding as not taken, with this reason, correct the line counts, push, and let the reviewer read it again.
- **Departure, Track E:** the answer above did not hold. The driver's reviewer refused the kept message twice, since
  a test that counts four buttons said "other than three". C04.11's line under "Replaced" now says what Track E does.
  Day 4's evidence is unchanged: its break is pinned at the commit where its report is true.
- **The answer to the question in #197** (an agent's, for this test run): Leave the check unchanged. First open a spec-change PR from fresh main, day-12/spec-remove-track-headings, deleting only the six ### Track lines under Acceptance criteria; the Tracks table already maps the criteria. Change no criterion. After it merges, bring main into day-12/close-the-day, keep the headings out, rerun pre-push and open the closing PR. If the check still names a criterion, restore its merged wording. Record this departure and a Defect line in the Notes.
- **Defect** D12.71 — found: close · at: close · cause: spec · made: Day 12 · catchable: auditor ·
  six `### Track` headings among the criteria, which `criteria-wording.py` reads as the end of the criterion above, so the close seemed to change C12.2, C12.7, C12.11, C12.17 and C12.22. The headings are out; the Tracks table names each track's criteria.

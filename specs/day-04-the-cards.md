# Day 04 — The cards, and progress that is saved

**Phase:** 1 · **Depends on:** Day 3 · **Expected PRs:** 6

## Goal
The maintainer practises the day's cards on the phone, and closing the page at any moment loses no
answer.

## In scope
- `app/progress.js`: the saved text, its version, a new start, refusing what it cannot read (Track
  A), and the page's first state, `firstState` (Track D).
- `app/schedule.js`: `act`, what each press does (Track B, all eleven actions).
- `app/views.js`: a card's front and back, the end of a session, the Practise screen, the page with
  its two tabs.
- `app/main.js`: reads and writes the storage, reads the day, hands every press to `act`.

## Out of scope
- Today's counts, the topic, the settings screen, the pairs — Day 5. The settings are already in the
  saved text, so that Day 5 changes no format.
- A backup file, and mending saved text that cannot be read — Day 6.

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | `app/progress.js`: C04.1–C04.3 |
| B | | `act`: C04.4–C04.8, C04.16 |
| C | | the card and the end: C04.9–C04.12, C04.17 |
| D | | the Practise screen, the tabs, the first state and `main.js`: C04.13, C04.14, C04.18 |

C04.16 is Track B's. C04.15 is broken first in Track A, where `app/progress.js` appears, and its
C01.15 half in Track D, where `main.js` imports it. Track C was split in two by the spec change, for
the 400-line limit: Day 3's Track B, with `main.js` in it, changed 534 lines.

## The saved text and the presses, exactly

One value in `localStorage` under the key `woordjes`:

```json
{"version":1,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}
```

`words` and `pairs` are as Day 2 has them, a pair under the key `pairKey` gives it.
`readProgress(text)` gives `{ progress }` or `{ problem }`; `null` (nothing saved yet) gives the
value above. `writeProgress(progress)` gives the text.

**The shapes the tracks share.** `data` is Day 3's `{ words, groups, links }`. Every state carries
`progress`, or `progress: null` and `problem`, the sentence of C04.3. The screens are Day 3's three
and:

- `{ screen: "practise" }`, the Practise tab;
- `{ screen: "card", cards, at, side, message, counts }`: `cards` the session's `Dutch` words, `at`
  the index of the card shown, `side` `"front"` or `"back"`, `message` the sentence of C04.6 or
  `""`, `counts` the end screen's numbers so far, all 0 when `start` gives the first card;
- `{ screen: "done", of, counts }`: `of` the number of cards the session started with, `counts`
  `{ knew, didNot, tomorrow, later, started }`, each a number.

An action is `{ to }`, with Day 3's `name` or `dutch` where it has them: Day 3's five, and `practise`, `start`, `turn`, `knew`,
`didNot`, `stop`. A button carries it in `data-to`, and `main.js` hands every press to `act`.
When reading `localStorage` throws, `main.js` opens on the state `firstState` gives for text that
is not JSON.

`act(state, action, data, day, save)` gives the next state. Day 3's actions go to
`go(state, action, data)`, and `act` keeps `progress` and `problem` on what `go` gives. `start`
takes its cards from `session(data, progress, day, { newPerDay: settings.newPerDay })`. `save` is
handed the new progress and answers `true` when it is stored; `main.js` passes the real one, a test
a fake. `day` is the day of the press, not of the session's start.

`firstState(text)` gives the state the page opens on from the saved text, by `readProgress`.
The views: `cardView(state, data)`, `doneView(state)`, `practiseView(state, data, day)`, and
`pageView(state, data, day)`, the whole page: the tabs, then the screen's view. Day 3's views do not
change; `main.js` draws `pageView`.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C04.1 **new** — `readProgress(null)` gives version 1, no words, no pairs, `newPerDay` 8 and
      `front` `English`. Red today: `app/progress.js` does not exist.
      Test: `C04.1:`
      Plan: P17 "with a version number in it"
- [ ] C04.2 **new** — Progress with two words, a pair and changed settings comes back equal through
      `writeProgress` and `readProgress`, and the text holds `"version":1`. Red today: no
      `app/progress.js`.
      Test: `C04.2:`
      Plan: P18 "The saved progress carries a version"
- [ ] C04.3 **new** — Text that is not JSON, JSON that is not an object, one with no `version`, one of
      version 2, and each version 1 text that breaks one of these gives a `problem` and no
      progress: `words` and `pairs` are objects; `settings` is an object whose `newPerDay` is a
      whole number; every word's and pair's `box` is a whole number from 1 to 5 and its `due` a
      date `YYYY-MM-DD`. The test has one text for each of: box 9, box 0, `due` `tomorrow`,
      `words` `[]`, `words` `null`, no `settings`, `settings` `5`, `settings` `null`, no
      `newPerDay`. Version 2
      says `This progress was saved by a newer version of the page.`; the others say `The saved
      progress cannot be read.` Any other field is kept as it is. Red today: no `app/progress.js`.
      Test: `C04.3:`
      Plan: P18 "progress is never dropped silently"
- [ ] C04.4 **new** — `start` gives a session whose cards are `session(…)` for that day, on its first
      card, front up; `turn` shows the back and changes nothing else; `knew` and `didNot` on a front
      change nothing. With nothing due and no new word, `start` gives the end screen with `of` 0
      and zeros. Red
      today: no `act`.
      Test: `C04.4:`
      Plan: P19 "the day's cards one at a time, turn, two buttons, the end of the session"
- [ ] C04.5 **new** — `knew` and `didNot` on a back call `save` once, with the progress `answerWord`
      gives for the day of the press, before the state holds the next card. A session started on
      2026-12-31 and answered on 2027-01-01 counts from 2027-01-01. Red today: no `act`.
      Test: `C04.5:`
      Plan: P20 "A press is saved before the next card is shown"
- [ ] C04.6 **new** — When `save` answers `false` or throws, the state stays on the same card, back up,
      with its progress unchanged and the message `Not saved. The phone refused to store it.`; the
      next press that is saved clears the message. Red today: no `act`.
      Test: `C04.6:`
      Plan: P20 "A press is saved before the next card is shown"
- [ ] C04.7 **new** — After the last card the state is the end of the session with: knew it, did not,
      back tomorrow (due the day after the press), back later, new words started. `stop` before that
      gives the same screen for the cards answered so far. Red today: no `act`.
      Test: `C04.7:`
      Plan: P19 "the end of the session"
- [ ] C04.8 **new** — Four cards, two answered (one "did not"), the saved text read back and `start`
      again on the same day: the session holds the other two and neither of the first two. Red
      today: no `act`.
      Test: `C04.8:`
      Plan: P21 "no card of that session again"
- [ ] C04.9 **new** — The front holds the meaning, `Card 4 of 12`, a button `Turn` with
      `data-to="turn"` and a button `Stop` with `data-to="stop"`; it does not hold the word, its
      `Example`, its `Grammar`, its `Notes` or a linked word. The test reads each button's
      `data-to` back and hands it to `act`, which gives the back, and the end screen. Red today:
      no `cardView`.
      Test: `C04.9:`
      Plan: P22 "The card shows the meaning first"
- [ ] C04.10 **new** — The back holds the word, its meaning, `Example`, `Grammar` and `Notes`, each of
      the last three left out with its heading when its cell is empty; a button `Did not`
      (`data-to="didNot"`) with `back tomorrow`; a button `Knew it` (`data-to="knew"`) with the
      interval of the box it leads to: `back tomorrow` for a new word, `back in 7 days` from box 2,
      `back in 30 days` from boxes 4 and 5; and the `Stop` button of C04.9. Red today: no
      `cardView`.
      Test: `C04.10:`
      Plan: P22 "the back shows the word (`Dutch`) with its `Example`, `Grammar` and `Notes`"
- [ ] C04.11 **new** — A word with links has the heading `Linked words` on its back, and under it
      each neighbour with its kind, `Dutch` and `English`, as text and not a button; a word with
      none has neither the heading nor `No linked words.` Red today: no `cardView`.
      Test: `C04.11:`
      Plan: N11 "The back of a card lists the word's links"
- [ ] C04.12 **new** — The end screen holds the five lines `Knew it: `, `Did not: `, `Back
      tomorrow: `, `Back later: ` and `New words started: `, each followed by its count of
      C04.7 as `0 words`, `1 word` or `2 words`. A session that started with no card (`of` 0)
      says `Nothing to practise today.` instead; one stopped before any answer shows the five
      lines at `0 words`. Red today: no `doneView`.
      Test: `C04.12:`
      Plan: P19 "the end of the session"
- [ ] C04.13 **new** — With text C04.3 refuses, `pageView` on the state `firstState` gives shows the
      `problem`'s sentence and no button with `data-to="start"`, and its `Maps` tab carries
      `{ to: "maps" }`, which `act` turns into `{ screen: "maps" }` with the `problem` kept. Red
      today: no `pageView`.
      Test: `C04.13:`
      Plan: P18 "progress is never dropped silently"
- [ ] C04.14 **new** — `pageView` gives every screen but a card the tabs `Practise` and `Maps`, the
      open one marked `aria-current="page"` (`Maps` on Day 3's three screens, `Practise` on the
      Practise screen and the end), and a card none; the `Practise` tab carries
      `{ to: "practise" }`, which `act` turns into `{ screen: "practise" }`. `firstState(text)` is
      the Practise screen for every text, `null`, refused or saved; with a `problem` it shows what
      C04.13 says; without one it shows how many cards wait (`3 cards wait.`, `1 card waits.`,
      `0 cards wait.`) and a button `Start` with `data-to="start"`, there at 0 too. Red today: no
      `pageView`.
      Test: `C04.14:`
      Plan: P04 "a screen is a function from the state to text, and a press is a call of a rule"
- [ ] C04.15 **hold** — C01.5's and C01.15's tests pass with the new code. To break: read
      `localStorage` in `app/progress.js` (C01.5, from Track A); import `/app/progress.js` in
      `app/main.js` by an absolute path (C01.15, from Track D).
      Plan: P03 "A test holds it"
- [ ] C04.16 **new** — On a state with a `problem`, each of `start`, `turn`, `knew`, `didNot` and
      `stop` gives the state back unchanged and calls `save` never; `practise` and Day 3's `maps`
      give their screen with `progress: null` and the `problem` kept. Red today: no `act`.
      Test: `C04.16:`
      Plan: P18 "progress is never dropped silently"
- [ ] C04.17 **new** — `cardView` escapes each cell from a file, front and back (a word, its meaning,
      `Example`, `Grammar`, `Notes` and a neighbour written `<b>"x"&y` in the test), and each Dutch
      text stands in an element with `lang="nl"`. Red today: no `cardView`.
      Test: `C04.17:`
      Plan: P04 "a screen is a function from the state to text"
- [ ] C04.18 **new** — `firstState(text)` with text C04.3 refuses gives a state with
      `progress: null` and that `problem`; with text `writeProgress` gave, a state with that
      progress and no `problem`. The screen it opens on is C04.14's, for every text. Red today: no `firstState`.
      Test: `C04.18:`
      Plan: P18 "progress is never dropped silently"

## By hand
The maintainer, on the phone, after Track D merges; the closing PR's Notes say what was seen.
- Answer three cards, close the page, open it: `Start` offers the rest and none of the three.
- Leave the page open overnight and come back to it: the count is the new day's.
- In a desktop browser, write `not json` under the key `woordjes`, open the page and press every
  button it offers: the stored text is still `not json`, and the Practise tab says
  `The saved progress cannot be read.`

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 14) 16 17 18; do grep -rq "C04\.$i:" tests || { echo "no test is titled C04.$i:"; exit 1; }; done
```

## Notes
- **A page left open overnight.** Phones keep a page alive for days. `main.js` reads the day at
  every press, and draws the screen again when the page comes back into view and no card is open.
  The rule half is C04.5; the drawing half is by hand, since `main.js` has no test.
- **The numbers of the end screen are of this sitting.** They are not saved: stopping, closing and
  starting again counts from zero. What the plan asks to survive, the progress, does.
- `front` is saved from today and has no effect until Day 5.
- **The key is shared ground.** All pages under `yusuprozimemet.github.io` share one storage, so
  another project's page there could write `woordjes`; none is known to. This repository's own
  dashboard writes the key `theme` there (`dashboard/page/js/theme.js`), which is another key.
- **The words "localStorage" in a comment.** C01.5 matches the text anywhere in a file of `app/`
  but `main.js`, comments included: a brief says so.
- **The spec change before the tracks.** The spec-auditor found the shapes the tracks share
  missing (no `data` for `session`, no state, action or view names), Day 3's two button-counting
  tests (C03.7, C03.11) in the way of tabs drawn inside its views, C04.13's `act` half red only
  until Track B, C04.15's break unrunnable on `main` and blind to C01.15, the end screen's two
  zero cases at odds, and no criterion for escaping on a card. The fix added the shapes,
  `pageView` and `firstState`, C04.16–C04.18 and Track D, and kept every earlier number, since
  Days 5 and 6 cite them. Its recheck found the card's running counts, the buttons' `data-to`, a
  `Stop` button, the open tab on the end screen and the 0 case missing; they were added. A second
  recheck added the `null` texts to C04.3 and Day 3's `name` and `dutch` to the action.
- **Day 5's `Today` replaces C04.14 alone.** C05.12 opens the page on `Today` with
  `Replaces: C04.14`. So C04.14 is the one criterion that names the Practise screen as the first
  one, for every text; C04.13, C04.16 and C04.18 name `firstState`'s state and the `practise`
  action, not the first screen, and stay in force after Day 5. This PR widened C05.12's `was:` to
  the whole of C04.14, the `practise` action left out, since C04.16 keeps it.
- **Day 5's `Start repeating` and a problem.** C04.13 stays in force on Day 5's Today screen: with
  a `problem` it shows the sentence and no button with `data-to="start"`. This PR added to C05.10
  that `Start repeating` is left out when the saved progress cannot be read, citing C04.13.
- C04.13's and C04.14's `act` halves are true from Track B (C04.16 and the shapes); each criterion
  is red until Track D through `pageView` and `firstState`.
- A linked word on a card's back is text, not a button: leaving a card for a map would drop the
  sitting's numbers. The mockup draws it as a link.
- **Assumed** — `localStorage.setItem` throws when the phone refuses to store: not run: Track D, in a
  desktop browser with the storage blocked, before its PR.
- **Assumed** — reading `localStorage` (the property or `getItem`) throws when the browser blocks
  the storage: not run: Track D, in a desktop browser with the storage blocked, before its PR.
- **Assumed** — `document`'s `visibilitychange` event fires when the page comes back into view, so
  `main.js` can draw it again: not run: Track D, in a desktop browser (switch tabs and back), before
  its PR.
- **Assumed** — pages under `yusuprozimemet.github.io` share one `localStorage`: not run: Track D,
  in a desktop browser on the published site, before its PR.
- **Defect** D04.1 — found: auditor · at: audit · cause: spec · made: Day 04 · catchable: auditor · `act` was given no `data` for `session`, and no state, action or view had a shape, though Track B writes the state and Track C reads it.
- **Defect** D04.2 — found: auditor · at: audit · cause: spec · made: Day 04 · catchable: auditor · Tabs drawn inside Day 3's views would fail C03.7's and C03.11's button counts, and the spec named neither.
- **Defect** D04.3 — found: auditor · at: audit · cause: spec · made: Day 04 · catchable: auditor · C04.13's `act` half, in Track C, was red only until Track B; C04.15's break named a file `main` does not have and could not reach C01.15.
- **Defect** D04.4 — found: auditor · at: audit · cause: spec · made: Day 04 · catchable: auditor · C04.12's `Nothing to practise today.` and C04.7's zeros after an early `stop` gave one state two screens; a card's cells had no escaping criterion; C04.3 refused five texts and named no rule.
- **Defect** D04.5 — found: auditor · at: recheck · cause: spec · made: Day 04 · catchable: auditor · The spec change's first fix gave the card no running counts and its buttons no `data-to` or `Stop`, left the end screen's open tab and the 0 count unsaid, and timed By hand to Track C, which has no `main.js`.
- **Defect** D04.6 — found: auditor · at: recheck · cause: spec · made: Day 04 · catchable: auditor · The second fix's C04.3 had no `null` text, which a `typeof` check lets through to a throw.
- **Defect** D04.7 — found: driver reviewer · at: spec-change PR · cause: spec · made: Day 04 · catchable: auditor · The spec change made C04.13 and C04.18 name the Practise screen as the first one and left Day 5's `Replaces: C04.14` as their only replacement, so C05.12's `Today` would have contradicted two criteria in force; the fix was deferred to Day 5 instead of made here.

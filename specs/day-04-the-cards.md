# Day 04 — The cards, and progress that is saved

**Phase:** 1 · **Depends on:** Day 3 · **Expected PRs:** 5

## Goal
The maintainer practises the day's cards on the phone, and closing the page at any moment loses no
answer.

## In scope
- `app/progress.js`: the saved text, its version, a new start, and refusing what it cannot read.
- `app/schedule.js`: `act`, what each press of a session does.
- `app/views.js`: a card's front and back, the end of a session, two tabs.
- `app/main.js`: reads and writes the storage, reads the day, hands both to the rules.

## Out of scope
- Today's counts, the topic, the settings screen, the pairs — Day 5. The settings are already in the
  saved text, so that Day 5 changes no format.
- A backup file, and mending saved text that cannot be read — Day 6.

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | `app/progress.js`: C04.1–C04.3 |
| B | | `act`: C04.4–C04.8 |
| C | | the views and `main.js`: C04.9–C04.15 |

## The saved text and the presses, exactly

One value in `localStorage` under the key `woordjes`:

```json
{"version":1,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}
```

`words` and `pairs` are as Day 2 has them. `readProgress(text)` gives `{ progress }` or `{ problem }`;
`null` (nothing saved yet) gives the value above. `writeProgress(progress)` gives the text.

`act(state, action, day, save)` gives the next state. `save` is handed the new progress and answers
`true` when it is stored; `main.js` passes the real one, a test a fake. `day` is the day of the
press, not of the session's start. The actions: `start`, `turn`, `knew`, `didNot`, `stop`.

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
      version 2, and one with a word in box 9 each give a `problem` and no progress. Version 2 says
      `This progress was saved by a newer version of the page.`; the others say `The saved progress
      cannot be read.` Red today: no `app/progress.js`.
      Test: `C04.3:`
      Plan: P18 "progress is never dropped silently"
- [ ] C04.4 **new** — `start` gives a session whose cards are `session(…)` for that day, on its first
      card, front up; `turn` shows the back and changes nothing else; `knew` and `didNot` on a front
      change nothing. With nothing due and no new word, `start` gives the end screen with zeros. Red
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
- [ ] C04.9 **new** — The front holds the meaning, `Card 4 of 12` and a button to turn; it does not
      hold the word, its `Example`, its `Grammar`, its `Notes` or a linked word. Red today: no
      `cardView`.
      Test: `C04.9:`
      Plan: P22 "The card shows the meaning first"
- [ ] C04.10 **new** — The back holds the word, its meaning, `Example`, `Grammar` and `Notes`, each of
      the last three left out with its heading when its cell is empty; `Did not` with `back
      tomorrow`; and `Knew it` with the interval of the box it leads to: `back tomorrow` for a new
      word, `back in 7 days` from box 2, `back in 30 days` from boxes 4 and 5. Red today: no `cardView`.
      Test: `C04.10:`
      Plan: P22 "the back shows the word (`Dutch`) with its `Example`, `Grammar` and `Notes`"
- [ ] C04.11 **new** — The back lists the word's neighbours, each with its kind, `Dutch` and `English`;
      a word with none has no `Linked words` heading. Red today: no `cardView`.
      Test: `C04.11:`
      Plan: N11 "The back of a card lists the word's links"
- [ ] C04.12 **new** — The end screen holds the five numbers of C04.7, each with its words (`1 word`
      for one); with no card answered it says `Nothing to practise today.` Red today: no `doneView`.
      Test: `C04.12:`
      Plan: P19 "the end of the session"
- [ ] C04.13 **new** — With a `problem` from C04.3, the Practise tab shows its sentence and no button
      that saves, `act` calls `save` for no action, and the Maps tab still works. Red today: no
      `act`.
      Test: `C04.13:`
      Plan: P18 "progress is never dropped silently"
- [ ] C04.14 **new** — Every screen but a card has the tabs `Practise` and `Maps`, the open one marked
      `aria-current="page"`; the page opens on `Practise`, which shows how many cards wait and a
      button `Start`. Red today: no tabs.
      Test: `C04.14:`
      Plan: P04 "a press is a call of a rule"
- [ ] C04.15 **hold** — C01.5's and C01.15's tests pass with the new code. To break: read
      `localStorage` in `app/progress.js`.
      Plan: P03 "A test holds it"

## By hand
The maintainer, on the phone, after Track C merges; the closing PR's Notes say what was seen.
- Answer three cards, close the page, open it: `Start` offers the rest and none of the three.
- Leave the page open overnight and come back to it: the count is the new day's.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 14); do grep -rq "C04\.$i:" tests || { echo "no test is titled C04.$i:"; exit 1; }; done
```

## Notes
- **A page left open overnight.** Phones keep a page alive for days. `main.js` reads the day at
  every press, and draws the screen again when the page comes back into view and no card is open.
  The rule half is C04.5; the drawing half is by hand, since `main.js` has no test.
- **The numbers of the end screen are of this sitting.** They are not saved: stopping, closing and
  starting again counts from zero. What the plan asks to survive, the progress, does.
- `front` is saved from today and has no effect until Day 5.
- **The key is shared ground.** All pages under `yusuprozimemet.github.io` share one storage, so
  another project's page there could write `woordjes`; none is known to.
- A linked word on a card's back is text, not a button: leaving a card for a map would drop the
  sitting's numbers. The mockup draws it as a link.
- **Assumed** — `localStorage.setItem` throws when the phone refuses to store: not run: Track C, in a
  desktop browser with the storage blocked, before its PR.

# The page looks like the maintainer's mockups

## What changes
Before, the page had plain controls on white, its tabs at the top, and a card's word as large as any
heading. After, it has the look of the mockups: the words to repeat, a card's word and a pair's
sentence stand on a blue sign with a white line; the main action of a screen is orange, the others
are outlined or blue; the next group, the ready pairs and a picked backup each have a white panel;
the tabs are a bar at the foot. No text, count, rule or category colour changes.

## Why
The maintainer asked on 2026-12-27 for the app to follow the canvas "Woordjes phone mockups"
(Version 2, and Version 1 for the Words and Backup screens, as its notes say).

## Acceptance criteria
- [x] S-mockup-look.1 **new** — The words to repeat with their button, and a card's word on the front
      in both languages and on the back, are in a sign; the sign and a pair's sentence are blue with
      white text and a white line. Test: `S-mockup-look.1:`
      Red today: `Today has no sign`.
      broken: the words to repeat lose their sign (S-mockup-look.1) → AssertionError [ERR_ASSERTION]: Today has no sign
- [x] S-mockup-look.2 **new** — "Start repeating", "Turn", "Next word", "Next" and "Replace my
      progress" are orange; the other buttons are not. Test: `S-mockup-look.2:`
      Red today: `.start is not orange`.
      broken: Compare them is orange (S-mockup-look.2) → AssertionError [ERR_ASSERTION]: more is orange
- [x] S-mockup-look.3 **new** — The tabs are a bar fixed at the foot, and the page leaves more room
      under its last line than the bar is high. Test: `S-mockup-look.3:`
      Red today: `.tabs is not fixed`.
      broken: the tabs go back to the top (S-mockup-look.3) → AssertionError [ERR_ASSERTION]: .tabs is not fixed
- [x] S-mockup-look.6 **new** — The next group, the ready pairs and a picked backup are each on a
      white panel. Test: `S-mockup-look.6:`
      Red today: `the next group has no panel`.
      broken: a picked backup loses its panel (S-mockup-look.6) → AssertionError [ERR_ASSERTION]: the backup has no panel
- [x] S-mockup-look.4 **hold** — `index.html` asks no other site for a font or a style, so the page
      looks the same without a connection. Test: `S-mockup-look.4:`
      broken: the page asks Google for a font (S-mockup-look.4) → AssertionError [ERR_ASSERTION]: the page asks another site
- [x] S-mockup-look.5 **hold** — Each category keeps its fill and border, and each kind of link its
      line. Test: `C03.12:`
      broken: a noun loses its fill (S-mockup-look.5) → AssertionError [ERR_ASSERTION]: .noun has not its fill

## Verify
```bash
node --test tests/mockup-look.test.js tests/looks.test.js tests/today-look.test.js
```

## Notes
- The tests read the style as text: they say what it declares, not how a phone draws it. The look was
  read from screenshots of fourteen screens at 390 and at 320 pixels, in Edge, and is the
  maintainer's to judge.
- **Differs from the mockup:** the font is the phone's own, not Overpass: Day 1 decided on no web
  font, since the page must work without a connection.
- **Differs from the mockup:** the word in the middle of its map keeps its category's colour instead
  of the blue sign: `plan.md` says that colours follow `Category`.
- **Differs from the mockup:** the open tab also has a light fill, which S-today-look.1 asks for, and
  there are five tabs.
- **Differs from the mockup:** what needs new text or a new action is not here: the page titles, the
  date, the card's progress bar, "Practise these words" and the large figures.
- "Start repeating" is now as wide as its sign, not as the page (S-today-look.2 says the page; its
  test, `width: 100%`, still holds). The groups on the Maps screen are rows with a line between
  them, as in the mockup, so they have no gap (S-today-look.4 says buttons keep one).
- "Stop" is drawn at the top right, and stays the last button of a card for a keyboard.
- **Defect** — found: track-reviewer · cause: implementation · made: none · catchable: self · at 320
  pixels a long choice of the drill and a long word of the Words screen ran out of their boxes; fixed
  in this PR.
- **Defect** — found: track-reviewer · cause: implementation · made: none · catchable: self · no test
  held the white panels or the sign's line, and the check that other buttons are not orange listed six
  of them; fixed in this PR.
- **Defect** — found: self · cause: implementation · made: none · catchable: self · at 320 pixels the
  words of a group's map broke in the middle; fixed in this PR for all but the longest words.

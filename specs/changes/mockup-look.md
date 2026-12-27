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
- [ ] S-mockup-look.1 **new** — The words to repeat with their button, and a card's word on the front
      in both languages and on the back, are in a sign; the sign and a pair's sentence are blue with
      white text. Test: `S-mockup-look.1:`
      Red today: `Today has no sign`.
- [ ] S-mockup-look.2 **new** — "Start repeating", "Turn", "Next word", "Next" and "Replace my
      progress" are orange; the other buttons are not. Test: `S-mockup-look.2:`
      Red today: `.start is not orange`.
- [ ] S-mockup-look.3 **new** — The tabs are a bar fixed at the foot, and the page leaves more room
      under its last line than the bar is high. Test: `S-mockup-look.3:`
      Red today: `.tabs is not fixed`.
- [ ] S-mockup-look.4 **hold** — `index.html` asks no other site for a font or a style, so the page
      looks the same without a connection. Test: `S-mockup-look.4:`
- [ ] S-mockup-look.5 **hold** — Each category keeps its fill and border, and each kind of link its
      line. Test: `C03.12:`

## Verify
```bash
node --test tests/mockup-look.test.js tests/looks.test.js tests/today-look.test.js
```

## Notes
- The tests read the style as text: they say what it declares, not how a phone draws it. The look was
  read from screenshots of fourteen screens at 390 pixels and eight at 320, in Edge, and is the
  maintainer's to judge.
- **Differs from the mockup:** the font is the phone's own, not Overpass: Day 1 decided on no web
  font, since the page must work without a connection.
- **Differs from the mockup:** the word in the middle of its map keeps its category's colour instead
  of the blue sign: `plan.md` says that colours follow `Category`.
- **Differs from the mockup:** the open tab also has a light fill, which S-today-look.1 asks for, and
  there are five tabs.
- **Differs from the mockup:** what needs new text or a new action is not here: the page titles, the
  date, the card's progress bar, "Practise these words" and the large figures.
- "Stop" is drawn at the top right, and stays the last button of a card for a keyboard.

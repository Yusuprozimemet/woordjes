# The Today screen shows what is chosen and what to press

## What changes
Before, the tabs, the lists, the fields and most buttons had the browser's own look: nothing on
the screen showed which tab was open or which card front was chosen, and every button weighed the
same. After, the open tab and the chosen card front are filled, "Start repeating" is the one filled
action of the Today screen, the five boxes are one row, and every button and field is high enough
to tap. Only the style in `index.html` changes: no text, count, rule or category colour.

## Why
The maintainer sent a screenshot of the Today screen on 2026-12-27 and agreed to these changes. The
views already mark the choice with `aria-current` and `aria-pressed`; no style showed it.

## Acceptance criteria
- [x] S-today-look.1 **new** — The open tab and the chosen card front have a fill that other
      buttons do not have. Test: `S-today-look.1:`
      Red today: `.tab[aria-current="page"] has no fill`.
      broken: the chosen card front loses its fill (S-today-look.1) → AssertionError [ERR_ASSERTION]: .front[aria-pressed="true"] has no fill
- [x] S-today-look.2 **new** — "Start repeating" has a fill and is as wide as the page; "Open its
      map" has no fill of its own. Test: `S-today-look.2:`
      Red today: `.start has no fill`.
      broken: Start repeating is as narrow as its text (S-today-look.2) → AssertionError [ERR_ASSERTION]: .start is not as wide as the page
- [x] S-today-look.3 **new** — The five boxes are a grid of five columns without bullets.
      Test: `S-today-look.3:`
      Red today: `.boxes is not a grid`.
      broken: the boxes take three columns (S-today-look.3) → AssertionError [ERR_ASSERTION]: not five columns
- [x] S-today-look.4 **new** — Every button, list and field is at least 2.75rem high, buttons keep a
      gap, the tabs share one row, and the page has a widest width. Test: `S-today-look.4:`
      Red today: `button is not 2.75rem high`.
      broken: the controls are 1rem high (S-today-look.4) → AssertionError [ERR_ASSERTION]: button is not 2.75rem high
- [x] S-today-look.5 **hold** — Each category keeps its fill and border, and each kind of link its
      line, beside the new rule for every button. Test: `C03.12:`
      broken: a noun loses its fill (S-today-look.5) → AssertionError [ERR_ASSERTION]: .noun has not its fill

## Verify
```bash
node --test tests/today-look.test.js tests/looks.test.js
```

## Notes
- The tests read the style as text: they say what it declares, not how a phone draws it. The look
  itself was read from screenshots of ten screens at 360 pixels, and is the maintainer's to judge.
- The rule for buttons, lists and fields reaches every screen, not the Today screen alone.
- **Defect** — found: self · cause: implementation · made: none · catchable: self · the first
  version of the style let neighbouring buttons touch, "Knew it" and "Stop" among them; seen in the
  screenshots and fixed in this PR before it was opened.

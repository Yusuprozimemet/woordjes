# The browser's tab and the home screen show the new logo

## What changes
Before, the browser's tab showed a blank page sign beside "Woordjes". After, it shows a logo in the
style of the icon of `yusup.dev`: a black W and a cursor on a light blue square with round corners.
The home screen's two icons, a white W on a darker blue before, are the same drawing.

## Why
The maintainer asked on 2026-12-28 for a logo for the browser, similar in style to `yusup.dev`.

## Acceptance criteria
- [x] S-tab-icon.1 **new** — `index.html` links `icons/tab.svg` as the tab's icon, and its colours are
      those of the icon of `yusup.dev`, `#7db4ff` and black. Test: `S-tab-icon.1:`
      Red today: `index.html links no icon for the tab`.
      broken: the page links no tab icon (S-tab-icon.1) → AssertionError [ERR_ASSERTION]: index.html links no icon for the tab
- [x] S-tab-icon.2 **new** — `scripts/site.js` copies the icon into the site and lists it in `sw.js`, so
      it is there without a connection. Test: `S-tab-icon.2:`
      Red today: `site.js did not copy the tab's icon`.
      broken: the tab icon is copied and not listed (S-tab-icon.2) → AssertionError [ERR_ASSERTION]: the written sw.js does not list the tab's icon
- [x] S-tab-icon.3 **new** — The two icons of the home screen are PNGs with the tab icon's light blue
      as their ground. Test: `S-tab-icon.3:`
      Red today: `icons/icon-192.png has not the tab icon's colour`.
      broken: the tab icon has another blue than the home screen's (S-tab-icon.3) → AssertionError [ERR_ASSERTION]: icons/icon-192.png has not the tab icon's colour

## Verify
```bash
node --test tests/tab-icon.test.js tests/home-screen.test.js
```

## Notes
- The shapes follow the icon of `yusup.dev`: the same square, letter height and cursor height. The
  look is the maintainer's to judge; the test holds only the colours.
- The home screen's icons keep their names and sizes (C07.7), and have square corners: the phone
  rounds them. A phone that has the page on its home screen may keep the old icon until it is added
  again.
- `specs/day-11-the-new-look.md` said that the home screen's icons stay as they are; the maintainer
  chose on 2026-12-28 to change them, and its line now names this spec.
- The dashboard is a page of its own, and its tab stays as it was.
- **Defect** — found: track-reviewer · cause: implementation · made: none · catchable: self · the test of the home screen's icons stopped at the kind of PNG on `main`, so its check of the colour was never seen failing; fixed in this PR.
- **Defect** — found: track-reviewer · cause: implementation · made: none · catchable: self · the break of S-tab-icon.2 took the copy away too, so its check of the list in `sw.js` was never seen failing; fixed in this PR.

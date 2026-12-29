# Day 11 — The look of yusup.dev

**Phase:** 5 · **Depends on:** Day 10 · **Expected PRs:** 5

## Goal
The page looks like the maintainer's own site, `yusup.dev`, and every screen, sentence and press is as Day 10 left it.

## In scope
- `index.html`: its style, and one `meta` for the browser's bar.
- `fonts/bricolage.woff2` and `fonts/OFL.txt`, new: the font and its licence.
- `scripts/site.js`: the two files of `fonts/` are published and kept for use without a connection.
- `manifest.webmanifest`: its two colours.
- `tests/new-look.test.js`, new; `tests/looks.test.js` and `tests/mockup-look.test.js`, where a criterion is replaced.

## Out of scope
- `app/`: no file of it changes. Every class and element the style needs is written today, or by Day 10.
- A light look for a phone in light mode, or a choice of look — `plan.md` has one look, always dark.
- The dashboard's look — no day owns it; it stays as it is.
- The icons of the home screen and of the browser's tab — `specs/changes/tab-icon.md` draws them in this look.
- The pictures and the video of `README.md`, which show the old look — the maintainer (H11.1).
- Motion: `yusup.dev` blinks its cursor and moves its timeline; this page stays still.

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | the font, and the contrast every later colour must keep: C11.2–C11.5 |
| B | | the colours, the panels, the sign and the words' boxes on black: C11.6–C11.9 |
| C | | the large type, the block and the five boxes on a line: C11.10, C11.11 |

C11.1 holds through all three; Track C records its breaks, after Track B has rewritten the fills they find,
and the break of `app/`. Every merge is published to the phone, so each must be fit to use: after
A the old colours stand in the new font, after B the new colours stand in the old sizes.

## The look, exactly

The mock-up the maintainer saw on 2026-12-28 is the source; where this table differs from it, the table counts.
Colours are written in the rules as they are here, as six-digit hex: no custom properties, no names, no `rgb()`.

| Colour | For |
|---|---|
| `#000000` | the ground: `body`, `.tabs`, `select` and `input`; the `border-top` of `.tab`; the text of `.start`, `.turn`, `button.next`, `.knew` and the chosen card front |
| `#ffffff` | the text, that of the open tab too; the fill of `.knew` and of the chosen card front |
| `#a3a3a3` | the quiet text: `.tab`, `.counts`, `.count`, `.not-started`, `.linked .kind`, `.word-row .english`, `.word-row .due` |
| `#2b2b2b` | the thin lines between rows and sections, and above the tabs |
| `#6b6b6b` | the border of `button`, `select` and `input` |
| `#7db4ff` | the fill and the edge of `.start`, `.turn` and `button.next`; `.place`, `.sign h3` and `.word-row .box`; the `border-color` of `.tab[aria-current="page"]`; the block and the line of Track C |
| `#1a1a1a` | the fill of the open tab |
| `#ff9d9d` | `.problem` |

| Words' box | Fill | Border |
|---|---|---|
| `.verb` | `#0c1a33` | `#6ea3ff` |
| `.noun` | `#0a2214` | `#4fcf80` |
| `.adj` | `#2b1507` | `#ff9a57` |
| `.adv` | `#210f33` | `#c792ff` |
| `.expr` | `#171b21` | `#94a3b8` |
| `.link` | `#2d0f1f` | `#ff7ab8` |
| `.sent` | `#261e05` | `#e6c04a` |

- **The page:** `color-scheme: dark` on `html`, not on `body`, or the page's scrollbar stays white.
- **The sign** (`.sign`) has no fill, no border, no shadow and no padding at its sides: its text stands on the ground.
- **A panel** (`.panel`) has no fill, and one line of `#2b2b2b` above it instead of a border.
- **`button`** has no fill (`background: none`); so has `.save-backup`, which is filled today.
- **A linked word on a card** (`.linked li`) has no fill, and the page's white text instead of its own dark one.
- **The bar of tabs** has the ground's fill and `z-index: 1`: the dots and the line of Track C are placed, and
  would otherwise be drawn over it, since it comes first in the page.
- **The font** is `"Bricolage Grotesque", system-ui, sans-serif`, named once, on `body`; the controls inherit it. Every other rule
  gives its size, weight and line height by themselves, since a `font:` with three families takes four
  lines here. A `font:` also set the weight back to 400: `.box`, inside a `button`, now has to say so.
- **The large words:** weight 700 and `letter-spacing: -0.045em`. The words to repeat (`.sign .due`) are `3.75rem`; a
  card's word, on the front and on the back, `3rem`; the word in the middle of its map (`.word.box > h2`) `2.5rem`.
- **The block:** `.sign .due::after`, with `content: ""`, `display: inline-block`, `0.42em` wide, `0.72em` high, filled `#7db4ff`.
- **The five boxes:** no border and no fill. `.boxes` and `.boxes li` are `position: relative`. `.boxes::before` is a line
  `2px` high from `left: 10%` to `right: 10%`, and `.boxes li::before` a dot of `14px` by
  `14px` with `border-radius: 50%`; both have `content: ""`, `position: absolute` and the fill `#7db4ff`. In Track B, before the
  dots, `.boxes li` keeps its border, in `#2b2b2b`, and has no fill.
- **At most 500 lines in `index.html`,** as CI has it from 2026-12-29 (400 before): it has 395 after Track B, and Track C's
  own count was 416 to 422, not the 398 below (#162). It had 379 before Track A (378 when this was tried, before the tab's icon added a `link`). Tried on 2026-12-28,
  formatted by Prettier, and counted again with that line: 396 after Track A and 398 after Track C, 2 to spare. That needs these rules merged: `.linked .dutch`, `.word-row .dutch` and
  `.missed-word .dutch` into `li .dutch`; the sizes of `.linked .kind`, `.english` and `.note` into one on `.linked`; no
  `.didnot` margin of its own and none on `.didnot, .knew`, since a `button` has one; and in Track C the four large words in one rule.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [x] C11.1 **hold** — The tests of S-today-look.1 to .4, S-mockup-look.3, C07.7 and C08.14 pass, and none of
      them is edited: the open tab and the chosen card front are filled and other buttons are not, the
      controls keep their height, the tabs stay at the foot, the page goes on the home screen, and the worker
      keeps every file of the site but the progress. To break, one each: the open tab loses its fill; `.start` its width; the
      boxes take three columns; the controls are 1rem high; the tabs are `static`; the manifest's `display` is `browser`; `site.js` lists
      one file less than it copied. Also, no file of `app/` differs from the commit that closes Day 10, whose SHA the
      spec-change PR of this Day's first day writes in "Verify"; to break: one word of a sentence in `app/views.js`.
      Test: `S-today-look.1:`, `S-today-look.2:`, `S-today-look.3:`, `S-today-look.4:`, `S-mockup-look.3:`, `C07.7:` and `C08.14:`
      Plan: N37 "No screen, sentence, press or rule changes."
      Evidence: the titles in `tests/today-look.test.js` (S-today-look.1 to .4), `tests/mockup-look.test.js` (S-mockup-look.3), `tests/home-screen.test.js` (C07.7) and `tests/sw.test.js` (C08.14); `npm test` → `# pass 191`, `# fail 0` on the close's branch: the tests passed on `main` before Track A and after each track (#155, #161, #165). `git diff --stat 075ef94 HEAD -- tests` touches none of those three files, and S-mockup-look.3's test is the same text at both; `git diff --exit-code 075ef94 -- app` is empty.
      broken: the open tab loses its fill (C11.1) → AssertionError [ERR_ASSERTION]: .tab[aria-current="page"] is filled as every button (#165)
      broken: .start loses its width (C11.1) → AssertionError [ERR_ASSERTION]: .start is not as wide as the page (#165)
      broken: the boxes take three columns (C11.1) → AssertionError [ERR_ASSERTION]: not five columns (#165)
      broken: the controls are 1rem high (C11.1) → AssertionError [ERR_ASSERTION]: button is not 2.75rem high (#165)
      broken: the tabs are static (C11.1) → AssertionError [ERR_ASSERTION]: .tabs is not fixed (#165)
      broken: the manifest's display is browser (C11.1) → AssertionError [ERR_ASSERTION]: the manifest's display is not standalone (#165)
      broken: site.js lists one file less than it copied (C11.1) → AssertionError [ERR_ASSERTION]: the list is not the folder's files but the three left out (#165)
      broken: a sentence of app/ says review (C11.1) → t.due + t.notStarted > 0 (#165)
- [x] C11.2 **new** — `index.html` names no other host, has no `@import`, and has one `@font-face`: its family
      is `Bricolage Grotesque`, its weights `400 700`, its `font-display` `swap`, and its one `url(` is the relative path
      `fonts/bricolage.woff2`, a file that is there and starts with `wOF2`. `fonts/OFL.txt` is there and holds
      `Copyright 2022 The Bricolage Grotesque Project Authors (https://github.com/ateliertriay/bricolage)` and `SIL OPEN FONT LICENSE Version 1.1`. Red today: there is no `@font-face`.
      Test: `C11.2:`
      Replaces: S-mockup-look.4 — was: `index.html` asks no other site for a font or a style, held by refusing every `@font-face` and `url(`
      Plan: N35 "The font is a file of this repository"
      Evidence: `grep -c "C11.2:" tests/mockup-look.test.js` (#155); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #155: AssertionError [ERR_ASSERTION]: index.html has not one @font-face (#155).
      broken: the font is asked from yusup.dev (C11.2) → AssertionError [ERR_ASSERTION]: index.html names another host or an @import (#155)
- [x] C11.3 **new** — In the copy `node scripts/site.js <folder>` makes, `fonts/bricolage.woff2` is there, byte for
      byte the repository's, with `fonts/OFL.txt`; the copy's `sw.js` lists both, and offline its worker answers the
      font from the cache. Red today: the copy has no `fonts/`.
      Test: `C11.3:`
      Plan: N35 "the page looks the same without a connection"
      Evidence: `grep -c "C11.3:" tests/new-look.test.js` (#155); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #155: AssertionError [ERR_ASSERTION]: the copy has no fonts/ (#155).
      broken: site.js copies no font (C11.3) → AssertionError [ERR_ASSERTION]: the copy's fonts/bricolage.woff2 differs (#155)
- [x] C11.4 **new** — `body` declares `font-family: "Bricolage Grotesque", system-ui, sans-serif`, white space read as
      one space; outside `@font-face` no other rule has a `font-family`, and the only `font:` is `inherit`, on `button`,
      `select` and `input`. Red today: `body` says `system-ui`.
      Test: `C11.4:`
      Plan: N34 "one typeface, Bricolage Grotesque"
      Evidence: `grep -c "C11.4:" tests/new-look.test.js` (#155); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #155: AssertionError [ERR_ASSERTION]: body's font-family is not the page's (#155).
      broken: a rule names its own font (C11.4) → AssertionError [ERR_ASSERTION]: a rule other than body has a font-family (#155)
- [x] C11.5 **hold** — Each text stands at least 4.5 to 1 against its ground, counted from the style by the
      formula of WCAG 2 for the pairs under "The contrast test". Its test lands in Track A, on the old
      colours, and is not edited in Track B. To break: `.counts` is `#777777` in Track A, and `#555555` on black in Track B; the
      manifest keeps the second alone, since the first ends with the old colours.
      Test: `C11.5:`
      Plan: N38 "every screen is black and can be read"
      Evidence: `grep -c "C11.5:" tests/new-look.test.js` (#155); `npm test` → `# pass 191`, `# fail 0` on the close's branch: the test landed on the old colours in #155 and passed after #161 and #165, unedited by #161.
      broken: .counts is #555555 on black (C11.5) → AssertionError [ERR_ASSERTION]: .counts on body is 2.82 to 1 (#161)
- [x] C11.6 **new** — `html` has `color-scheme: dark`, and no rule depends on `prefers-color-scheme`. Each selector the
      first table names has its colour there, as text, fill or line, where it says so; `button`, `.save-backup`, `.sign`, `.panel`
      and `.linked li` have no fill of another colour, and the sign has no border and no shadow. The next group and the offer are each in a
      `.panel`; the words to repeat with their button, and a card's word on the front in both languages and on the back,
      are in the `.sign`. No other rule for a `button` or a class of one has the fill `#7db4ff`. Red today: `body` is `#f1f5fa`.
      Test: `C11.6:`
      Replaces: C08.20 — was: the next group and the offer on white panels, the words to repeat and a card's word on a blue sign, and only `Start repeating`, `Turn` and `Next word` orange
      Plan: N38 "every screen is black and can be read"; N34 "white text, grey where it is quiet, red for a problem and one light blue, on black"
      Evidence: `grep -c "C11.6:" tests/mockup-look.test.js` (#161); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #161: AssertionError [ERR_ASSERTION]: body's fill is not #000000 (#161).
      broken: .save-backup is filled again (C11.6) → AssertionError [ERR_ASSERTION]: .save-backup has a fill (#161)
      broken: the sign has a line on its left (C11.6) → AssertionError [ERR_ASSERTION]: .sign has a border (#161)
- [x] C11.7 **new** — Each category's class has the fill and the border of the second table. The line of
      `opposite` and `similar` is solid and that of `same-root` and `confuse` dotted, all four in `#ffffff`, and the
      page's root is `lang="en"`. Red today: `.verb` is `#dbeafe`.
      Test: `C11.7:`
      Replaces: C03.12, S-mockup-look.5, S-today-look.5 — was: the same classes and lines, each category in a light fill with a darker border
      Plan: N36 "each kind of word keeps a colour of its own"
      Evidence: `grep -c "C11.7:" tests/looks.test.js` (#161); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #161: AssertionError [ERR_ASSERTION]: .verb has not its fill (#161).
      broken: verb has another fill (C11.7) → AssertionError [ERR_ASSERTION]: .verb has not its fill (#161)
      broken: the dotted kinds' line is grey (C11.7) → AssertionError [ERR_ASSERTION]: .same-root has a line colour of its own (#161)
- [x] C11.8 **new** — Every colour in the style is one of the two tables', written as six hex digits, and the
      style has no `var(`, `rgb(`, `hsl(`, gradient or colour name. Red today: `#f1f5fa` is in no table.
      Test: `C11.8:`
      Plan: N34 "white text, grey where it is quiet, red for a problem and one light blue, on black"
      Evidence: `grep -c "C11.8:" tests/new-look.test.js` (#161); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #161: AssertionError [ERR_ASSERTION]: #f1f5fa is in no table; … (the first of its list) (#161).
      broken: the tabs' line is a grey of no table (C11.8) → AssertionError [ERR_ASSERTION]: #333333 is in no table (#161)
      broken: a line names silver (C11.8) → AssertionError [ERR_ASSERTION]: .panel names a colour: 1px solid silver (#161)
- [x] C11.9 **new** — `index.html` has one `meta` named `theme-color`, `#000000`, and the manifest's
      `theme_color` and `background_color` are `#000000`, so the phone's bar and the opening screen are black too. Red today:
      there is no such `meta`.
      Test: `C11.9:`
      Plan: N34 "white text, grey where it is quiet, red for a problem and one light blue, on black"
      Evidence: `grep -c "C11.9:" tests/new-look.test.js` (#161); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #161: AssertionError [ERR_ASSERTION]: index.html has not one theme-color meta (#161).
      broken: the manifest's bar is blue again (C11.9) → AssertionError [ERR_ASSERTION]: the manifest's theme_color is not #000000 (#161)
- [x] C11.10 **new** — The words to repeat, a card's word on each side and the word in the middle of its map have the sizes
      and the `letter-spacing` of "The look, exactly", whichever rule sets them last, and `.sign` has no padding at its sides; the
      block after the words to repeat has every declaration given there; and nothing in the style has an `animation` or
      a `transition`. Red today: `.sign .due` is `1.625rem`.
      Test: `C11.10:`
      Plan: N34 "what matters on a screen is set very large"
      Evidence: `grep -c "C11.10:" tests/new-look.test.js` (#165); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #165: AssertionError [ERR_ASSERTION]: .sign .due is 1.625rem, not 3.75rem (#165).
      broken: the words to repeat are 2.5rem (C11.10) → AssertionError [ERR_ASSERTION]: .sign .due is 2.5rem, not 3.75rem (#165)
      broken: the large words are not drawn closer (C11.10) → AssertionError [ERR_ASSERTION]: .sign .due has letter-spacing 0, not -0.045em (#165)
      broken: the block is wider (C11.10) → AssertionError [ERR_ASSERTION]: .sign .due::after has not width: 0.42em (#165)
      broken: the sign has padding at its sides (C11.10) → AssertionError [ERR_ASSERTION]: .sign has padding at its sides (#165)
      broken: the block blinks in (C11.10) → AssertionError [ERR_ASSERTION]: the style has an animation or a transition (#165)
      broken: the sign is padded at its start (C11.10) → AssertionError [ERR_ASSERTION]: .sign has padding at its sides (#165)
      broken: the block blinks in with a prefix (C11.10) → AssertionError [ERR_ASSERTION]: the style has an animation or a transition (#165)
- [x] C11.11 **new** — `.boxes li` has no border and no fill; `.boxes`, `.boxes li`, `.boxes::before` and `.boxes li::before` have every declaration
      given in "The look, exactly"; `.tabs` has `z-index: 1`; and Today still says `Box 1: <n>` to `Box 5: <n>` in five list items.
      Red today: `.boxes li` has a border.
      Test: `C11.11:`
      Plan: N34 "the five boxes stand on one line"
      Evidence: `grep -c "C11.11:" tests/new-look.test.js` (#165); `npm test` → `# pass 191`, `# fail 0` on the close's branch; seen red first on `main`'s code before #165: AssertionError [ERR_ASSERTION]: .boxes li has a border (#165).
      broken: the boxes keep their border (C11.11) → AssertionError [ERR_ASSERTION]: .boxes li has a border (#165)
      broken: the line starts at the edge (C11.11) → AssertionError [ERR_ASSERTION]: .boxes::before has not left: 10% (#165)
      broken: the dots are square (C11.11) → AssertionError [ERR_ASSERTION]: .boxes li::before has not border-radius: 50% (#165)
      broken: the tabs lose their z-index (C11.11) → AssertionError [ERR_ASSERTION]: .tabs has not z-index: 1 (#165)
      broken: Today counts the boxes from 0 (C11.11) → AssertionError [ERR_ASSERTION]: Today does not say Box 1: 0 to Box 5: 0 (#165)

## The contrast test

The text's colour is the one its selector declares; without one, or with `inherit`, it is `body`'s. The ground is the first of the
selectors in the second column that declares a `background` other than `none`. Every line runs on both looks.

| Text | Stands on |
|---|---|
| `body`; `.problem`; `.counts`; `.count`; `.not-started`; `.word-row .english`; `.word-row .due`; `.place`; `.word-row .box` | `body` |
| `button`; `.tab`; `.start`; `.turn`; `button.next`; `.knew`; `.save-backup`; `.front[aria-pressed="true"]`; `.tab[aria-current="page"]` | itself, `button`, `body` |
| `select`; `input`; `.boxes li`; `.panel` | itself, `body` |
| `.sign`; `.sign h3` | `.sign`, `body` |
| `.linked li`; `.linked .kind` | `.linked li`, `.sign`, `body` |

And `body`'s colour on the fill of each of the seven categories.

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 2 11); do grep -rq "C11\.$i:" tests || { echo "no test is titled C11.$i:"; exit 1; }; done
git diff --exit-code 075ef94cf2dc611ff70e6fd672b312131cc2eeba -- app   # nothing (Day 10's close, the merge of #148)
```

By hand (the maintainer), after the close, at `https://woordjes.yusup.dev/`:

1. On the phone, with the phone in light mode and then in dark mode: Today, a card's front and back, the end of a
   session, the list of maps, a group's map, a word's map and Words are black, and every text on them can be read.
2. Open the page once with a connection, close it, switch the connection off and open it again: the letters are the same.
3. The login form of Day 10, signed out and signed in, can be read and used.

## Notes
- **Provisional.** Written on 2026-12-28 from `plan.md`, before Day 10 was built. On its first day the spec-auditor
  reads it again on `main` as Day 10 leaves it, above all for new rules in `index.html`, new breaks on it, and
  the markup of the login. Read again on 2026-12-28 at `075ef94`: Day 10 added no rule to `index.html`. The login
  (`app/login-view.js`) writes `section.login`, `p.login`, `.signed-in`, `.login-message`, `.sign-out`,
  `button.sign-in.wide`, `form`, `label`, `input` and `p.sent`; each takes the general rules (`button`, `input`,
  `.wide`, `body`'s text), so a failed sign-in's message is white, not `.problem`'s red. `p.sent` meets the
  category rule `.sent` and takes its fill: white on `#261e05` is 16.5 to 1, the pair "body's colour on each
  category's fill" already counts (H11.3).
- **Why a Day and not a short spec:** it replaces C03.12 and C08.20 (`specs/README.md`, "Size of change").
- **Always dark** was proposed with the mock-up and taken by the maintainer with it.
- **3rem and not the mock-up's 3.25rem for a card's word.** A word wider than the screen breaks in the middle.
  Counted in Edge over the parts between spaces of the 636 Dutch cells, today's 2.25rem in its sign
  against 3rem without one: at 360 pixels wide 9 parts are too wide today and 5 would be; at 320, 37 and 19. With
  3.25rem it is 11 and 35. This holds only with the letter-spacing and without the sign's side padding: with neither, 45 and 130. On a word's map the box keeps its padding, so its word is 2.5rem.
- **Differs from the mock-up:** the open tab has a fill, which S-today-look.1 asks for; the edges of buttons and fields
  are `#6b6b6b`, 3.9 to 1 on black, where the mock-up's `#4d4d4d` was 2.5 to 1.
- **The font** is the file `yusup.dev` serves: 77,836 bytes, version 1.001, axes `wght` 200 to 800 and `opsz` 12
  to 96. Its name table names the SIL Open Font License by address and does not hold its text, and the licence asks for
  the text with every copy: hence `OFL.txt`, from the font's own repository (`github.com/ateliertriay/bricolage`).
- **Two characters the page shows are not in the font:** `↔` on the maps' lines and `→`, 10 times in `words/`. The browser
  takes them from `system-ui`.
- **`OFL.txt` is kept on the phone too.** C08.14 holds that the worker lists every file of the site but the progress, and one
  small text is cheaper than an exception.
- **The tests read the style as text:** they say what it declares, not how a phone draws it. The maintainer's three
  steps by hand are the only look at a real phone.
- **Recorded breaks that end here.** A test of a replaced criterion gets the new ID in place, so a break that
  finds it by the old ID, or changes a line that is gone, is dead and is pinned with `break.py --retire`:
  - Track A: `the page asks Google for a font (S-mockup-look.4)` in `mockup-look.json`.
  - Track B: in `day-03.json` `verb has another fill`; in
    `day-08.json` the four that name C08.20; `a noun loses its fill` in `mockup-look.json` (S-mockup-look.5) and
    in `today-look.json` (S-today-look.5).
- **Two breaks of C03.12 live on:** `the kinds' dotted lines are dashed` and `the root says lang=nl` in `day-03.json` run
  `tests/looks.test.js` whole. C11.7's test stays in that file and keeps their two messages.
- **Finds that must stay, once each,** for the breaks that live on: in `index.html` `position: fixed;`,
  `repeat(5, 1fr)`, `min-height: 2.75rem;`, `.front[aria-pressed="true"],`, `border-bottom-style: dotted;`, `<html lang="en">`, `</style>` and, at the end
  of the `body`, `src="app/main.js"` (`day-01.json`); in its `head`, where Track B's `meta` goes,
  `<link rel="manifest" href="manifest.webmanifest" />` and `<link rel="apple-touch-icon" href="icons/icon-192.png" />`
  (`day-07.json`) and `rel="icon"` (`tab-icon.json`); in `scripts/site.js` the lines that `day-01.json`, `day-07.json`,
  `day-08.json` and `day-10.json` find (`const pages = ["index.html", "manifest.webmanifest"];`) and
  `...copyFiles("icons", ".svg"),` (`tab-icon.json`). Track A adds `fonts/` beside them and rewrites none.
- **Reverting:** nothing saved changes, so each track can be reverted alone, the last one first.
- **Weights:** the font face ends at 700, so today's 800 is drawn as 700.
- **Hand-off** H11.2 → the maintainer: a comment in `app/views.js` still says "the blue sign of the mockups", and two in
  `app/offer-view.js` (lines 2 and 25) "white panel". Phase 5 is the plan's last and freezes `app/`, so no Day of
  the plan takes them, nor H10.2: they stay open after the plan.
- **Hand-off** H11.3 → the maintainer: the login's `<p class="sent">` shares its class with the category `.sent`, and
  takes its fill. It can be read (16.5 to 1); renaming it is a change to `app/`, which this Day freezes.
- **Hand-off** H11.4 → an area PR after the close: `tooling/counts/replay-history.py` (`READS`) has no `fonts/`, so a
  change to the font alone would not measure C11.2 and C11.3 again.
- **Hand-off** H11.1 → the maintainer: `README.md` shows the old look in its pictures and its video.
- **Assumed** — GitHub Pages serves `.woff2`, and a font of the page's own address needs no more headers: `curl -sI
  https://woordjes.yusup.dev/fonts/bricolage.woff2` after Track A's merge | not run before: the file is not there yet. Track B's
  session runs it on Track A's merge, before Track B starts, and its PR gives the status line and `content-type`; the
  page is seen on the phone, step 2.
- **Assumed** — the font's size, version and axes above, and C11.2's copyright line, are as `yusup.dev` and
  `github.com/ateliertriay/bricolage` serve them: nothing in this repository holds them yet. Track A's session reads
  them from the files it fetches, before C11.2's test is written, and its PR says what it found.
- **Spec written and audited** on 2026-12-28, before Day 10 was built. The plan-auditor read Phase 5: 7 findings. The spec-auditor
  made 13, and 3 more in the recheck of the fixes. The style was then built whole in a scratch copy, and the look above is what that build has.
- **Defect** D11.1 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  a rule that names the three families in each `font:` takes `index.html` over 400 lines, which no line of the spec said.
- **Defect** D11.2 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  C11.10's Red today was false: `.sign .due` has a size.
- **Defect** D11.3 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the counts behind 3rem rest on a letter-spacing and a padding the look did not give.
- **Defect** D11.4 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the dots and the line would be drawn over the bar of tabs.
- **Defect** D11.5 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  white text on white fields passed every criterion.
- **Defect** D11.6 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  most of the first colour table was held by no criterion.
- **Defect** D11.7 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the look left out four rules that have a colour today.
- **Defect** D11.8 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the block, the line and the dots could be declared and never show.
- **Defect** D11.9 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  C11.4 failed on right code that Prettier had broken over lines.
- **Defect** D11.10 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  `color-scheme` on `body` leaves the page's scrollbar white.
- **Defect** D11.11 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  two breaks on the list of those that end live on.
- **Defect** D11.12 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  C11.2 did not quote the copyright line it asks for.
- **Defect** D11.13 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the plan and N34 named fewer colours than the look has.
- **Defect** D11.14 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  C11.5 said the plan does not name legible text, and Phase 5's "Done when" does.
- **Defect** D11.15 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  C11.1 claimed that no sentence or press changes, and checked only the style.
- **Defect** D11.16 — found: auditor · at: recheck · cause: spec · made: Day 11 · catchable: auditor ·
  the break named for `app/` could not fail a check that compares two commits.
- **Defect** D11.17 — found: auditor · at: recheck · cause: spec · made: Day 11 · catchable: auditor ·
  the line behind the dots could still be declared and never show, without its two ends.
- **Defect** D11.18 — found: auditor · at: recheck · cause: spec · made: Day 11 · catchable: auditor ·
  the lines above the tabs and the edges were named in words, not by selector.
- **Spec read again** on 2026-12-28 at `075ef94`, after Day 10's close. The plan-auditor read Phase 5: 5 findings, no
  plan change. The spec-auditor made 8. Found by the writer's self-check: none; every line below is an auditor's.
- **Defect** D11.19 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  Verify still had `<that SHA>` for Day 10's close.
- **Defect** D11.20 — found: auditor · at: audit · cause: spec · made: none · catchable: auditor ·
  `index.html` had 379 lines, not 378: the tab's icon added one and edited this spec without the count.
- **Defect** D11.21 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the finds that must stay left out six live breaks in the `head` of `index.html` and in `scripts/site.js`.
- **Defect** D11.22 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  no track recorded C11.1's breaks, and a break of the open tab recorded before Track B would find a fill it rewrites.
- **Defect** D11.23 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the contrast test left out `.place` and `.word-row .box`, which the look gives the light blue.
- **Defect** D11.24 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the Note on the login named `.message`, which the login does not write, and missed `p.sent`'s category fill.
- **Defect** D11.25 — found: auditor · at: audit · cause: spec · made: Day 11 · catchable: auditor ·
  the font's facts and its licence's line came from other hosts that no step named a reader for, and the
  Assumed line read `yusup.dev`, not the page's own address.
- **Defect** D11.26 — found: auditor · at: recheck · cause: spec · made: Day 11 · catchable: auditor ·
  the fixed list of finds placed `src="app/main.js"` in the `head`; it is at the end of the `body`.
- **Defect** D11.27 — found: auditor · at: recheck · cause: spec · made: Day 11 · catchable: auditor ·
  the fixed Assumed line named no one to read the font's address before Track B.
- **Closed** on 2026-12-29, in `day-11/close-the-day`. Tracks A (#155), B (#161) and C (#165) merged in the table's
  order; two area PRs unblocked them: #153 (the frozen-files check read a comment on a Verify line as paths) and #163
  (the app's page may hold 500 lines, for Track C). The spec's Verify on the close's branch, after `npm ci`: `npm test`
  191 tests, 191 pass, 0 fail; `node app/check-words.js words/words.csv` 636 words, 70 groups, 121 links; every
  `C11.N:` title of the loop found; `git diff --exit-code 075ef94 -- app` empty.
- **Assumed, now seen:** the font's facts, read by Track A from the file `https://yusup.dev/bricolage.woff2` (#155):
  77,836 bytes, `wOF2`, version 1.001, axes `wght` 200 to 800 and `opsz` 12 to 96, name 0 the copyright line of C11.2.
  The page's own address, read by Track B's session before it started (#161): `HEAD
  https://woordjes.yusup.dev/fonts/bricolage.woff2` → 200, `content-type: font/woff2`, `content-length: 77836`
  (Python's `urllib`; that machine had no `curl`).
- **Departure (Track A, #155):** `index.html` 398 lines, not 396; the spec's edits made 403, over the 400 then allowed, so
  `line-height: 1.4` was left out of four rules that inherit it from `body` (D11.28).
- **Departure (Track B, #161):** C11.6's "no other rule for a button or a class of one has the fill `#7db4ff`" is checked
  on every selector but those with `::`, which Track C fills in the light blue as "The look, exactly" gives them.
- **Departure (Track C, #165):** `index.html` 426 lines, not 398 nor the 416–422 of #163; under the 500 that #163 allows
  (D11.47).
- **Look choices the spec left open,** taken in the tracks: the panel's padding `1rem 0` (#161); `line-height: 1.1` for
  the four large words, `margin-left: 0.08em` before the block, the line's `top: 6px`, the dots' `left: calc(50% - 7px)`,
  the counts' `padding-top: 1.375rem`, and `.sign h2` and `.word.box > h2` at 700, not 800 (#165).
- **What no test reaches:** how a phone draws the style (the tests read it as text); C11.8's colour names are a list of
  18; the weight of the large words; `sidePadding`'s branches for `padding-left`, `padding-right` and `padding-inline`
  are unbroken (the shorthand and `padding-inline-start` are broken once each).
- **By hand, not yet seen:** Verify's three steps at `https://woordjes.yusup.dev/` (every screen black and read, in light
  and in dark mode; the letters the same without a connection; the login form). They are the rest of Phase 5's "Done
  when" (H11.5).
- **Hand-off** H11.5 → the maintainer: the three steps by hand of Verify, on the phone, after this close.
- **Checked by hand by the maintainer on 2026-12-29:** the new look is good. H11.5 stays open: the letters
  without a connection (step 2) are not confirmed, and steps 1 and 3 were not reported in their detail (each screen
  in light and in dark mode; the login form signed out and signed in).
- **A gap these Notes did not name,** found by the reviewer of #155: the `app/` group of
  `dashboard/page/file-stations.json` left out `fonts/`, so the dashboard drew the font as a tool, not as the app's code.
- **After the close (`tooling/after-day-11`):** that gap and H11.4 are fixed, each with a test, and so is H11.6:
  `.gitattributes` keeps the files the style check reads LF on every new checkout. H11.2 stays open: C11.1 says that no
  file of `app/` differs from Day 10's close, and CI replays its break when a pull request touches the edited file,
  so even a comment changed in `app/views.js` fails "A track's breaks replay".
- **Hand-off** H11.6 → the maintainer: `npm run style` fails in a CRLF checkout (`core.autocrlf`) on files no track touched
  (#161, #165); CI checks out LF and passes.
- **Defect** D11.28 — found: track-reviewer · at: Track A brief · cause: spec · made: Day 11 · catchable: auditor ·
  "The look, exactly" counts 396 lines of `index.html` after Track A; its own edits make 403, over the 400 CI allows. (#155)
- **Defect** D11.29 — found: track-reviewer · at: Track A brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief's C11.3 fake did not say to await the install, to keep one `load` with a network that goes offline, or which parts of `self` the worker needs. Without them the test would fail with "offline", or would test an empty cache. (#155)
- **Defect** D11.30 — found: track-reviewer · at: Track A diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  the C11.5 break was recorded in the Day's manifest, which the spec keeps for Track B's break alone: replayed at the close on the new colours, it would pass. Taken out before the PR. (#155)
- **Defect** D11.31 — found: track-reviewer · at: Track A diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  the PR's draft counted 463 changed lines (added only, where the gate counts both) and named one lowest contrast pair where five tie. (#155)
- **Defect** D11.32 — found: track-reviewer · at: Track B brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief's "no other button is light blue" check collected every selector, so Track C's three light-blue pseudo-elements would have turned C11.6 red. (#161)
- **Defect** D11.33 — found: track-reviewer · at: Track B brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief listed C11.6's `html` check before the fills and asked for the body's fill to fail first: written in the order listed, the test was red for another reason. (#161)
- **Defect** D11.34 — found: track-reviewer · at: Track B brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief asked C11.7's white line to be checked per kind and once, in one sentence. (#161)
- **Defect** D11.35 — found: track-reviewer · at: Track B diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  C11.8 looked for colour names in nine properties only: `border-left: 1px solid silver` passed. It now reads every declaration but `font-family`. (#161)
- **Defect** D11.36 — found: track-reviewer · at: Track B diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  C11.7 checked the white line on `.line` alone, and C11.6 the sign's `border` alone: a kind's own line colour, or a `border-left` on the sign, passed. Both now fail, each broken once. (#161)
- **Defect** D11.37 — found: track-reviewer · at: Track B diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  the PR's draft called four tests new where two replace C08.20 and C03.12 in place, and put the `::` departure under "Why this approach" and not "Where to look". (#161)
- **Defect** D11.38 — found: track-reviewer · at: Track C brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief's "nothing moves" check read declarations through `rules()`, which cannot read a rule nested in `@media`: an animation there would have passed. It now reads the style's text. (#165)
- **Defect** D11.39 — found: track-reviewer · at: Track C brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief's walk of the sign's side padding left out `padding-inline-start` and `-end`, and asked for the text `0`, so `0px` would have been red for the wrong reason. (#165)
- **Defect** D11.40 — found: track-reviewer · at: Track C brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief gave `content`'s expected value as `""`, which the parser keeps with its quotes: written as the empty string, the test was red after the change. (#165)
- **Defect** D11.41 — found: track-reviewer · at: Track C brief · cause: process · made: Day 11 · catchable: track-reviewer ·
  the brief gave no expected line count; its own style makes 426, beyond the spec's 416–422. (#165)
- **Defect** D11.42 — found: track-reviewer · at: Track C diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  the PR's draft broke the 31 new lines of `index.html` down as 19 and 8, which add to 27. (#165)
- **Defect** D11.43 — found: track-reviewer · at: Track C diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  C11.11's test was 63 lines, over the 60 of a function; the Today render is a helper now. (#165)
- **Defect** D11.44 — found: track-reviewer · at: Track C diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  C11.10 let `-webkit-transition` and `@-webkit-keyframes` pass; both now fail, the first broken once. (#165)
- **Defect** D11.45 — found: track-reviewer · at: Track C diff · cause: process · made: Day 11 · catchable: track-reviewer ·
  the boxes' texts failed with no message, so the break's report did not name what failed; and no break reached the side padding's longhands. The message is in, the break recorded again, and `padding-inline-start` broken once. (#165)
- **Defect** D11.46 — found: Track A · at: Track A build · cause: implementation · made: none · catchable: self ·
  the frozen-files check took a comment on a Verify line for paths, and an apostrophe in it stopped the check on every pull request after #151. (#153)
- **Defect** D11.47 — found: Track C · at: Track C build · cause: spec · made: Day 11 · same-as: D11.28 · catchable: auditor ·
  the spec counted 398 lines for `index.html` after Track C; the session counted 416 to 422, over the limit the spec itself names. (#163)
- **Defect** D11.48 — found: close · at: close · cause: process · made: Day 11 · catchable: review ·
  the Defect lines of the area PRs #153 and #163 took no ID, and #163's `catchable: spec-auditor` is off the list; they are
  D11.46 and D11.47 here, the second `catchable: auditor`.
- **Defect** D11.49 — found: rehearsal · at: rehearsal · cause: spec · made: Day 11 · catchable: auditor ·
  Verify's `git diff --exit-code 075ef94… -- app   # Day 10's close, the merge of #148` read as a command whose output
  must hold the line "Day 10's close": CI's rehearsal of the replay failed on it. The comment is now
  `# nothing (Day 10's close, the merge of #148)`, the output the replay wants, with the note in brackets it skips.

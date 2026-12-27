# Day 05 — The pair drill and the Today screen

**Phase:** 1 · **Depends on:** Day 4 · **Expected PRs:** 8

## Goal
The page opens on Today, which says what waits: words, the next group, the pairs ready to compare. A
pair is drilled with one sentence and two buttons. The app is ready for the maintainer's week of use.

## In scope
- `words/links.csv`: a sentence for each pair that has one right answer, and the check on them
  (`app/links.js`).
- `app/schedule.js`: what Today counts; the presses of a pair, of the topic and of the settings;
  the `today` and `pairs` screens in place of `practise`.
- `app/views.js`: Today, the list of pairs, the drill; the card turned round; the tabs.
- `app/progress.js`: `firstState` opens on Today. `app/main.js`: the new actions reach `act`.
- The tests Day 5 changes: C01.8's fixture row and its expected `sentence`
  (`tests/links.test.js`); C04.14's, C04.16's and
  C04.18's tests, which C05.12, C05.15 and C05.14 replace. C04.13's test stays as it is and must
  pass: it picks the `Maps` tab by `<button class="tab" data-to="…"…>Maps</button>`, so the tabs
  keep that markup.

## Out of scope
- A second sentence for a pair, typed answers (`plan.md`, "What we are not doing").

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | the sentences, their check, and C01.8's fixture row and expected `sentence`: C05.1, C05.2; C05.13's links break |
| B | | the drill and the Pairs screens in `act` (`compare`, `choose`, `nextPair`, `pairs`, `both`): C05.4 |
| C | | what Today counts, the topic and the settings in `act`: C05.7–C05.9; C05.13's clock break |
| D | | the drill's views and the Pairs screen: C05.3, C05.5, C05.6 |
| E | | the Today screen and the turned card: C05.10, C05.11 |
| F | | the tabs, the `today` screen in `act`, `firstState`, `pageView` and `main.js`: C05.12, C05.14, C05.15; C05.13's site break |

Day 4's tracks changed 249 to 496 lines; the drill and Today were each split in two (rules, then
views) so that each track stays under 400. Track F removes C04.14's, C04.16's and C04.18's tests
with the code they pin; if that puts it over 400, its PR carries an `Oversized:` line.

## The sentences, exactly

`Sentence` holds a whole Dutch sentence with the right form in square brackets, `Ik [ken] hem al
tien jaar.` The right form is always of the `From` word, and `Other` is the wrong form, of the `To`
word: `weet`. Where the import wrote the two words the other way round, the row is turned. A pair
with no single right answer (`tijdens` and `gedurende` mean the same) has no `Sentence`, and its
`Note` says how the two differ. `readLinks` gains these problems:

| Problem | Its string |
|---|---|
| not exactly one `[…]`, or an empty one | `row 4: Sentence needs one [form]` |
| a `Sentence` with no `Other`, or an `Other` with no `Sentence` | `row 4: Sentence and Other go together` |
| `Other` equal to the form in brackets | `row 4: Other is the right form` |
| a `Sentence` on another kind | `row 4: only "easy to confuse" has a Sentence` |

C01.8's fixture has an `easy to confuse` row with `Ik _ op bed.` and `leggen`, which the first
problem refuses. Track A turns its `Sentence` into `Ik [lig] op bed.` in the fixture row and, in
the same test, the expected link's `sentence: "Ik _ op bed."` into `sentence: "Ik [lig] op bed."`:
the test deep-equals the parsed link, so the row alone would fail it. Nothing else of C01.8's test
changes, and C01.8's text stays as it is.

## The shapes, exactly

Day 4's shapes stand ("The saved text and the presses, exactly"), with these changes.

**Screens.** `practise` is gone; in its place:

- `{ screen: "today", topic, message }`: `topic` the chosen `Topic`, `""` for `All topics`;
  `message` `""`, C04.6's sentence or `Give a whole number from 0 to 50.`
- `{ screen: "pairs" }`, the list of pairs; `{ screen: "both", name }`, one pair without a
  `Sentence`, `name` its `pairKey`.
- `{ screen: "pair", pairs, at, chosen, message }`, the drill: `pairs` the `pairKey`s of the pairs
  `readyPairs` gave when it started, in that order; `at` the index of the one shown; `chosen` `""`
  before the answer and the form pressed after it; `message` `""` or C04.6's sentence.

Each carries `progress`, or `progress: null` and `problem`, as Day 4's do. The topic lives on the
`today` screen only: `start` takes it from there, and the card and end screens do not carry it,
so leaving Today drops it. `""` is every topic, for `today()`'s `topic` and for `start` alike
(`session` takes `undefined` for every topic, so `start` hands it `undefined` for `""`). `start`
does not check the screen it is pressed on: Day 4's tests press it on `practise` states.

**Actions.** Each new action and the element that sends it:

| Action | Sent by |
|---|---|
| `{ to: "today" }`, `{ to: "pairs" }` | the tabs `Today` and `Pairs` |
| `{ to: "compare" }` | the button `Compare them`, on Today and on the Pairs screen |
| `{ to: "choose", form }` | each drill button: `data-to="choose" data-form="ken"` |
| `{ to: "nextPair" }` | the button after the answer |
| `{ to: "both", name }` | each `Both can fit` pair: `data-to="both" data-name="<its pairKey>"` |
| `{ to: "chooseTopic", topic }` | `<select data-to="chooseTopic">`, its value; `All topics` is `""` |
| `{ to: "setNewPerDay", value }` | `<input type="text" inputmode="numeric" data-to="setNewPerDay">`, its text as typed |
| `{ to: "setFront", front }` | two buttons `data-to="setFront" data-front="English"` and `"Dutch"` |

`main.js` hands `act` a button's action on `click`, copying `name`, `dutch`, `form` and `front`
from its `data-` attributes, and a field's on `change`, with the field's `value` as `topic` or
`value`; a click on a field sends nothing. A text field, not a number one, so that `abc` reaches
`act` as typed.

`today(data, progress, day, topic)` gives `{ due, fresh, boxes, notStarted, ready, next }`: `due`
and `fresh` the numbers of words due and of new words in today's session, `boxes` five numbers,
box 1 first, `notStarted` a number, `ready` the number of ready pairs, `next` `null` or
`{ name, size, fresh }` (`topic` `""` or `undefined` is every topic), the next group, its number of words and how many of today's new words are
in it.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C05.1 **new** — `readLinks` gives each problem of the table for its case, and none for a right
      row or for a pair with neither cell. Red today: it checks neither column.
      Test: `C05.1:`
      Plan: N12 "the right form, marked `[ken]` in the sentence, and `Other`, the wrong one"
- [ ] C05.2 **new** — In `words/links.csv` every `easy to confuse` link has a `Sentence` or a `Note`,
      and at least one has a `Sentence`. Red today: none has a `Sentence`, and four have neither
      (`bepalen` and `besluiten`, `vreemd` and `gek`, `enige` and `sommige`, `beweren` and
      `bewijzen – bewezen`).
      Test: `C05.2:`
      Plan: N13 "One sentence a pair"
- [ ] C05.3 **new** — `pairView(state, data)`, the drill, shows the sentence with `____` where the
      form was, and two buttons, the right form and `Other`, in the order of
      `a.localeCompare(b, "nl")`, each with its word under it. Nothing in the text before the answer
      says which is right: no class, no attribute. Red today: `app/views.js` exports no `pairView`;
      its private helper of that name, which `groupView` uses, is renamed by Track D.
      Test: `C05.3:`
      Plan: N12 "with a gap and two buttons"
- [ ] C05.4 **new** — `compare` starts the drill on the pairs `readyPairs` gives, or gives the Pairs
      screen when none is ready. `choose` before the answer calls `save` once with the progress
      `answerPair` gives (right when `form` is the bracketed one), before the state holds the answer;
      when it is not saved, `chosen` stays `""` with C04.6's message. `choose` after the answer, or
      with a `form` that is neither of the two, gives the state back. `nextPair` after the answer
      shows the next pair, or the Pairs screen after the last; before it, it gives the state back.
      `pairs` gives `{ screen: "pairs", progress }`; `both` with the `pairKey` of a link without a
      `Sentence` gives `{ screen: "both", name, progress }`, and with any other name the state as it
      is. With a `problem`, `compare`, `choose` and `nextPair` give the state back and never call
      `save`, and `pairs` and `both` give their screen with `progress: null` and the `problem` kept. Red
      today: `act` knows no `choose`.
      Test: `C05.4:`
      Plan: N06 "A pair has a box of its own with the same intervals"
- [ ] C05.5 **new** — After the answer the drill says `Right: it is ken.` or `Not this one: it is
      ken.`, shows the whole sentence, both words side by side with their `English` and `Example`, and
      the `Note`, and a button `Next` with `data-to="nextPair"`. Red today: no `pairView`.
      Test: `C05.5:`
      Plan: N13 "both words stand side by side with the `Note`"
- [ ] C05.6 **new** — `pairsView(state, data, day)` lists the ready pairs under `Ready to compare`, as
      text, with `Compare them`, and the pairs without a `Sentence` under `Both can fit`, as buttons;
      `bothView(state, data)` shows C05.5's two words side by side and the `Note`, asks nothing and
      saves nothing. With none ready it says `No pair is ready. A pair is ready when you know both
      words.` and has no `Compare them`. With a `problem` it shows the problem's sentence and no
      list. Red today: no `pairsView`.
      Test: `C05.6:`
      Plan: N13 "is only shown side by side"
- [ ] C05.7 **new** — `today(data, progress, day, topic)` gives the words due, the new words of today's
      session, the words in each of the five boxes and those not started, the pairs ready, and the
      next group: the first with a word not started, its size and how many of today's new words are
      in it; `null` when every group is started. A word the file has not is in no count. Red today:
      no `today`.
      Test: `C05.7:`
      Plan: P23 "how many words are due, how many are new, how many are in each box"; N14 "the next group, the pairs that are ready"
- [ ] C05.8 **new** — With a topic chosen, the due words, the new ones, the boxes, the next group and the
      session `start` deals from Today are that topic's; the pairs ready are not narrowed. Choosing `All
      topics` undoes it. The choice is not saved, and with a `problem` `chooseTopic` gives the state
      back. Red today: `act` knows no `chooseTopic`.
      Test: `C05.8:`
      Plan: P15 "narrows both to that `Topic`"
- [ ] C05.9 **new** — `setNewPerDay` saves a whole number from 0 to 50 and refuses `-1`, `51`, `2.5`,
      an empty field and `abc`, with the message `Give a whole number from 0 to 50.` and no call to
      `save`; `setFront` saves `English` or `Dutch`. A saved setting clears the `message`. Both put C04.6's message on Today when it is not
      saved, with the progress unchanged. With a `problem` both give the state back and never call
      `save`. Red today: `act` knows neither.
      Test: `C05.9:`
      Plan: P24 "the setting that turns the card round and the setting for new words a day"
- [ ] C05.10 **new** — `todayView(state, data, day)` holds every number of C05.7 with its name:
      `1 word to repeat` / `2 words to repeat`, `1 new word` / `2 new words`, `Box 1: 3` to
      `Box 5: 0`, `1 word not started` / `2 words not started`, `1 pair ready` / `2 pairs ready`
      (0 takes the plural); `Start repeating` (`data-to="start"`), left out when nothing is due and nothing is new; the
      next group as `Next: <name>, 1 word, 1 new today` / `…, 2 words, 2 new today`, with a button
      `Open its map` (`data-to="group"`, `data-name`); `Compare them`, left out when no pair is
      ready; the topics to choose from; the two settings; and the state's `message`. With a
      `problem` it shows the problem's sentence and none of these (C04.13). Red today: no
      `todayView`.
      Test: `C05.10:`
      Plan: P23 "and a topic to narrow the session"
- [ ] C05.11 **new** — With `front` `Dutch`, the front holds the word and not its meaning, `Example`,
      `Grammar`, `Notes` or a linked word; the back is that of C04.10. Red today: the front shows the
      meaning whatever the setting.
      Test: `C05.11:`
      Plan: P22 "A setting turns the card round"
- [ ] C05.12 **new** — The tabs are `Today`, `Maps` and `Pairs`, the open one marked
      `aria-current="page"`: `Today` on `today` and `done`, `Maps` on Day 3's three screens, `Pairs`
      on `pairs` and `both`; a card and a drill have none. `pageView(state, data, day)` ends with the
      screen's own view: `todayView(state, data, day)` on `today`, with the `day` it was given,
      `pairsView` on `pairs`, `bothView` on `both`, `doneView` on `done` and Day 3's views on its
      screens; on a card it is `cardView` alone and on a drill `pairView` alone. Red today: the tabs
      are `Practise` and `Maps`.
      Test: `C05.12:`
      Replaces: C04.14 — was: `pageView`'s tabs `Practise` and `Maps`, and `firstState` opening
      on the Practise screen for every text, with its count of cards waiting and `Start`
      Plan: P23 "the Today screen"
- [ ] C05.13 **hold** — C01.5's, C01.13's and C01.15's tests pass with the new code and the new links
      file. To break, one each: put a second `[form]` in one row of `words/links.csv` (Track A, where
      the check appears); put `new Date()` in `today` of `app/schedule.js` (Track C); make `main.js`
      fetch `/words/links.csv` (Track F).
      Plan: P07 "A bad word file cannot merge"
- [ ] C05.14 **new** — `firstState(text)` gives `{ screen: "today", topic: "", message: "",
      progress }` for text `writeProgress` gave and for `null`, and the same with `progress: null`
      and the `problem` for text C04.3 refuses. Red today: it opens on `practise`.
      Test: `C05.14:`
      Replaces: C04.18 — was: `firstState` gives the Practise screen with the progress, or with
      `progress: null` and the problem
      Plan: P18 "progress is never dropped silently"
- [ ] C05.15 **new** — On a `today` state and on a `maps` state with a `problem`, each of `start`,
      `turn`, `knew`, `didNot` and `stop` gives the state back unchanged and calls `save` never;
      `today`, `pairs` and Day 3's `maps` give their screen with `progress: null` and the `problem`
      kept, `today`'s as `{ screen: "today", topic: "", message: "", progress: null, problem }`.
      Without a problem, `{ to: "today" }` gives `{ screen: "today", topic: "", message: "",
      progress }`, from any screen, Today with a topic included, and `today`, `pairs`, `maps` and `group` give no `problem` key. Red today: `act`
      knows no `today`.
      Test: `C05.15:`
      Replaces: C04.16 — was: on a `practise` and a `maps` state with a problem the five presses
      give the state back and never save, `practise` and `maps` keep the problem, and without one
      `maps` and `group` carry no `problem` key
      Plan: P18 "progress is never dropped silently"

## Assumed
- A text field's `change` reaches the page's listener when the field is left, and a `<select>`'s
  when an option is picked, on the phone's browser as on a desktop one. Not run: Track F tries both
  in a desktop browser before its PR, and the week of use on the phone.

## By hand
The maintainer, after the run (`plan.md`, "Course corrections"); the Notes of the close say what
was seen, or that it is still to do.
- Every sentence read as Dutch, that the other form is wrong in it, and that the bracketed form is
  of the `From` word.
- On the phone: finish a session, note Today's numbers, close the page and open it: the same
  numbers, and no card of that session again.
- A week of use, after Day 7 (`plan.md`, "Course corrections").

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in 1 2 3 4 5 6 7 8 9 10 11 12 14 15; do grep -rq "C05\.$i:" tests || { echo "no test is titled C05.$i:"; exit 1; }; done
```

## Notes
- **Which pairs.** The import makes 30 `easy to confuse` links; `plan.md` says 26, the graphs' own
  chapter of pairs. The other four come from lines inside the topics.
- `words/links.csv` is drafted by the session and read by the maintainer. Only `words/words.csv` is
  the maintainer's alone.
- **Differs from the mockup:** the mockup shows the sentence's English under it and a few words on
  each side (`a fact`, `a person, a place`). No column holds either; the word's `English`, its
  `Example` and the pair's `Note` stand there. An `English` column for the sentence would be a plan
  change.
- C05.3's order is so that the right button is not always on one side, without chance, which a test
  could not repeat. `localeCompare` and not `<`, which puts capitals first.
- A pair answered wrong puts its word in box 1, so the pair is ready again only when that word is
  back in box 2: at the earliest the day after, once the word's card is known.
- **Red today of C05.2** holds only until Track A writes the file: the test asserts both halves in
  one, and either fails it.
- **Hand-off** H05.1 → the maintainer: the plan's "Unverified" asks how long the phone's browser keeps
  a site's data, and whether the home screen changes that. Look during the week of use, after Day 7.
- **The spec change before the tracks.** The spec-auditor found 12 things; all are taken but one
  part of the first. It suggested `Replaces: C01.8`; C01.8's text says nothing of what a `Sentence`
  holds, and replacing it would retire its "missing columns read as empty" too, so only its fixture
  row and the expected `sentence` change, and no `Replaces:` is written. Departure from the auditor's advice, recorded here. Its
  recheck found one more thing that had to be fixed and four that should be (D05.12, D05.13, and
  the unsaid inputs of C05.4 and C05.9); all are taken. A third, narrow recheck found nothing that
  had to be fixed and three literals that should be (`progress` in C05.4's `pairs` and `both`
  screens, those two with a `problem`, and `today`'s state with one); they were written as it gave
  them, with `{ to: "today" }` resetting the topic, and no auditor read them after.
- **Defect** D05.1 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C05.1's new check refuses C01.8's fixture (`Ik _ op bed.`), and the spec named neither the test nor its edit.
- **Defect** D05.2 — found: auditor · at: audit · cause: spec · made: Day 04 · catchable: auditor · Opening on Today breaks C04.18's test, which pins `screen: "practise"`; Day 4's Notes said C05.12 replaces C04.14 alone.
- **Defect** D05.3 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No track owned `main.js` or `progress.js`, and no action had a shape or an element, though the field's value, the topic and the form must reach `act` through `main.js`.
- **Defect** D05.4 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No criterion said what the new presses and screens do with a `problem`; the obvious code throws in `session` or saves over the text C04.3 refused.
- **Defect** D05.5 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · By hand, Out of scope and H05.1 waited for the week of use before Phase 2, which the plan's Course corrections moved to after Day 7.
- **Defect** D05.6 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · The open tab of `done`, of the drill and of a `Both can fit` pair was unsaid, and so was the fate of the `practise` screen C04.16 keeps.
- **Defect** D05.7 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · No shape was given for `today()`'s result, the drill's state or the topic's place, and C04.4's and C04.7's tests deep-equal the card and end states.
- **Defect** D05.8 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C05.10 gave the label of one number only, and no criterion put the refusal or the not-saved message on Today.
- **Defect** D05.9 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · C05.13's one break bit C01.13 only, and only from Track A on; C01.5 and C01.15 had none.
- **Defect** D05.10 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · "no `pairView`" missed the private helper of that name in `app/views.js`, and "alphabetical" did not say `<` or `localeCompare`, which differ on capitals.
- **Defect** D05.12 — found: auditor · at: recheck · cause: spec · made: Day 05 · catchable: auditor · The first fix retired C04.14 without its check that `pageView` draws each screen's own view with the day, so a drill drawn as the maps list would pass; C05.12 now holds it.
- **Defect** D05.13 — found: auditor · at: recheck · cause: spec · made: Day 05 · catchable: auditor · The first fix misquoted C04.16 in C05.15's `was:`, left `pairs` and `both` in `act` to no track, and wrote `""` for every topic where `session` takes only `undefined`.
- **Defect** D05.11 — found: auditor · at: audit · cause: spec · made: Day 01 · catchable: auditor · Two of four tracks were likely over 400 lines, with no estimate, and By hand did not check that the bracketed form is of the `From` word.
- **Defect** D05.14 — found: driver reviewer · at: spec-change PR · cause: spec · made: Day 05 · catchable: auditor · The fix for D05.1 changed C01.8's fixture row only and said its assertions stay, but the test deep-equals the parsed link with `sentence: "Ik _ op bed."`, so Track A could not follow it and pass; the expected `sentence` is now named too.
- **Defect** D05.15 — found: driver reviewer · at: spec-change PR · cause: process · made: Day 05 · catchable: self · The PR's body kept "adds 13 Defect lines" after the second commit added D05.14, though its self-check ticks that every number was counted; the main session did not recount the body after the commit.

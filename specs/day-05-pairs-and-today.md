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
- [x] C05.1 **new** — `readLinks` gives each problem of the table for its case, and none for a right
      row or for a pair with neither cell. Red today: it checks neither column.
      Test: `C05.1:`
      Plan: N12 "the right form, marked `[ken]` in the sentence, and `Other`, the wrong one"
      Evidence: `grep -c "C05.1:" tests/links.test.js` (#46); `npm test` (#46); seen red first on `c83fed6`'s code: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#46).
      broken: readLinks never refuses an Other equal to the form (C05.1) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#46)
- [x] C05.2 **new** — In `words/links.csv` every `easy to confuse` link has a `Sentence` or a `Note`,
      and at least one has a `Sentence`. Red today: none has a `Sentence`, and four have neither
      (`bepalen` and `besluiten`, `vreemd` and `gek`, `enige` and `sommige`, `beweren` and
      `bewijzen – bewezen`).
      Test: `C05.2:`
      Plan: N13 "One sentence a pair"
      Evidence: `grep -c "C05.2:" tests/links.test.js` (#46); `npm test` (#46); seen red first on `c83fed6`'s code: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#46).
      broken: a pair in words/links.csv with neither Sentence nor Note (C05.2) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#46)
      broken: words/links.csv with no Sentence at all (C05.2) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#46)
- [x] C05.3 **new** — `pairView(state, data)`, the drill, shows the sentence with `____` where the
      form was, and two buttons, the right form and `Other`, in the order of
      `a.localeCompare(b, "nl")`, each with its word under it. Nothing in the text before the answer
      says which is right: no class, no attribute. Red today: `app/views.js` exports no `pairView`;
      its private helper of that name, which `groupView` uses, is renamed by Track D.
      Test: `C05.3:`
      Plan: N12 "with a gap and two buttons"
      Evidence: `grep -c "C05.3:" tests/pair-views.test.js` (#49); `npm test` (#49); seen red first on `9990b19`'s code: AssertionError [ERR_ASSERTION]: no pairView (#49).
      broken: the drill's choices keep the right form first (C05.3) → AssertionError [ERR_ASSERTION]: the right form is first at pair L (#49)
      broken: the drill's choices sort by < (C05.3) → AssertionError [ERR_ASSERTION]: capitals go first (#49)
      broken: a class marks the right choice (C05.3) → AssertionError [ERR_ASSERTION]: the two choices differ by more than their words (#49)
      broken: the drill shows the sentence without its gap (C05.3) → AssertionError [ERR_ASSERTION]: the sentence has no gap (#49)
- [x] C05.4 **new** — `compare` starts the drill on the pairs `readyPairs` gives, or gives the Pairs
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
      Evidence: `grep -c "C05.4:" tests/drill.test.js` (#47); `npm test` (#47); seen red first on `edd4457`'s code: AssertionError [ERR_ASSERTION]: pairs with a problem keeps the problem (#47).
      broken: a problem lets choose through (C05.4) → AssertionError [ERR_ASSERTION]: Got unwanted exception: choose with a problem does not throw (#47)
      broken: a problem lets nextPair through (C05.4) → AssertionError [ERR_ASSERTION]: nextPair with a problem gives the drill back (#47)
      broken: choose holds the answer when the save is refused (C05.4) → AssertionError [ERR_ASSERTION]: a save that answers false keeps the drill and gives the message (#47)
      broken: compare starts an empty drill when no pair is ready (C05.4) → AssertionError [ERR_ASSERTION]: compare with no pair ready gives the Pairs screen (#47)
      broken: both opens a pair that has a sentence (C05.4) → AssertionError [ERR_ASSERTION]: both gives a pair with a sentence back (#47)
      broken: choose takes the bracketed form untrimmed (C05.4) → AssertionError [ERR_ASSERTION]: the trimmed form of LIG is the right one (#47)
      broken: nextPair moves on before the answer (C05.4) → AssertionError [ERR_ASSERTION]: nextPair before the answer gives the drill back (#47)
      broken: choose takes a second form after the answer (C05.4) → AssertionError [ERR_ASSERTION]: a second form after the answer gives the state back (#47)
- [x] C05.5 **new** — After the answer the drill says `Right: it is ken.` or `Not this one: it is
      ken.`, shows the whole sentence, both words side by side with their `English` and `Example`, and
      the `Note`, and a button `Next` with `data-to="nextPair"`. Red today: no `pairView`.
      Test: `C05.5:`
      Plan: N13 "both words stand side by side with the `Note`"
      Evidence: `grep -c "C05.5:" tests/pair-views.test.js` (#49); `npm test` (#49); seen red first on `9990b19`'s code: AssertionError [ERR_ASSERTION]: no pairView (#49).
      broken: the drill says Right to every answer (C05.5) → AssertionError [ERR_ASSERTION]: a wrong answer is not said (#49)
      broken: the answered drill drops the Note (C05.5) → AssertionError [ERR_ASSERTION]: the note is not shown (#49)
      broken: the answered sentence is not escaped (C05.5) → AssertionError [ERR_ASSERTION]: the sentence is not escaped (#49)
- [x] C05.6 **new** — `pairsView(state, data, day)` lists the ready pairs under `Ready to compare`, as
      text, with `Compare them`, and the pairs without a `Sentence` under `Both can fit`, as buttons;
      `bothView(state, data)` shows C05.5's two words side by side and the `Note`, asks nothing and
      saves nothing. With none ready it says `No pair is ready. A pair is ready when you know both
      words.` and has no `Compare them`. With a `problem` it shows the problem's sentence and no
      list. Red today: no `pairsView`.
      Test: `C05.6:`
      Plan: N13 "is only shown side by side"
      Evidence: `grep -c "C05.6:" tests/pair-views.test.js` (#49); `npm test` (#49); seen red first on `9990b19`'s code: AssertionError [ERR_ASSERTION]: no pairsView (#49).
      broken: Compare them shows with no pair ready (C05.6) → AssertionError [ERR_ASSERTION]: no pair ready is not said (#49)
      broken: Both can fit lists every kind (C05.6) → AssertionError [ERR_ASSERTION]: a pair not easy to confuse is listed (#49)
- [x] C05.7 **new** — `today(data, progress, day, topic)` gives the words due, the new words of today's
      session, the words in each of the five boxes and those not started, the pairs ready, and the
      next group: the first with a word not started, its size and how many of today's new words are
      in it; `null` when every group is started. A word the file has not is in no count. Red today:
      no `today`.
      Test: `C05.7:`
      Plan: P23 "how many words are due, how many are new, how many are in each box"; N14 "the next group, the pairs that are ready"
      Evidence: `grep -c "C05.7:" tests/today.test.js` (#48); `npm test` (#48); seen red first on `4c4d697`'s code: AssertionError [ERR_ASSERTION]: no today (#48).
      broken: today's boxes count a word the file has not (C05.7) → AssertionError [ERR_ASSERTION]: today with the topic "" counts every topic (#48)
      broken: the next group's size counts a word the file has not (C05.7) → AssertionError [ERR_ASSERTION]: today with the topic "" counts every topic (#48)
      broken: the next group is picked by a word the file has not (C05.7) → AssertionError [ERR_ASSERTION]: next is null once every group is started (#48)
- [x] C05.8 **new** — With a topic chosen, the due words, the new ones, the boxes, the next group and the
      session `start` deals from Today are that topic's; the pairs ready are not narrowed. Choosing `All
      topics` undoes it. The choice is not saved, and with a `problem` `chooseTopic` gives the state
      back. Red today: `act` knows no `chooseTopic`.
      Test: `C05.8:`
      Plan: P15 "narrows both to that `Topic`"
      Evidence: `grep -c "C05.8:" tests/today.test.js` (#48); `npm test` (#48); seen red first on `4c4d697`'s code: AssertionError [ERR_ASSERTION]: chooseTopic with a problem gives the state back (#48).
      broken: start ignores the topic of Today (C05.8) → AssertionError [ERR_ASSERTION]: start after chooseTopic Werk deals Werk's words (#48)
      broken: a problem lets chooseTopic through (C05.8) → AssertionError [ERR_ASSERTION]: chooseTopic with a problem gives the state back (#48)
      broken: today ignores the topic (C05.8) → AssertionError [ERR_ASSERTION]: today counts Werk's words (#48)
- [x] C05.9 **new** — `setNewPerDay` saves a whole number from 0 to 50 and refuses `-1`, `51`, `2.5`,
      an empty field and `abc`, with the message `Give a whole number from 0 to 50.` and no call to
      `save`; `setFront` saves `English` or `Dutch`. A saved setting clears the `message`. Both put C04.6's message on Today when it is not
      saved, with the progress unchanged. With a `problem` both give the state back and never call
      `save`. Red today: `act` knows neither.
      Test: `C05.9:`
      Plan: P24 "the setting that turns the card round and the setting for new words a day"
      Evidence: `grep -c "C05.9:" tests/today.test.js` (#48); `npm test` (#48); seen red first on `4c4d697`'s code: AssertionError [ERR_ASSERTION]: setNewPerDay with a problem gives the state back (#48).
      broken: setNewPerDay takes 51 (C05.9) → AssertionError [ERR_ASSERTION]: setNewPerDay "51" gives the message (#48)
      broken: a setting holds the progress when the save is refused (C05.9) → AssertionError [ERR_ASSERTION]: setNewPerDay not stored gives the message (#48)
      broken: a saved setting keeps the message (C05.9) → AssertionError [ERR_ASSERTION]: setNewPerDay 5 clears the message and keeps the topic (#48)
      broken: setFront takes any front (C05.9) → AssertionError [ERR_ASSERTION]: setFront Klingon gives the state back (#48)
      broken: a problem lets the settings through (C05.9) → AssertionError [ERR_ASSERTION]: Got unwanted exception: setNewPerDay with a problem does not throw (#48)
- [x] C05.10 **new** — `todayView(state, data, day)` holds every number of C05.7 with its name:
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
      Evidence: `grep -c "C05.10:" tests/today-views.test.js` (#50); `npm test` (#50); seen red first on `ac780a0`'s code: AssertionError [ERR_ASSERTION]: no todayView (#50).
      broken: Today names every count in the plural (C05.10) → AssertionError [ERR_ASSERTION]: fixture B: no 1 word to repeat (#50)
      broken: Today offers Start repeating with nothing to repeat (C05.10) → AssertionError [ERR_ASSERTION]: fixture B2: holds data-to="start" (#50)
      broken: Today offers Compare them with no pair ready (C05.10) → AssertionError [ERR_ASSERTION]: fixture B2: holds Compare them (#50)
      broken: Today counts every topic whatever is chosen (C05.10) → AssertionError [ERR_ASSERTION]: topic "Huis": no 0 words to repeat (#50)
      broken: Today marks no topic as chosen (C05.10) → AssertionError [ERR_ASSERTION]: topic "": topics (#50)
      broken: Today drops its message (C05.10) → AssertionError [ERR_ASSERTION]: the message is not on Today (#50)
      broken: Today with a problem still offers Start (C04.13) → AssertionError [ERR_ASSERTION]: for not json the page offers Start (#50)
- [x] C05.11 **new** — With `front` `Dutch`, the front holds the word and not its meaning, `Example`,
      `Grammar`, `Notes` or a linked word; the back is that of C04.10. Red today: the front shows the
      meaning whatever the setting.
      Test: `C05.11:`
      Plan: P22 "A setting turns the card round"
      Evidence: `grep -c "C05.11:" tests/cards.test.js` (#50); `npm test` (#50); seen red first on `ac780a0`'s code: AssertionError [ERR_ASSERTION]: the Dutch front shows the meaning (#50).
      broken: the card ignores the Dutch front setting (C05.11) → AssertionError [ERR_ASSERTION]: the Dutch front shows the meaning (#50)
      broken: the Dutch front does not escape the word (C05.11) → AssertionError [ERR_ASSERTION]: the Dutch front does not escape the word (#50)
      broken: the Dutch front drops the message (C05.11) → AssertionError [ERR_ASSERTION]: the Dutch front drops the message (#50)
- [x] C05.12 **new** — The tabs are `Today`, `Maps` and `Pairs`, the open one marked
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
      Evidence: `grep -c "C05.12:" tests/page.test.js` (#51); `npm test` (#51); seen red first on `e7021dc`'s code: AssertionError [ERR_ASSERTION]: the tabs are not Today, Maps and Pairs (#51).
      broken: the end screen marks the Maps tab (C05.12) → AssertionError [ERR_ASSERTION]: on done aria-current is not on Today alone (#51)
      broken: a drill shows the tabs (C05.12) → AssertionError [ERR_ASSERTION]: the pair screen is not the pair alone (#51)
      broken: Today counts a fixed day (C05.12) → AssertionError [ERR_ASSERTION]: the Today screen does not count the word due on that day (#51)
      broken: the both screen draws the maps (C05.12) → AssertionError [ERR_ASSERTION]: on both the page does not end with that screen's view (#51)
- [x] C05.13 **hold** — C01.5's, C01.13's and C01.15's tests pass with the new code and the new links
      file. To break, one each: put a second `[form]` in one row of `words/links.csv` (Track A, where
      the check appears); put `new Date()` in `today` of `app/schedule.js` (Track C); make `main.js`
      fetch `/words/links.csv` (Track F).
      Plan: P07 "A bad word file cannot merge"
      Evidence: `npm test` → `# pass 89`, `# fail 0` on the close's branch: C01.5's, C01.13's and C01.15's tests pass with the new code and `words/links.csv` (#46, #48, #51).
      broken: a second [form] in a row of words/links.csv (C05.13) → AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: (#46)
      broken: today reads the clock (C05.13) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#48)
      broken: main.js fetches the links from the host's root (C05.13) → AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: (#51)
- [x] C05.14 **new** — `firstState(text)` gives `{ screen: "today", topic: "", message: "",
      progress }` for text `writeProgress` gave and for `null`, and the same with `progress: null`
      and the `problem` for text C04.3 refuses. Red today: it opens on `practise`.
      Test: `C05.14:`
      Replaces: C04.18 — was: `firstState` gives the Practise screen with the progress, or with
      `progress: null` and the problem
      Plan: P18 "progress is never dropped silently"
      Evidence: `grep -c "C05.14:" tests/page.test.js` (#51); `npm test` (#51); seen red first on `e7021dc`'s code: AssertionError [ERR_ASSERTION]: firstState of a saved progress does not open on Today with it (#51).
      broken: a saved text opens with no topic (C05.14) → AssertionError [ERR_ASSERTION]: firstState of a saved progress does not open on Today with it (#51)
      broken: a refused text keeps an empty progress (C05.14) → AssertionError [ERR_ASSERTION]: firstState("not json") does not open on Today with the problem (#51)
- [x] C05.15 **new** — On a `today` state and on a `maps` state with a `problem`, each of `start`,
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
      Evidence: `grep -c "C05.15:" tests/act.test.js` (#51); `npm test` (#51); seen red first on `e7021dc`'s code: AssertionError [ERR_ASSERTION]: today does not keep the problem (#51).
      broken: today keeps the topic (C05.15) → AssertionError [ERR_ASSERTION]: from today with a topic the today press does not open Today with no topic (#51)
      broken: today drops the problem (C05.15) → AssertionError [ERR_ASSERTION]: today does not keep the problem (#51)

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
- **The blind relabel of Phase 1** (Days 2 to 5, none relabelled at its own close; `relabel.py
  compare`'s lines are in the closing PR). Agree: Day 2 stage 19, cause 15, made 26 of 26; Day 3 30,
  24, 35 of 35; Day 4 27, 24, 33 of 33; Day 5 42, 39, 44 of 54 (run before D05.55). Every tag is kept, by kind:
  - *Stage, rater `unclear`* (27): the audit's lines say what the spec lacked, not who found it, and
    the blind file strips `found:`; the tags are the audit's.
  - *Stage, `before_merge` against `before_code`* (D04.7, D05.14, D05.15): the driver reviewer found
    them on the open spec-change PR, which `found:` places before the merge; kept.
  - *Cause, `process` against `implementation`* (36): faults in a brief's tests or fixtures, found
    before or beside the code. This repository tags a brief's fault `process`, as the work around the
    code, and the code did what the spec said; kept for all four Days alike, so the counts stay
    comparable. The rater's reading is the other defensible one, and the split is a finding.
  - *Cause, `implementation` against `process`* (blind D2-24, D3-25, D3-33, D4-27, D5-27, D5-33,
    D5-36; on Day 5 D05.28, D05.33, D05.36): code, a test's messages or a brief's edit that moved or
    blurred a recorded break. Kept: each was fixed in the code or the test, not in the record. D04.19
    (`process` against `spec`) is a brief's fixture, kept with the 36.
  - *Changed, in Day 3's Notes:* D03.18 `process` → `spec`: C03.8 as written failed a correct view,
    which `specs/README.md` calls a spec fault ("not meetable as written"); D03.15 `environment` →
    `process`: a seen-red run set up with the default reporter is a run done wrong, as Day 5 tags the
    same fault (D05.27).
  - *Made, `Day 01` against this Day* (D05.1, D05.3 to D05.11): Day 5's spec was written on Day 1
    (`8cc9b9e`, "the seven day specs"), so its audit's faults are Day 1's escapes. Days 2 to 4 tag
    their own audit's faults with their own Day; the rule is read two ways, and Day 6 should pick one
    (H05.5).
- **Hand-off** H05.5 → the maintainer: a fault the audit finds in a Day's spec written on Day 1 is
  tagged `made: Day 01` on Day 5 and `made: Day 0N` on Days 2 to 4. `specs/README.md` ("the day whose
  work holds the defect") allows both; one reading for all Days would make the escapes comparable.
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
- **The close.** The 52 `broken:` lines are copied by `break-lines.py` from `specs/breaks/day-05.json`,
  which the tracks wrote with `break.py --record`; each ends with the PR whose body carries its
  `manifest:` line. C05.13's three breaks run C01.13's, C01.5's and C01.15's tests, as the
  criterion says. Eight PRs, as expected: the spec change #45, the tracks #46 to #51, and this close.
- **C04.13's break on Today stands under C05.10.** Track F (#51) deleted `practiseView`, whose
  problem line Day 4's "a problem still offers Start" searched; it pinned that break at `e7021dc`
  and recorded "Today with a problem still offers Start (C04.13)" in Day 5's manifest. Day 5 has no
  C04.13, and C05.10 is the criterion that says Today with a `problem` shows none of its buttons, so
  its line is there; the command still runs C04.13's test. Track F also pinned Day 4's ten breaks
  under C04.14, C04.16 and C04.18 at `e7021dc` (D05.54), which this close's ticks of C05.12, C05.14
  and C05.15 replace.
- **By hand: not yet seen.** The spec's checks are the maintainer's, after the run, and this unwatched
  session cannot report them: every sentence of `words/links.csv` read as Dutch (#46 lists the 14,
  and names lines 3, 13 and 25 as the weakest), Today's numbers the same after the page is closed and
  opened on the phone, and the week of use after Day 7.
- **Assumed, not run.** No session of this Day had a browser, so the `change` of a text field and of a
  `<select>` reaching the page's listener was tried neither on a desktop nor on the phone (departure
  of #51 from the spec's Assumed). The track-reviewer named a risk for that try: a number typed and a
  button tapped at once fires `change` first, the page is redrawn, and the tap may be lost.
  `app/main.js` is read by no test; its 20 added lines fail nothing when deleted.
- **Departures in the tracks.** #49 put the drill's CSS rules in `index.html`, a file outside In scope
  and Track D's row (D05.46). #51 carries an `Oversized:` line, 481 changed lines, which the spec
  foresaw (the old and new tests are 361 of them), and ran the whole `tests/` once locally (89 pass)
  against CLAUDE.md's "no full local test run". #47 came to 453 lines and was folded to 310 before
  its PR (D05.26).
- **Hand-off** H05.2 → the maintainer: `specs/README.md` ("Evidence at the close") says a break under
  a criterion a later Day replaced needs neither a re-record nor a retirement. CI's replay checks it
  until the close ticks the replacement, so a track that replaces a criterion inside an open Day has
  to retire the old breaks, as #51 did (D05.54). The sentence is the kit's to change.
- **Hand-off** H05.3 → Day 6: no fixture has a word with an empty `Topic`, so dropping the filter that
  keeps `""` out of Today's topics fails no test (D05.48, #50); and `choose` gives the state back
  when the pair left the word file between `compare` and `choose`, which no criterion says (#47).
- **Hand-off** H05.4 → the maintainer: `code-size.py` measures no JavaScript, so the 60-line cap on a
  function is not checked here; C05.10's test is one function of 111 lines (#50).
- **Defect** D05.16 — found: track-reviewer · at: Track A brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief said four files and 20 rows where it listed three and 16, and it gave Prettier the CSV, which it has no parser for.
- **Defect** D05.17 — found: track-reviewer · at: Track A brief · cause: implementation · made: Day 05 · catchable: track-reviewer · Row 90's drafted sentence `Engels is voor hem een [vreemde] taal.` had two right answers, since `gekke` fits too. The row now has a `Note` only.
- **Defect** D05.18 — found: track-reviewer · at: Track A brief · cause: implementation · made: Day 05 · catchable: track-reviewer · Row 19's drafted sentence `Ik [wou] net bellen.` tested singular against plural, not `wou` against `wilde`, and `wilde` fits too. The row keeps its `Note` only.
- **Defect** D05.19 — found: track-reviewer · at: Track A brief · cause: implementation · made: Day 05 · catchable: track-reviewer · Row 73's drafted sentence dropped the comma before `maar` to avoid quoting. The cell is now quoted, with the comma.
- **Defect** D05.20 — found: track-reviewer · at: Track A brief · cause: implementation · made: Day 05 · catchable: track-reviewer · Row 10's `Note` named only `zich realiseren`, while its sentence drills `realiseren` as "make happen". The `Note` now names both.
- **Defect** D05.21 — found: track-reviewer · at: Track A diff · cause: process · made: Day 05 · catchable: track-reviewer · The PR's draft said the 16 pairs without a sentence all keep their `Note`, but line 90 gains one. It also ticked the pre-push and diff-review boxes before either was done.
- **Defect** D05.22 — found: track-reviewer · at: Track A diff · cause: process · made: Day 05 · catchable: track-reviewer · C05.2's second half (at least one `Sentence`) had never been seen failing: the seen-red run and the planned break both failed only its first half. A third break now fails it alone.
- **Defect** D05.23 — found: track-reviewer · at: Track A diff · cause: implementation · made: Day 05 · catchable: track-reviewer · No C05.1 row had a bracket holding only spaces, so removing `.trim()` failed no test. Row 12, `Ik [ ] hem.`, was added.
- **Defect** D05.24 — found: track-reviewer · at: Track B brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's test 4 built its answered drill by hand, so every case in it passed on `main`; the answer is now pressed and checked first.
- **Defect** D05.25 — found: track-reviewer · at: Track B brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's problem test pressed `choose` and `nextPair` on Today, where their own screen checks give the state back, so leaving either out of `PRESSES` failed nothing; they are now pressed on a drill.
- **Defect** D05.26 — found: review · at: Track B diff · cause: process · made: Day 05 · catchable: self · The brief gave no size for the test file. At 378 lines it made the track 453 changed lines, over 400. Folding the six copies of the drill into `drillOf` and putting five cases in one table brought it to 310, with no assertion or break report changed.
- **Defect** D05.28 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 05 · catchable: track-reviewer · Moving `answer`'s `try`/`catch` into `stored()` removed the finds of two of Day 4's recorded C04.6 breaks, so the replay would have failed. `answer` is restored as on `main`.
- **Defect** D05.29 — found: track-reviewer · at: Track B diff · cause: implementation · made: Day 05 · catchable: track-reviewer · `choose`'s screen check could fail no test, since off the drill `chosen` is never `""`. It is dropped.
- **Defect** D05.30 — found: track-reviewer · at: Track B diff · cause: process · made: Day 05 · catchable: self · The PR draft said the Pairs screen lists only `easy to confuse` pairs, which C05.6 does not say; said the seven tests were one per clause; and its "How to run" left out the tests of `go`.
- **Defect** D05.27 — found: review · at: Track B diff · cause: process · made: Day 05 · catchable: self · The brief's seen-red command used Node's default reporter, whose reported line was `# duration_ms` and a number, not the failure; it was run again with `--test-reporter=spec`.
- **Defect** D05.31 — found: track-reviewer · at: Track C brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief said each C05.8 test fails on `main` by `chooseTopic`'s message, but gave the `start` test no message naming it, so nothing checked why that test was red.
- **Defect** D05.32 — found: track-reviewer · at: Track C brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's fixture links did not name the fields `from` and `to` that `readyPairs` and `pairKey` read, so a guessed name would have made `ready` 0.
- **Defect** D05.33 — found: review · at: Track C diff · cause: implementation · made: Day 05 · catchable: self · The three presses added to `PRESSES` made Prettier wrap it over thirteen lines, so two of Track B's recorded breaks no longer found their line. `PRESSES` is restored, and the presses have an array of their own.
- **Defect** D05.34 — found: break on purpose · at: Track C diff · cause: implementation · made: Day 05 · catchable: self · With `TODAY_PRESSES` left out, a setting on a problem threw, and the break reported a stack line of Node's runner, not an assertion. The test now wraps each press in `doesNotThrow`, and the break is split into one for `chooseTopic` and one for the settings.
- **Defect** D05.35 — found: review · at: Track C diff · cause: process · made: Day 05 · catchable: track-reviewer · The brief set the test file at 230 lines for eleven tests that each list several cases. It came to 302, and the track to 390 changed lines against the brief's 300 (the implementer reported 313 lines before shortening the file, after seen-red). Nothing checked the budget before the code.
- **Defect** D05.36 — found: track-reviewer · at: Track C diff · cause: implementation · made: Day 05 · catchable: self · The five `today(...)` assertions had no message, so four of the twelve breaks reported Node's generic deep-equal line, and a replay could not tell which assertion a break reached. Each now names what it checks, and the four breaks are recorded again.
- **Defect** D05.37 — found: track-reviewer · at: Track C diff · cause: process · made: Day 05 · catchable: self · The PR draft said `act` hands the new actions to `go`, "which gives the state back", but `carry` gives a copy, which is the only reason the three problem tests are red on `main`. The second commit's message said "twelve breaks of C05.7–C05.9 and C05.13's clock break" where it meant eleven and one, and the draft did not record that the whole diff was over the brief's 300 lines.
- **Defect** D05.38 — found: track-reviewer · at: Track D brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's C05.6 test asked for the Note inside `<div class="both">`, while its own `sideBySide` writes the Note after the div, so the test as described contradicted the code.
- **Defect** D05.39 — found: track-reviewer · at: Track D brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's C05.3 check replaced each form once, where it occurs twice in a button; it held only because both buttons had the same count.
- **Defect** D05.40 — found: track-reviewer · at: Track D brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's escaping check gave the link but not the state, so without `chosen` the view would not have been the answered one the expected string needs.
- **Defect** D05.41 — found: track-reviewer · at: Track D brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief asked every Dutch text in `lang="nl"` but the verdict `Right: it is ken.` must stay one string; the exception was not stated.
- **Defect** D05.42 — found: track-reviewer · at: Track D diff · cause: process · made: Day 05 · catchable: track-reviewer · The new views repeated three finds of Days 3 and 4's breaks (`${escape(word.example)}`, `word?.example ?`, the `practiseView` problem line), which would no longer have applied.
- **Defect** D05.43 — found: track-reviewer · at: Track D diff · cause: process · made: Day 05 · catchable: track-reviewer · No assertion pinned `localeCompare` over `<`, the spec's Notes' choice: every fixture form was lower case.
- **Defect** D05.44 — found: track-reviewer · at: Track D diff · cause: process · made: Day 05 · catchable: track-reviewer · C05.3's "nothing says which is right" was checked only before the first button and only for two strings, so an attribute naming the form passed.
- **Defect** D05.45 — found: track-reviewer · at: Track D diff · cause: process · made: Day 05 · catchable: track-reviewer · The PR draft's count of changed lines was 316; the diff held 319.
- **Defect** D05.46 — found: review · at: Track D PR · cause: process · made: Day 05 · catchable: track-reviewer · The track added CSS rules to `index.html`, a file outside Day 5's In scope and Track D's row, and recorded it as a departure instead of leaving it out or changing the spec first.
- **Defect** D05.47 — found: track-reviewer · at: Track E diff · cause: process · made: Day 05 · catchable: track-reviewer · The brief asked for the Dutch front's message and escaping but no assertion for them, so deleting `${notice}` or `escape()` from that branch failed no test; C05.11 now checks both.
- **Defect** D05.48 — found: track-reviewer · at: Track E diff · cause: process · made: Day 05 · catchable: track-reviewer · No fixture has a word with an empty topic, so dropping the filter that keeps `""` out of the topic list fails no test; recorded under "Where to look", not fixed, to keep the diff under 400.
- **Defect** D05.49 — found: review · at: Track E PR · cause: process · made: Day 05 · catchable: self · The breaks were recorded before the track-reviewer read the diff, where CLAUDE.md puts its read first; its findings then needed two breaks more.
- **Defect** D05.50 — found: track-reviewer · at: Track F brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief deleted `practiseView` without seeing that Day 4's C04.13 break "a problem still offers Start" searched it; the break is retired and recorded again on Today.
- **Defect** D05.51 — found: track-reviewer · at: Track F brief · cause: process · made: Day 05 · catchable: track-reviewer · The brief's test list left out the test files that call `act` and `firstState` (drill, today, progress, schedule, session, pairs).
- **Defect** D05.52 — found: track-reviewer · at: Track F diff · cause: process · made: Day 05 · catchable: self · The PR draft's `Oversized:` line gave the old and new tests' lengths (200, about 270) as diff lines; the diff's are 147 and 214.
- **Defect** D05.54 — found: CI · at: Track F PR · cause: process · made: Day 05 · catchable: self · I read `specs/README.md`'s "a break under a replaced criterion needs neither" as true during the Day. CI's breaks replay checks them until the close ticks the replacement, so ten Day 4 breaks failed and were then retired.
- **Defect** D05.53 — found: review · at: Track F breaks · cause: process · made: Day 05 · catchable: self · The first "today keeps the topic" break spread the whole state and failed on the group's `name`, not the topic; it was re-recorded to fail at the case with a topic.
- **Defect** D05.55 — found: driver reviewer · at: close · cause: process · made: Day 05 · catchable: self · The close changed D03.15's and D03.18's causes in Day 3's Notes but left Day 3's notebook entry at "spec 6, environment 1"; `close-views.py` was not run again on Day 3, so the notebook disagreed with the Notes and the dashboard.

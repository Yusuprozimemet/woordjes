# Day 05 — The pair drill and the Today screen

**Phase:** 1 · **Depends on:** Day 4 · **Expected PRs:** 6

## Goal
The page opens on Today, which says what waits: words, the next group, the pairs ready to compare. A
pair is drilled with one sentence and two buttons. The app is ready for the maintainer's week of use.

## In scope
- `words/links.csv`: a sentence for each pair that has one right answer, and the check on them.
- `app/schedule.js`: what Today counts; the presses of a pair and of the settings.
- `app/views.js`: Today, the list of pairs, the drill; the card turned round.

## Out of scope
- A second sentence for a pair, typed answers (`plan.md`, "What we are not doing").
- Which Phase 2 day comes first: the maintainer decides after the week of use.

## Tracks

| Track | Owner | Work |
|---|---|---|
| A | | the sentences and their check: C05.1, C05.2 |
| B | | the drill: C05.3–C05.6 |
| C | | what Today counts, and the settings' rules: C05.7–C05.9 |
| D | | the Today screen, the turned card, the tabs: C05.10–C05.13 |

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

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C05.1 **new** — `readLinks` gives each problem of the table for its case, and none for a right
      row or for a pair with neither cell. Red today: it checks neither column.
      Test: `C05.1:`
      Plan: N12 "the right form, marked `[ken]` in the sentence, and `Other`, the wrong one"
- [ ] C05.2 **new** — In `words/links.csv` every `easy to confuse` link has a `Sentence` or a `Note`,
      and at least one has a `Sentence`. Red today: none has a `Sentence`, and four have neither
      (`bepalen` and `besluiten`, `vreemd` and `gek`, `enige` and `sommige`, `beweren` and `bewijzen`).
      Test: `C05.2:`
      Plan: N13 "One sentence a pair"
- [ ] C05.3 **new** — The drill shows the sentence with `____` where the form was, and two buttons, the
      right form and `Other`, in alphabetical order, each with its word under it. Nothing in the text
      before the answer says which is right: no class, no attribute. Red today: no `pairView`.
      Test: `C05.3:`
      Plan: N12 "with a gap and two buttons"
- [ ] C05.4 **new** — An answer calls `save` once with the progress `answerPair` gives, before the
      state holds the answer; when it is not saved the question stays, with C04.6's message. Red
      today: `act` knows no `choose`.
      Test: `C05.4:`
      Plan: N06 "A pair has a box of its own with the same intervals"
- [ ] C05.5 **new** — After the answer the screen says `Right: it is ken.` or `Not this one: it is
      ken.`, shows the whole sentence, both words side by side with their `English` and `Example`, and
      the `Note`; its button leads to the next ready pair, or to the list when none is left. Red
      today: no `pairView`.
      Test: `C05.5:`
      Plan: N13 "both words stand side by side with the `Note`"
- [ ] C05.6 **new** — The Pairs screen lists the ready pairs under `Ready to compare` and the pairs
      without a `Sentence` under `Both can fit`; opening one of the second shows C05.5's two words
      side by side, asks nothing and saves nothing. With none ready it says `No pair is ready. A pair
      is ready when you know both words.` Red today: no `pairsView`.
      Test: `C05.6:`
      Plan: N13 "is only shown side by side"
- [ ] C05.7 **new** — `today(data, progress, day, topic)` gives the words due, the new words of today's
      session, the words in each of the five boxes and those not started, the pairs ready, and the
      next group: the first with a word not started, its size and how many of today's new words are
      in it; none when every group is started. A word the file has not is in no count. Red today: no
      `today`.
      Test: `C05.7:`
      Plan: P23 "how many words are due, how many are new, how many are in each box"; N14 "the next group, the pairs that are ready"
- [ ] C05.8 **new** — With a topic chosen, the due words, the new ones, the boxes, the next group and the
      session started from Today are that topic's; the pairs ready are not narrowed. Choosing `All
      topics` undoes it. The choice is not saved. Red today: `act` knows no `chooseTopic`.
      Test: `C05.8:`
      Plan: P15 "narrows both to that `Topic`"
- [ ] C05.9 **new** — `setNewPerDay` saves a whole number from 0 to 50 and refuses `-1`, `51`, `2.5`,
      an empty field and `abc`, saying `Give a whole number from 0 to 50.`; `setFront` saves `English`
      or `Dutch`. Both use C04.6's message when it is not saved. Red today: `act` knows neither.
      Test: `C05.9:`
      Plan: P24 "the setting that turns the card round and the setting for new words a day"
- [ ] C05.10 **new** — The Today screen holds every number of C05.7 with its name; `Start repeating`,
      left out when nothing is due and nothing is new, and when the saved progress cannot be read
      (C04.13); the next group with a button to its map;
      `Compare them`, left out when no pair is ready; the topics to choose from; and the two settings.
      One due word is `1 word to repeat`. Red today: no `todayView`.
      Test: `C05.10:`
      Plan: P23 "and a topic to narrow the session"
- [ ] C05.11 **new** — With `front` `Dutch`, the front holds the word and not its meaning, `Example`,
      `Grammar`, `Notes` or a linked word; the back is that of C04.10. Red today: the front shows the
      meaning whatever the setting.
      Test: `C05.11:`
      Plan: P22 "A setting turns the card round"
- [ ] C05.12 **new** — The tabs are `Today`, `Maps` and `Pairs`, the open one marked
      `aria-current="page"`, on every screen but a card and a drill; the page opens on `Today`. Red
      today: the tabs are `Practise` and `Maps`.
      Test: `C05.12:`
      Replaces: C04.14 — was: `pageView`'s tabs `Practise` and `Maps`, and `firstState` opening
      on the Practise screen for every text, with its count of cards waiting and `Start`
      Plan: P23 "the Today screen"
- [ ] C05.13 **hold** — C01.5's, C01.13's and C01.15's tests pass with the new code and the new links
      file. To break: put a second `[form]` in one row of `words/links.csv`.
      Plan: P07 "A bad word file cannot merge"

## By hand
The maintainer; the closing PR's Notes say what was seen.
- Before Track A merges: every sentence read as Dutch, and that the other form is wrong in it.
- On the phone, after Track D merges: finish a session, note Today's numbers, close the page and open
  it: the same numbers, and no card of that session again.
- Then a week of use, before Phase 2 (`plan.md`, "Stopping points").

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in $(seq 1 12); do grep -rq "C05\.$i:" tests || { echo "no test is titled C05.$i:"; exit 1; }; done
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
- C05.3's alphabetical order is so that the right button is not always on one side, without chance,
  which a test could not repeat.
- A pair answered wrong puts its word in box 1, so the pair is ready again only when that word is
  back in box 2: at the earliest the day after, once the word's card is known.
- **Red today of C05.2** holds only until Track A writes the file: the test asserts both halves in
  one, and either fails it.
- **Hand-off** H05.1 → the maintainer: the plan's "Unverified" asks how long the phone's browser keeps
  a site's data, and whether the home screen changes that. Look during the week of use, before Day 6.

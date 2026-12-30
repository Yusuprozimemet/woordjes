# Today says when there is nothing to practise

## What changes
Before, `Start repeating` disappeared from Today without a word when the chosen topic had no word to
repeat and none not started. After, the sign says `Nothing to practise in this topic today.` in the
button's place, or `Nothing to practise today.` when no topic is chosen.

## Why
The maintainer chose a topic on 2026-12-30, saw the button go, and could not tell whether that was a fault.

## Acceptance criteria
- [x] S-nothing-in-topic.1 **new** — Where Today leaves out `Start repeating` (C08.7), its sign says
      `Nothing to practise today.`, or `Nothing to practise in this topic today.` when a topic is chosen.
      Where it holds the button, it says neither. Test: `S-nothing-in-topic.1:`
      Red today: `every topic: the sign does not say nothing to practise`.
      broken: the sign says nothing again (S-nothing-in-topic.1) → AssertionError [ERR_ASSERTION]: every topic: the sign does not say nothing to practise
      broken: the sign names no topic (S-nothing-in-topic.1) → AssertionError [ERR_ASSERTION]: a topic: the sign does not say nothing to practise in it
      broken: the sign says it beside the button too (S-nothing-in-topic.1) → AssertionError [ERR_ASSERTION]: topic "": says nothing to practise

## Verify
```bash
node --test tests/today-views.test.js tests/views.test.js
```

## Notes
- When the button is left out does not change: C08.7 stays in force, and needs no `Replaces:` line.
- The end of a session dealt with no card already says `Nothing to practise today.`; only "in this topic" is new.
- **Defect** — found: track-reviewer · cause: process · made: none · catchable: self · no break showed that the test refuses the sentence beside the button; a third break is recorded.
- **Defect** — found: track-reviewer · cause: process · made: none · catchable: self · the draft of the PR lost a backslash in two manifest lines, so they were not valid JSON; they are now what `break-lines.py` prints.

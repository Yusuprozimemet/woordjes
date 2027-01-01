# Back returns to the place you left

## What changes
Before, `Back` drew the maps, the group or the Words list and put the page at its top, so the reader
scrolled again to find the word. After, `Back` returns to the place the list was left at. A page opened
forward and a tab still start at the top.

## Why
The maintainer opened a group far down the maps on 2027-01-01, pressed `Back`, and had to look for it again.

## Acceptance criteria
- [ ] S-back-place.1 **new** — `Back` from a group puts the maps at the place they were left at.
      Test: `S-back-place.1:`
      Red today: `the maps are not where they were left`.
- [ ] S-back-place.2 **new** — `Back` from a word opened from its group puts the group at the place it was
      left at, and `Back` from there puts the maps at theirs. Test: `S-back-place.2:`
      Red today: `the group is not where it was left`.
- [ ] S-back-place.3 **new** — `Back` from a word opened from the Words list puts the list at the place it
      was left at. Test: `S-back-place.3:`
      Red today: `the list is not where it was left`.
- [ ] S-back-place.4 **hold** — A group or a word opened forward starts at the top, and so does the Maps tab,
      pressed on a word's page or a group's. After a tab, `Back` to a group left earlier gives its top.
      Test: `S-back-place.4:`

## Verify
```bash
node --test tests/back-place.test.js tests/notes-page.test.js
```

## Notes
- The places are kept in memory only: a page opened again starts at the top.
- A word of another group, reached by a link, goes `Back` to its own group (as before), at the top.
- The phone's own back gesture is not changed: the app has no history entry for it to return to.
- `app/main.js` stands at 400 lines, its limit: the next change to it must move something out.

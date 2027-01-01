// The places Back returns to: how far each list was scrolled when a page was opened from it. They are
// kept in memory only, by screen, and a group's by its name.
const keyOf = ({ screen, name }) => (screen === "group" ? `group ${name}` : screen);

// Where the page stands after a press that moved it from one state to the next, y being where it stood
// before. Back gives the place left there, or the top; every other press gives the top. The way back
// goes through a group or a word only, so reaching any other screen forgets the places. No Back leads to
// a word, so a word's place is not kept: a Back refused there, its note not saved, gives the top.
export function placeAfter(places, from, to, isBack, y) {
  const place = (isBack && places.get(keyOf(to))) || 0;
  if (to.screen !== "group" && to.screen !== "word") places.clear();
  else if (from.screen !== "word") places.set(keyOf(from), y);
  return place;
}

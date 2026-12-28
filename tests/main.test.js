// The tests that run app/main.js on the faked page of tests/fake-page.js: a session's clock and
// storage (the spec's C09.5), and what a session asks for without a login (C10.1). Each import of
// the module is a fresh one, since a module runs once: the query makes the path new.
import assert from "node:assert/strict";
import { test } from "node:test";
import { drawn, fakeClock, fakePage, pressOn } from "./fake-page.js";

// Runs a session of two cards to its end, on a page at the origin (none when undefined), with the
// module imported under the query. It asks for the four files and nothing else, and keeps one key.
async function sessionAt(t, origin, query) {
  fakeClock(t);
  const { app, map, asked } = fakePage(t, { origin });
  if (origin === undefined) assert.ok(!("location" in globalThis), "the page has no location");
  else assert.equal(globalThis.location.origin, origin, "the page is at the origin");
  await import(`../app/main.js?${query}`);
  await drawn(app, 'data-to="start"', "Today");
  const press = pressOn(app);
  press("start");
  press("turn");
  press("knew");
  press("turn");
  press("knew");
  await drawn(app, "End of the session", "the end of the session");
  assert.deepEqual(
    [...asked].sort(),
    ["progress/progress.json", "words/groups.csv", "words/links.csv", "words/words.csv"],
    "fetch was asked for the four files and nothing else",
  );
  assert.deepEqual([...map.keys()], ["woordjes"], "the storage holds the key woordjes alone");
}

test("C09.5: a press saves the answered word with the moment of the press", async (t) => {
  const clock = fakeClock(t);
  const { app, map } = fakePage(t);
  await import("../app/main.js");
  await drawn(app, 'data-to="start"', "Today");

  const press = pressOn(app);
  const stored = () => JSON.parse(map.get("woordjes"));

  press("start");
  press("turn");
  clock.now = Date.parse("2027-03-01T10:01:30.000Z");
  press("knew");
  const once = stored();
  assert.deepEqual(Object.keys(once.words), ["huis"], "one word is saved");
  assert.equal(
    once.words.huis.at,
    "2027-03-01T10:01:30.000Z",
    "the saved word has the moment of the press",
  );
  const first = once.words.huis;

  clock.now = Date.parse("2027-03-01T10:02:00.000Z");
  press("turn");
  press("didNot");
  const twice = stored();
  assert.ok("boom" in twice.words, "the second word is saved");
  assert.equal(
    twice.words.boom.at,
    "2027-03-01T10:02:00.000Z",
    "the saved word has the moment of the press",
  );
  assert.deepEqual(twice.words.huis, first, "the first word is left as it was");
});

test("C10.1: with no location, a session runs as before and asks for nothing more", async (t) => {
  await sessionAt(t, undefined, "none");
});

test("C10.1: at https://yusuprozimemet.github.io, a session runs as before and asks for nothing more", async (t) => {
  await sessionAt(t, "https://yusuprozimemet.github.io", "github");
});

test("C10.1: at https://woordjes.yusup.dev with no saved login, a session runs as before and asks for nothing more", async (t) => {
  await sessionAt(t, "https://woordjes.yusup.dev", "woordjes");
});

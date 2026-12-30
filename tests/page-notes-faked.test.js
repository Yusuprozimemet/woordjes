// A word's page with the box, on the faked page (the spec's Day 13, C13.8): the page is run as
// tests/notes-page.test.js runs a card, signed in, with the faked storage, fetch and clock of
// tests/fake-page.js and the faked table of tests/fake-table.js. The note's word and text are written
// out here (its id and moment are app/main.js's, from the faked clock), the row's copy must equal the
// storage's, and every wait is a bounded until.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fakeClock,
  fakePage,
  fakeTimer,
  pressOn,
  savedLogin,
  settle,
  until,
  viaTable,
} from "./fake-page.js";
import { fakeTable } from "./fake-table.js";

let opened = 0;

// A page, imported once per call. Its scroll count is the number of window.scrollTo calls.
async function open(t, options = {}) {
  const clock = fakeClock(t);
  fakeTimer(t);
  const page = fakePage(t, options);
  let scrolls = 0;
  globalThis.window.scrollTo = () => {
    scrolls += 1;
  };
  await import(`../app/main.js?page-notes-faked-${(opened += 1)}`);
  await until(() => page.app.innerHTML.includes('data-to="start"'), "the page drew no Today");
  return { ...page, clock, scrolls: () => scrolls };
}

// A press of a button of the page: the page is not asked whether it offers the button first.
function click(app, dataset) {
  app.listeners.click({
    target: {
      closest: (sel) => (sel === "button[data-to]" ? { tagName: "BUTTON", dataset } : null),
    },
  });
}

// What is typed into the new note's field of the page.
function type(app, text) {
  app.listeners.input({
    target: {
      closest: (sel) =>
        sel === 'textarea[data-to="typeNote"]'
          ? { value: text, dataset: { to: "typeNote" } }
          : null,
    },
  });
}

// The notes the storage holds, or none when it holds no progress.
function notesIn(map) {
  return map.has("woordjes") ? JSON.parse(map.get("woordjes")).notes : [];
}

// The word on the back of the card, or "" when no card is turned.
function backWord(app) {
  const found = app.innerHTML.match(/<h2 class="dutch" lang="nl">([^<]*)<\/h2>/);
  return found === null ? "" : found[1];
}

// Whether a value deep-equals another, as a boolean, for a bounded wait.
function equalNow(actual, expected) {
  try {
    assert.deepEqual(actual, expected);
    return true;
  } catch {
    return false;
  }
}

test("C13.8: a note added on a word's page is kept in the storage and the row, shown on the word's card, and the press does not scroll; leaving the page keeps what is typed", async (t) => {
  const table = fakeTable();
  const page = await open(t, {
    origin: "https://woordjes.yusup.dev",
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  const { app, map } = page;
  const beforeMaps = page.scrolls();
  click(app, { to: "maps" });
  click(app, { to: "group", name: "Thuis" });
  assert.ok(app.innerHTML.includes("<h2>Thuis</h2>"), "the group Thuis is not drawn");
  click(app, { to: "word", dutch: "huis" });
  assert.ok(app.innerHTML.includes('data-to="addNote"'), "the word's page has no Add note");
  assert.ok(page.scrolls() > beforeMaps, "Maps, the group and the word did not scroll");

  type(app, "add: serieus");
  const beforeAdd = page.scrolls();
  click(app, { to: "addNote" });
  assert.equal(notesIn(map).length, 1, "the storage holds no note");
  const [note] = notesIn(map);
  assert.equal(note.word, "huis", "the note is not on the page's word");
  assert.equal(note.text, "add: serieus", "the note's text is not what was typed");
  assert.equal(
    JSON.parse(map.get("woordjes-login") ?? "{}").sent,
    false,
    "the login is not saved as not sent before the exchange",
  );
  await until(
    () => equalNow(table.row?.copy?.notes, notesIn(map)),
    "the row does not hold the note",
  );
  assert.equal(page.scrolls(), beforeAdd, "Add note scrolled the page");

  type(app, "nog een");
  app.innerHTML = "kept";
  page.comeBack();
  assert.equal(app.innerHTML, "kept", "coming back to a word's page drew over its field");

  click(app, { to: "words" });
  assert.ok(
    notesIn(map).some((n) => n.text === "nog een"),
    "leaving the page did not save the text that was typed",
  );
  app.innerHTML = "kept";
  page.comeBack();
  assert.notEqual(app.innerHTML, "kept", "the Words screen is not drawn when shown again");

  pressOn(app)("today");
  pressOn(app)("start");
  pressOn(app)("turn");
  assert.equal(backWord(app), "huis", "the first card is not huis");
  assert.ok(
    app.innerHTML.includes('<p class="my-note">add: serieus</p>'),
    "the word's card does not show its note",
  );
  await settle();
});

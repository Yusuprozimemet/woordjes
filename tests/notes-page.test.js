// The page with the box (the spec's Day 12, "The notes, exactly": C12.27 to C12.29). The page is run
// as tests/notes-exchange.test.js runs it: the faked storage, fetch and clock of tests/fake-page.js and
// the faked table of tests/fake-table.js. Every expected note is written out here, but the row's, which
// must equal the storage's, and every wait is a bounded until.
import assert from "node:assert/strict";
import { test } from "node:test";
import { writeProgress } from "../app/progress.js";
import {
  SHEETS,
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

// A page, imported once per call. Its scroll count is the number of window.scrollTo calls. With fakes
// false the clock and the timers of the test's first page stay in place, and clock is undefined.
async function open(t, options = {}, { fakes = true } = {}) {
  const clock = fakes ? fakeClock(t) : undefined;
  if (fakes) fakeTimer(t);
  const page = fakePage(t, options);
  let scrolls = 0;
  globalThis.window.scrollTo = () => {
    scrolls += 1;
  };
  await import(`../app/main.js?notes-page-${(opened += 1)}`);
  await until(() => page.app.innerHTML.includes('data-to="start"'), "the page drew no Today");
  return { ...page, clock, scrolls: () => scrolls };
}

// A press of a button of the box: the page is not asked whether it offers the button first.
function click(app, dataset) {
  app.listeners.click({
    target: {
      closest: (sel) => (sel === "button[data-to]" ? { tagName: "BUTTON", dataset } : null),
    },
  });
}

// What is typed into a textarea of the page: the new note's field, or the field of a note by its id.
function type(app, text, note) {
  app.listeners.input({
    target: {
      closest: (sel) =>
        sel === 'textarea[data-to="typeNote"]'
          ? {
              value: text,
              dataset: note === undefined ? { to: "typeNote" } : { to: "typeNote", note },
            }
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

// The row's note with an id, or undefined.
function rowNote(table, id) {
  return table.row?.copy?.notes?.find((n) => n.id === id);
}

// Whether the row's note with an id is a marker: deleted, and with no text.
function isMarker(table, id) {
  const found = rowNote(table, id);
  return found !== undefined && found.deleted === true && !("text" in found);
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

test("C12.27: a note is typed, added, changed and deleted on a turned card, and the page stays where it is", async (t) => {
  const page = await open(t);
  const { app, map, clock } = page;
  pressOn(app)("start");
  const beforeTurn = page.scrolls();
  pressOn(app)("turn");
  assert.ok(page.scrolls() > beforeTurn, "Turn did not scroll");
  const afterTurn = page.scrolls();

  const drawn = app.innerHTML;
  app.innerHTML = "";
  type(app, "waarom de?");
  assert.equal(app.innerHTML, "", "typing wrote to the page");
  app.innerHTML = drawn;

  click(app, { to: "addNote" });
  assert.equal(notesIn(map).length, 1, "the storage holds no note");
  const [first] = notesIn(map);
  const word = backWord(app);
  assert.equal(first.word, word, "the note is not on the card's word");
  assert.equal(first.text, "waarom de?", "the note's text is not what was typed");
  assert.equal(first.at, "2027-03-01T10:00:00.000Z", "the note's time is not the press's");
  assert.ok(
    first.id.startsWith("2027-03-01T10:00:00.000Z-") &&
      first.id.length > "2027-03-01T10:00:00.000Z".length,
    "the note's id is not the press's moment and a suffix",
  );
  assert.ok(
    app.innerHTML.includes('<p class="my-note">waarom de?</p>'),
    "the page does not draw the note",
  );
  assert.equal(page.scrolls(), afterTurn, "a press of the box scrolled");

  type(app, "nog een");
  click(app, { to: "addNote" });
  assert.equal(notesIn(map).length, 2, "the storage holds no second note");
  const [, second] = notesIn(map);
  assert.notEqual(second.id, first.id, "the two notes have one id");
  assert.equal(page.scrolls(), afterTurn, "a press of the box scrolled");

  clock.now += 60000;
  click(app, { to: "changeNote", note: first.id });
  assert.ok(
    app.innerHTML.includes(`data-note="${first.id}" aria-label="This note"`),
    "the open note is not drawn as its field",
  );
  type(app, "waarom het?", first.id);
  click(app, { to: "saveNote" });
  assert.equal(notesIn(map)[0].text, "waarom het?", "the saved note's text is not the new one");
  assert.equal(
    notesIn(map)[0].at,
    "2027-03-01T10:01:00.000Z",
    "the saved note's time is not the save's",
  );
  assert.equal(page.scrolls(), afterTurn, "a press of the box scrolled");

  click(app, { to: "changeNote", note: second.id });
  click(app, { to: "deleteNote" });
  assert.deepEqual(
    notesIn(map)[1],
    { id: second.id, word, at: "2027-03-01T10:01:00.000Z", deleted: true },
    "the deleted note is not a marker with its id, word and time",
  );
  assert.equal(page.scrolls(), afterTurn, "a press of the box scrolled");

  click(app, { to: "changeNote", note: first.id });
  type(app, "weg", first.id);
  click(app, { to: "cancelNote" });
  assert.equal(notesIn(map)[0].text, "waarom het?", "Cancel changed the note");
  assert.ok(!app.innerHTML.includes('aria-label="This note"'), "Cancel left the note open");
  assert.equal(page.scrolls(), afterTurn, "a press of the box scrolled");
});

test("C12.28: signed in without a connection, a note is kept and sent at the next opening; a change and a deletion are written at the press", async (t) => {
  const first = await open(t, {
    origin: "https://woordjes.yusup.dev",
    stored: { "woordjes-login": savedLogin(true) },
  });
  await until(
    () => first.asked.some((p) => p.startsWith("https://")),
    "the page asked no connection at the start",
  );
  await settle();
  pressOn(first.app)("start");
  pressOn(first.app)("turn");
  type(first.app, "onderweg");
  click(first.app, { to: "addNote" });
  assert.equal(
    JSON.parse(first.map.get("woordjes-login") ?? "{}").sent,
    false,
    "the login is not saved as not sent",
  );
  assert.equal(notesIn(first.map).length, 1, "the storage holds no note");
  await settle();

  const table = fakeTable();
  const second = await open(
    t,
    {
      origin: "https://woordjes.yusup.dev",
      stored: Object.fromEntries(first.map),
      supabase: viaTable(table),
    },
    { fakes: false },
  );
  await until(
    () => equalNow(table.row?.copy?.notes, notesIn(first.map)),
    "the row does not hold the note",
  );
  await until(
    () => JSON.parse(second.map.get("woordjes-login") ?? "{}").sent === true,
    "the login is not sent after the connection",
  );
  pressOn(second.app)("start");
  pressOn(second.app)("turn");
  assert.ok(
    second.app.innerHTML.includes('<p class="my-note">onderweg</p>'),
    "the back does not show the note",
  );
  assert.equal(notesIn(second.map).length, 1, "the page holds no note");
  const [note] = notesIn(second.map);
  click(second.app, { to: "changeNote", note: note.id });
  type(second.app, "anders", note.id);
  click(second.app, { to: "saveNote" });
  await until(() => rowNote(table, note.id)?.text === "anders", "the row does not hold the change");
  click(second.app, { to: "changeNote", note: note.id });
  click(second.app, { to: "deleteNote" });
  await until(() => isMarker(table, note.id), "the row does not hold the deletion");
  await settle();
});

test("C12.29: a note on a word out of the word list is kept through a session, and shown when the row is back", async (t) => {
  const KAT = {
    id: "2027-02-01T09:00:00.000Z-k",
    word: "kat",
    text: "de kat, niet het",
    at: "2027-02-01T09:00:00.000Z",
  };
  const words = SHEETS["words/words.csv"];
  const groups = SHEETS["words/groups.csv"];
  t.after(() => {
    SHEETS["words/words.csv"] = words;
    SHEETS["words/groups.csv"] = groups;
  });
  const first = await open(t, {
    stored: {
      woordjes: writeProgress({
        version: 3,
        words: {},
        pairs: {},
        settings: { newPerDay: 8, front: "English" },
        notes: [KAT],
      }),
    },
  });
  pressOn(first.app)("start");
  pressOn(first.app)("turn");
  type(first.app, "nog iets");
  click(first.app, { to: "addNote" });
  type(first.app, "bij het antwoord");
  pressOn(first.app)("knew");
  pressOn(first.app)("stop");
  assert.deepEqual(
    notesIn(first.map).find((n) => n.id === KAT.id),
    KAT,
    "the first note is not kept as it was",
  );
  await settle();

  SHEETS["words/words.csv"] = `${words}kat,cat,,Noun,Home,,,2026-12-11\n`;
  SHEETS["words/groups.csv"] = `${groups}Thuis,kat\n`;
  const second = await open(t, { stored: Object.fromEntries(first.map) }, { fakes: false });
  pressOn(second.app)("start");
  let word = "";
  for (let i = 0; i < 5 && word !== "kat"; i++) {
    pressOn(second.app)("turn");
    word = backWord(second.app);
    if (word !== "kat") pressOn(second.app)("didNot");
  }
  assert.ok(
    second.app.innerHTML.includes('<p class="my-note">de kat, niet het</p>'),
    "no card shows a note",
  );
  const kept = notesIn(first.map);
  assert.equal(kept.length, 3, "the session did not keep three notes");
  assert.ok(
    kept.some((n) => n.text === "nog iets"),
    "the note added on another card is not saved",
  );
  const answered = kept.find((n) => n.text === "bij het antwoord");
  assert.ok(
    answered?.id.startsWith("2027-03-01T10:00:00.000Z-"),
    "the note typed before the answer does not have the press's id",
  );
});

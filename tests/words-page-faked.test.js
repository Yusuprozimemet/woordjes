// A word opened from a search on the Words screen, on the faked page (the spec's Day 13, C13.12): the
// page is run as tests/page-notes-faked.test.js runs it, with the faked storage, fetch and clock of
// tests/fake-page.js and the faked table of tests/fake-table.js. The word list is the test's own, so
// that the search and the rows are known; every wait is a bounded until.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fakeClock,
  fakePage,
  fakeTimer,
  savedLogin,
  settle,
  until,
  viaTable,
} from "./fake-page.js";
import { fakeTable } from "./fake-table.js";

const WORDS_CSV =
  "Dutch,English,Example,Category,Topic,Grammar,Notes,Learned\n" +
  "ernstig,serious,,Adjective,Health,,,2026-12-11\n" +
  "ernst,seriousness,,Noun,Health,,,2026-12-11\n" +
  "huis,house,,Noun,Home,,,2026-12-11\n" +
  "boom,tree,,Noun,Home,,,2026-12-11\n";

let opened = 0;

// A page, imported once per call. The word list is answered by the test's own sheet; every other
// path goes to the fetch that fakePage installed.
async function open(t, options = {}) {
  fakeClock(t);
  fakeTimer(t);
  const page = fakePage(t, options);
  const sheets = globalThis.fetch;
  globalThis.fetch = async (path, init) =>
    path === "words/words.csv" ? { ok: true, text: async () => WORDS_CSV } : sheets(path, init);
  await import(`../app/main.js?words-page-faked-${(opened += 1)}`);
  await until(() => page.app.innerHTML.includes('data-to="start"'), "the page drew no Today");
  return page;
}

// A press of a button of the page: the page is not asked whether it offers the button first.
function click(app, dataset) {
  app.listeners.click({
    target: {
      closest: (sel) => (sel === "button[data-to]" ? { tagName: "BUTTON", dataset } : null),
    },
  });
}

// What is typed into the search field of the Words screen.
function search(app, text) {
  app.listeners.input({
    target: {
      closest: (sel) =>
        sel === 'input[data-to="search"]' ? { value: text, dataset: { to: "search" } } : null,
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

// Whether a value deep-equals another, as a boolean, for a bounded wait.
function equalNow(actual, expected) {
  try {
    assert.deepEqual(actual, expected);
    return true;
  } catch {
    return false;
  }
}

test("C13.12: on the faked page, a note typed on a word opened from a search is saved when Back returns to the same search", async (t) => {
  const table = fakeTable();
  const { app, map } = await open(t, {
    origin: "https://woordjes.yusup.dev",
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  click(app, { to: "words" });
  search(app, "ernst");

  const button = '<button class="word-open" data-to="word" data-dutch="ernstig">';
  assert.ok(app.innerHTML.includes(button), "the row holds no button to press");
  click(app, { to: "word", dutch: "ernstig" });
  assert.ok(app.innerHTML.includes('data-to="addNote"'), "the word's page has no Add note");

  type(app, "add: serieus");
  click(app, { to: "back" });

  const notes = notesIn(map);
  assert.equal(notes.length, 1, "the storage does not hold exactly one note");
  assert.equal(notes[0].word, "ernstig", "the note is not on the word it was typed on");
  assert.equal(notes[0].text, "add: serieus", "the note's text is not what was typed");

  const fields = app.innerHTML.match(/<input[^>]*>/g) ?? [];
  assert.ok(
    fields.some((tag) => tag.includes('data-to="search"') && tag.includes('value="ernst"')),
    "the search field does not hold ernst",
  );
  const rows = [
    ...app.innerHTML.matchAll(
      /<li class="word-row"><button[^>]*><span class="dutch" lang="nl">([^<]*)</g,
    ),
  ];
  assert.deepEqual(
    rows.map(([, dutch]) => dutch),
    ["ernstig", "ernst"],
    "the rows are not the words the search keeps",
  );

  await until(
    () => equalNow(table.row?.copy?.notes, notesIn(map)),
    "the row does not hold the note",
  );
  await settle();
});

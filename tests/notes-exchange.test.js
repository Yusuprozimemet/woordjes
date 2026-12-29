// What app/sync.js's exchange does with the notes (the spec's Day 12, "The notes, exactly": C12.13 and
// C12.14), run against the faked table in tests/fake-table.js, and what the page does with a note the
// table lacks (C12.16, in the same file). The modules are loaded inside each test, so that on a tree
// without them each test fails by an assertion and not by an import error that prints an absolute path.
// Every expected row, note and list is written out here, never computed with the code under test.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { writeProgress } from "../app/progress.js";
import { fakeClock, fakePage, fakeTimer, savedLogin, until, viaTable } from "./fake-page.js";
import { fakeTable, kinds } from "./fake-table.js";

const LOGIN = { access: "access-1", refresh: "refresh-1" };
const N1 = {
  id: "2027-03-01T09:00:00.000Z-a",
  word: "huis",
  text: "het huis",
  at: "2027-03-01T09:00:00.000Z",
};
const N1LATER = {
  id: "2027-03-01T09:00:00.000Z-a",
  word: "huis",
  text: "het grote huis",
  at: "2027-03-01T10:00:00.000Z",
};
const N1GONE = {
  id: "2027-03-01T09:00:00.000Z-a",
  word: "huis",
  at: "2027-03-01T11:00:00.000Z",
  deleted: true,
};
const N2 = {
  id: "2027-03-01T09:30:00.000Z-b",
  word: "huis",
  text: "een huis",
  at: "2027-03-01T09:30:00.000Z",
};
const M3 = {
  id: "2027-03-01T08:00:00.000Z-c",
  word: "kat",
  at: "2027-03-01T08:00:00.000Z",
  deleted: true,
};
const HUIS = {
  box: 2,
  due: "2027-03-03",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T09:00:00.000Z",
};

async function load() {
  if (!existsSync(new URL("../app/sync.js", import.meta.url))) {
    assert.fail("app/sync.js does not exist");
  }
  return import("../app/sync.js");
}

// Freezes the value and everything in it, so that a change to it throws in strict mode.
function deepFreeze(value) {
  if (typeof value === "object" && value !== null) {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

// A device's progress of version 3, with the words and the notes given.
function device(words, notes) {
  return deepFreeze({
    version: 3,
    words,
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
    notes,
  });
}

// One exchange of the device with the table, with the saved login and no known row.
async function run(progress, table, known = null) {
  const sync = await load();
  assert.equal(typeof sync.exchange, "function", "app/sync.js gives no exchange");
  return sync.exchange({ progress, login: LOGIN, known, ask: table.ask, keep: () => {} });
}

// Asserts the table was asked only the six kinds of request it knows.
function sixOnly(table) {
  assert.equal(table.unknown.length, 0, "every request was one of the six");
}

test("C12.13: a note with no word and no row is written in a first write, with the note", async () => {
  const dev = device({}, [N1]);
  const before = structuredClone(dev);
  const table = fakeTable();
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(
    kinds(table),
    ["fetch", "firstWrite"],
    "with a note and no word, nothing is written",
  );
  assert.deepEqual(
    table.row,
    { rev: 1, copy: { version: 3, words: {}, notes: [N1] } },
    "the copy written lacks the notes",
  );
  assert.equal(got.result, "sent");
  assert.deepEqual(got.words, {}, "the words");
  assert.deepEqual(got.notes, [N1], "the notes");
  assert.deepEqual(got.known, { rev: 1, words: {}, notes: [N1] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a marker with no word and no row is written in a first write, as a note", async () => {
  const dev = device({}, [M3]);
  const before = structuredClone(dev);
  const table = fakeTable();
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(
    kinds(table),
    ["fetch", "firstWrite"],
    "with a note and no word, nothing is written",
  );
  assert.deepEqual(
    table.row,
    { rev: 1, copy: { version: 3, words: {}, notes: [M3] } },
    "the copy written lacks the notes",
  );
  assert.equal(got.result, "sent");
  assert.deepEqual(got.notes, [M3], "the notes");
  assert.deepEqual(got.known, { rev: 1, words: {}, notes: [M3] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a row of version 2 is read, and a note the device has is written at the next revision", async () => {
  const dev = device({ huis: HUIS }, [N1]);
  const before = structuredClone(dev);
  const table = fakeTable({ row: { rev: 3, copy: { version: 2, words: { huis: HUIS } } } });
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "nextWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    { rev: 4, copy: { version: 3, words: { huis: HUIS }, notes: [N1] } },
    "the copy written lacks the notes",
  );
  assert.deepEqual(got.known, { rev: 4, words: { huis: HUIS }, notes: [N1] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a note the row lacks is written beside the row's, in id order", async () => {
  const dev = device({ huis: HUIS }, [N1]);
  const before = structuredClone(dev);
  const table = fakeTable({
    row: { rev: 3, copy: { version: 3, words: { huis: HUIS }, notes: [N2] } },
  });
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "nextWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    { rev: 4, copy: { version: 3, words: { huis: HUIS }, notes: [N1, N2] } },
    "the copy written lacks the notes",
  );
  assert.deepEqual(got.notes, [N1, N2], "the notes");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a marker the row lacks is written beside the note of the device, in id order", async () => {
  const dev = device({ huis: HUIS }, [N1]);
  const before = structuredClone(dev);
  const table = fakeTable({
    row: { rev: 3, copy: { version: 3, words: { huis: HUIS }, notes: [M3] } },
  });
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "nextWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    { rev: 4, copy: { version: 3, words: { huis: HUIS }, notes: [M3, N1] } },
    "the copy written lacks the notes",
  );
  assert.deepEqual(got.notes, [M3, N1], "the notes");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a later change of the device's note is written, and the row's older one is not kept", async () => {
  const dev = device({ huis: HUIS }, [N1LATER]);
  const before = structuredClone(dev);
  const known = { rev: 3, words: { huis: HUIS }, notes: [N1] };
  const table = fakeTable({
    row: { rev: 3, copy: { version: 3, words: { huis: HUIS }, notes: [N1] } },
  });
  const got = await run(dev, table, known);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["nextWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    { rev: 4, copy: { version: 3, words: { huis: HUIS }, notes: [N1LATER] } },
    "the copy written lacks the notes",
  );
  assert.deepEqual(got.known, { rev: 4, words: { huis: HUIS }, notes: [N1LATER] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a deletion the device has is written, and it has no text", async () => {
  const dev = device({ huis: HUIS }, [N1GONE]);
  const before = structuredClone(dev);
  const table = fakeTable({
    row: { rev: 3, copy: { version: 3, words: { huis: HUIS }, notes: [N1] } },
  });
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "nextWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    { rev: 4, copy: { version: 3, words: { huis: HUIS }, notes: [N1GONE] } },
    "the copy written lacks the notes",
  );
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: the same notes in another order are not written, and the row is kept as it is", async () => {
  const dev = device({ huis: HUIS }, [N1, N2]);
  const before = structuredClone(dev);
  const row = { rev: 3, copy: { version: 3, words: { huis: HUIS }, notes: [N2, N1] } };
  const table = fakeTable({ row });
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(got.notes, [N1, N2], "the notes");
  assert.deepEqual(table.row, row, "the row in the table");
  assert.deepEqual(got.known, { rev: 3, words: { huis: HUIS }, notes: [N2, N1] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.13: a row of version 2 with no note on either side is not written", async () => {
  const dev = device({ huis: HUIS }, []);
  const before = structuredClone(dev);
  const row = { rev: 3, copy: { version: 2, words: { huis: HUIS } } };
  const table = fakeTable({ row });
  const got = await run(dev, table);
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(table.row, row, "the row in the table");
  assert.deepEqual(got.known, { rev: 3, words: { huis: HUIS }, notes: [] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

test("C12.14: a copy of version 3 is read, and the exchange sends with its notes", async () => {
  const dev = device({ huis: HUIS }, [N1]);
  const before = structuredClone(dev);
  const row = { rev: 2, copy: { version: 3, words: { huis: HUIS }, notes: [N1] } };
  const table = fakeTable({ row });
  const got = await run(dev, table);
  sixOnly(table);
  assert.equal(got.result, "sent", "a copy of version 3 is read: the exchange did not send");
  assert.deepEqual(kinds(table), ["fetch"], "the requests asked");
  assert.deepEqual(table.row, row, "the row in the table");
  assert.deepEqual(got.known, { rev: 2, words: { huis: HUIS }, notes: [N1] }, "the known row");
  assert.deepEqual(dev, before, "the device is unchanged");
});

// Opens the page at the origin on a new import of main.js, with the storage and the fake timer in place.
let opened = 0;
async function open(t, options) {
  fakeClock(t);
  fakeTimer(t);
  const page = fakePage(t, { origin: "https://woordjes.yusup.dev", ...options });
  await import(`../app/main.js?notes-exchange-${(opened += 1)}`);
  return page;
}

// The notes the storage holds for the progress, or undefined when it holds none.
function storedNotes(map) {
  return map.has("woordjes") ? JSON.parse(map.get("woordjes")).notes : undefined;
}

test("C12.16: a page with a note the table lacks writes both notes to the row and sends the login", async (t) => {
  const entry = {
    box: 2,
    due: "2027-03-02",
    misses: 0,
    started: "2027-02-01",
    at: "2027-02-28T10:00:00.000Z",
  };
  const table = fakeTable({
    row: { rev: 1, copy: { version: 3, words: { huis: entry }, notes: [N2] } },
  });
  const page = await open(t, {
    stored: {
      "woordjes-login": savedLogin(false),
      woordjes: writeProgress({
        version: 3,
        words: { huis: entry },
        pairs: {},
        settings: { newPerDay: 8, front: "English" },
        notes: [N1],
      }),
    },
    supabase: viaTable(table),
  });
  await until(
    () => JSON.stringify(table.row?.copy?.notes) === JSON.stringify([N1, N2]),
    "nothing is written: the row's copy does not hold both notes",
  );
  await until(
    () => JSON.stringify(storedNotes(page.map)) === JSON.stringify([N1, N2]),
    "the storage does not hold both notes",
  );
  await until(
    () =>
      page.map.has("woordjes-login") && JSON.parse(page.map.get("woordjes-login")).sent === true,
    "the login is not sent",
  );
});

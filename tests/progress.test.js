// What app/progress.js does with the saved text (the spec's "The saved text and the presses,
// exactly", C04.1 to C04.3), and C09.1: progress saved before Day 9 is read whole.
// The module is loaded inside each test, so that on a tree without it each test fails by an
// assertion and not by an import error that prints an absolute path.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

async function load() {
  if (!existsSync(new URL("../app/progress.js", import.meta.url))) {
    assert.fail("app/progress.js does not exist");
  }
  return import("../app/progress.js");
}

// A fresh copy of a saved progress with two words, a pair and changed settings.
function good() {
  return {
    version: 1,
    words: {
      huis: { box: 2, due: "2027-01-03", misses: 1, started: "2026-12-20" },
      boom: { box: 5, due: "2027-02-01", misses: 0, started: "2026-11-01" },
    },
    pairs: { '["af","of"]': { box: 1, due: "2026-12-28", misses: 2 } },
    settings: { newPerDay: 5, front: "Dutch" },
  };
}

const cannotRead = "The saved progress cannot be read.";
const newer = "This progress was saved by a newer version of the page.";

// Each case is a name, a text and the problem it must give.
const cases = [
  ["not json", "not json", cannotRead],
  ["an array", "[]", cannotRead],
  ["a number", "5", cannotRead],
  ["a string", '"x"', cannotRead],
  ["null", "null", cannotRead],
  ["no version", JSON.stringify({ ...good(), version: undefined }), cannotRead],
  ["version as a string", JSON.stringify({ ...good(), version: "1" }), cannotRead],
  [
    "a word's box 9",
    JSON.stringify({
      ...good(),
      words: { ...good().words, huis: { ...good().words.huis, box: 9 } },
    }),
    cannotRead,
  ],
  [
    "a word's box 0",
    JSON.stringify({
      ...good(),
      words: { ...good().words, huis: { ...good().words.huis, box: 0 } },
    }),
    cannotRead,
  ],
  [
    "a word's due tomorrow",
    JSON.stringify({
      ...good(),
      words: { ...good().words, huis: { ...good().words.huis, due: "tomorrow" } },
    }),
    cannotRead,
  ],
  [
    "the pair's box 9",
    JSON.stringify({
      ...good(),
      pairs: { '["af","of"]': { box: 9, due: "2026-12-28", misses: 2 } },
    }),
    cannotRead,
  ],
  ["words as an array", JSON.stringify({ ...good(), words: [] }), cannotRead],
  ["words null", JSON.stringify({ ...good(), words: null }), cannotRead],
  [
    "no settings",
    JSON.stringify({ version: 1, words: good().words, pairs: good().pairs }),
    cannotRead,
  ],
  ["settings 5", JSON.stringify({ ...good(), settings: 5 }), cannotRead],
  ["settings null", JSON.stringify({ ...good(), settings: null }), cannotRead],
  [
    "settings without newPerDay",
    JSON.stringify({ ...good(), settings: { front: "Dutch" } }),
    cannotRead,
  ],
  ["pairs null", JSON.stringify({ ...good(), pairs: null }), cannotRead],
  [
    "a word as the number 5",
    JSON.stringify({ ...good(), words: { ...good().words, huis: 5 } }),
    cannotRead,
  ],
  [
    "the pair's due tomorrow",
    JSON.stringify({ ...good(), pairs: { '["af","of"]': { box: 1, due: "tomorrow", misses: 2 } } }),
    cannotRead,
  ],
  [
    "a word's box 2.5",
    JSON.stringify({
      ...good(),
      words: { ...good().words, huis: { ...good().words.huis, box: 2.5 } },
    }),
    cannotRead,
  ],
  [
    "newPerDay 2.5",
    JSON.stringify({ ...good(), settings: { newPerDay: 2.5, front: "Dutch" } }),
    cannotRead,
  ],
  ["pairs an array", JSON.stringify({ ...good(), pairs: [] }), cannotRead],
  [
    "a word null",
    JSON.stringify({ ...good(), words: { ...good().words, huis: null } }),
    cannotRead,
  ],
  [
    "a word's due in a list",
    JSON.stringify({
      ...good(),
      words: { ...good().words, huis: { ...good().words.huis, due: ["2027-01-03"] } },
    }),
    cannotRead,
  ],
  ["version as the string 2", JSON.stringify({ ...good(), version: "2" }), cannotRead],
  ["version 2", JSON.stringify({ ...good(), version: 2 }), newer],
  ["version 3", JSON.stringify({ ...good(), version: 3 }), newer],
];

test("C04.1: readProgress(null) gives version 1, no words, no pairs, newPerDay 8 and front English", async () => {
  const { readProgress } = await load();
  const first = readProgress(null);
  assert.deepEqual(
    first,
    {
      progress: { version: 1, words: {}, pairs: {}, settings: { newPerDay: 8, front: "English" } },
    },
    "readProgress(null) gives the first progress",
  );
  first.progress.words.x = 1;
  const second = readProgress(null);
  assert.deepEqual(
    second.progress.words,
    {},
    "a changed first result does not change the next call",
  );
});

test("C04.2: progress with two words, a pair and changed settings comes back equal through writeProgress and readProgress", async () => {
  const { readProgress, writeProgress } = await load();
  const progress = good();
  const text = writeProgress(progress);
  assert.ok(text.includes('"version":1'), "writeProgress writes version 1");
  assert.deepEqual(readProgress(text), { progress }, "the text reads back as the same progress");
});

test("C04.3: text that cannot be read, or of a newer version, gives a problem and no progress", async () => {
  const { readProgress } = await load();
  assert.equal(cases.length, 28, "the table holds the 28 cases");
  for (const [name, text, problem] of cases) {
    assert.deepEqual(readProgress(text), { problem }, `${name}: gives the problem and no progress`);
  }
  const extra = { ...good(), note: "x" };
  extra.words = { ...extra.words, huis: { ...extra.words.huis, seen: 3 } };
  extra.settings = { ...extra.settings, topic: "Wonen" };
  assert.deepEqual(
    readProgress(JSON.stringify(extra)),
    { progress: extra },
    "fields the check does not name are kept unchanged",
  );
});

// The four fields of a word that every version of the page keeps; a field added later is not compared.
function fourFields(word) {
  return { box: word.box, due: word.due, misses: word.misses, started: word.started };
}

// The text the phone held before Day 9, written out: version 1, a word in each box, one pair,
// newPerDay 5 and front Dutch. The pair's key is the JSON text of the sorted pair.
const SAVED_BEFORE_DAY_9 =
  '{"version":1,"words":{"een":{"box":1,"due":"2026-12-28","misses":0,"started":"2026-12-20"},"twee":{"box":2,"due":"2027-01-02","misses":1,"started":"2026-12-21"},"drie":{"box":3,"due":"2027-01-07","misses":2,"started":"2026-12-22"},"vier":{"box":4,"due":"2027-01-11","misses":3,"started":"2026-12-23"},"vijf":{"box":5,"due":"2027-01-27","misses":4,"started":"2026-12-24"}},"pairs":{"[\\"een\\",\\"twee\\"]":{"box":2,"due":"2027-01-02","misses":1}},"settings":{"newPerDay":5,"front":"Dutch"}}';

test("C09.1: progress saved before Day 9 is read whole, and an answer keeps the pair, newPerDay and the other words", async () => {
  const { firstState, writeProgress } = await load();
  const { act, today } = await import("../app/schedule.js");
  const DAY = "2026-12-28";
  const first = firstState(SAVED_BEFORE_DAY_9);
  assert.equal(first.problem, undefined, "the text saved before Day 9 is read with no problem");
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(first.progress.words).map(([dutch, word]) => [dutch, fourFields(word)]),
    ),
    {
      een: { box: 1, due: "2026-12-28", misses: 0, started: "2026-12-20" },
      twee: { box: 2, due: "2027-01-02", misses: 1, started: "2026-12-21" },
      drie: { box: 3, due: "2027-01-07", misses: 2, started: "2026-12-22" },
      vier: { box: 4, due: "2027-01-11", misses: 3, started: "2026-12-23" },
      vijf: { box: 5, due: "2027-01-27", misses: 4, started: "2026-12-24" },
    },
    "every word keeps its box, due day, misses and started",
  );
  const data = {
    words: ["een", "twee", "drie", "vier", "vijf"].map((dutch) => ({
      dutch,
      english: dutch,
      topic: "T",
      learned: "",
    })),
    groups: [],
    links: [],
  };
  assert.deepEqual(
    today(data, first.progress, DAY).boxes,
    [1, 1, 1, 1, 1],
    "Today counts one word in each box",
  );
  const saves = [];
  const save = (progress) => {
    saves.push(progress);
    return true;
  };
  const started = act(first, { to: "start" }, data, DAY, save);
  assert.deepEqual(started.cards, ["een"], "the session holds only een, the word due today");
  const answered = act(
    act(started, { to: "turn" }, data, DAY, save),
    { to: "knew" },
    data,
    DAY,
    save,
  );
  assert.ok(answered, "the answer gives a state");
  assert.equal(saves.length, 1, "one answer is saved once");
  const written = JSON.parse(writeProgress(saves[0]));
  assert.deepEqual(
    written.pairs,
    { '["een","twee"]': { box: 2, due: "2027-01-02", misses: 1 } },
    "the saved text still holds the pair as it was",
  );
  assert.ok(written.settings, "the saved text still holds the settings");
  assert.equal(written.settings.newPerDay, 5, "newPerDay is still 5");
  assert.ok(written.words, "the saved text still holds the words");
  assert.deepEqual(
    fourFields(written.words.twee),
    { box: 2, due: "2027-01-02", misses: 1, started: "2026-12-21" },
    "twee is kept as it was",
  );
  assert.deepEqual(
    fourFields(written.words.drie),
    { box: 3, due: "2027-01-07", misses: 2, started: "2026-12-22" },
    "drie is kept as it was",
  );
  assert.deepEqual(
    fourFields(written.words.vier),
    { box: 4, due: "2027-01-11", misses: 3, started: "2026-12-23" },
    "vier is kept as it was",
  );
  assert.deepEqual(
    fourFields(written.words.vijf),
    { box: 5, due: "2027-01-27", misses: 4, started: "2026-12-24" },
    "vijf is kept as it was",
  );
  assert.ok("een" in written.words, "the saved text holds een");
  assert.equal(written.words.een.box, 2, "een moved from box 1 to box 2 on its answer");
});

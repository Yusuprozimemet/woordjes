// What app/progress.js does with the saved text (the spec's "The saved text and the presses,
// exactly", and "The saved format, version 3": C12.3 to C12.6), and C09.1: progress saved before
// Day 9 is read whole.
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

// A fresh copy of a saved progress of version 2, with two words that have a moment, a pair and
// changed settings.
function good() {
  return {
    version: 2,
    words: {
      huis: {
        box: 2,
        due: "2027-01-03",
        misses: 1,
        started: "2026-12-20",
        at: "2027-01-01T09:30:00.000Z",
      },
      boom: {
        box: 5,
        due: "2027-02-01",
        misses: 0,
        started: "2026-11-01",
        at: "2027-01-02T18:00:00.000Z",
      },
    },
    pairs: { '["af","of"]': { box: 1, due: "2026-12-28", misses: 2 } },
    settings: { newPerDay: 5, front: "Dutch" },
  };
}

// A fresh copy of a saved progress of version 3: the progress of good(), with three notes, a text
// note, a second text note and a deleted marker, the marker on a word that has no entry in words.
function goodV3() {
  return {
    ...good(),
    version: 3,
    notes: [
      {
        id: "2027-01-01T09:31:00.000Z-a1",
        word: "huis",
        text: "het huis is groot",
        at: "2027-01-01T09:31:00.000Z",
      },
      {
        id: "2027-01-02T18:01:00.000Z-b2",
        word: "boom",
        text: "een boom",
        at: "2027-01-02T18:01:00.000Z",
      },
      {
        id: "2027-01-03T10:00:00.000Z-c3",
        word: "kat",
        at: "2027-01-03T10:00:00.000Z",
        deleted: true,
      },
    ],
  };
}

// The same progress as version 1, whose words have no moment.
function goodV1() {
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

// The texts that are not an object of any version, each a name, a text and the problem it gives.
const literals = [
  ["not json", "not json", cannotRead],
  ["an array", "[]", cannotRead],
  ["a number", "5", cannotRead],
  ["a string", '"x"', cannotRead],
  ["null", "null", cannotRead],
];

// The progress with the fields given changed on its word huis.
const withHuis = (base, changes) => ({
  ...base,
  words: { ...base.words, huis: { ...base.words.huis, ...changes } },
});

// The texts made from a progress, each a name, a text and the problem it must give. They are
// tried from version 2 and from version 1, so each rule is held to both versions.
function casesFrom(base) {
  return [
    ["no version", JSON.stringify({ ...base, version: undefined }), cannotRead],
    ["version as a string", JSON.stringify({ ...base, version: "1" }), cannotRead],
    ["a word's box 9", JSON.stringify(withHuis(base, { box: 9 })), cannotRead],
    ["a word's box 0", JSON.stringify(withHuis(base, { box: 0 })), cannotRead],
    ["a word's due tomorrow", JSON.stringify(withHuis(base, { due: "tomorrow" })), cannotRead],
    [
      "the pair's box 9",
      JSON.stringify({
        ...base,
        pairs: { '["af","of"]': { box: 9, due: "2026-12-28", misses: 2 } },
      }),
      cannotRead,
    ],
    ["words as an array", JSON.stringify({ ...base, words: [] }), cannotRead],
    ["words null", JSON.stringify({ ...base, words: null }), cannotRead],
    [
      "no settings",
      JSON.stringify({ version: base.version, words: base.words, pairs: base.pairs }),
      cannotRead,
    ],
    ["settings 5", JSON.stringify({ ...base, settings: 5 }), cannotRead],
    ["settings null", JSON.stringify({ ...base, settings: null }), cannotRead],
    [
      "settings without newPerDay",
      JSON.stringify({ ...base, settings: { front: "Dutch" } }),
      cannotRead,
    ],
    ["pairs null", JSON.stringify({ ...base, pairs: null }), cannotRead],
    [
      "a word as the number 5",
      JSON.stringify({ ...base, words: { ...base.words, huis: 5 } }),
      cannotRead,
    ],
    [
      "the pair's due tomorrow",
      JSON.stringify({ ...base, pairs: { '["af","of"]': { box: 1, due: "tomorrow", misses: 2 } } }),
      cannotRead,
    ],
    ["a word's box 2.5", JSON.stringify(withHuis(base, { box: 2.5 })), cannotRead],
    [
      "newPerDay 2.5",
      JSON.stringify({ ...base, settings: { newPerDay: 2.5, front: "Dutch" } }),
      cannotRead,
    ],
    ["pairs an array", JSON.stringify({ ...base, pairs: [] }), cannotRead],
    ["a word null", JSON.stringify({ ...base, words: { ...base.words, huis: null } }), cannotRead],
    ["a word's due in a list", JSON.stringify(withHuis(base, { due: ["2027-01-03"] })), cannotRead],
    ["version as the string 2", JSON.stringify({ ...base, version: "2" }), cannotRead],
    ["version 4", JSON.stringify({ ...base, version: 4 }), newer],
    ["a word's at null", JSON.stringify(withHuis(base, { at: null })), cannotRead],
    ["a word's at 5", JSON.stringify(withHuis(base, { at: 5 })), cannotRead],
    ["a word's at empty", JSON.stringify(withHuis(base, { at: "" })), cannotRead],
    ["a word's at a day", JSON.stringify(withHuis(base, { at: "2027-03-01" })), cannotRead],
    [
      "a word's at without milliseconds or offset",
      JSON.stringify(withHuis(base, { at: "2027-03-01T10:00:00Z" })),
      cannotRead,
    ],
    [
      "a word's at with an offset",
      JSON.stringify(withHuis(base, { at: "2027-03-01T10:00:00.000+01:00" })),
      cannotRead,
    ],
  ];
}

// The texts made from a progress whose notes are not a list of notes. A note is the first of the
// base's notes, or the note below when the base has none.
function noteCasesFrom(base) {
  const note = Object.hasOwn(base, "notes")
    ? base.notes[0]
    : { id: "n1", word: "huis", text: "x", at: "2027-01-01T09:31:00.000Z" };
  const withNotes = (notes) => JSON.stringify({ ...base, notes });
  const one = (changes) => withNotes([{ ...note, ...changes }]);
  const without = (field, changes = {}) => {
    const rest = { ...note, ...changes };
    delete rest[field];
    return rest;
  };
  return [
    ["notes null", withNotes(null), cannotRead],
    ["notes {}", withNotes({}), cannotRead],
    ['notes "x"', withNotes("x"), cannotRead],
    ["a list holding null", withNotes([null]), cannotRead],
    ["a note with no id", withNotes([without("id")]), cannotRead],
    ['id ""', one({ id: "" }), cannotRead],
    ["id 5", one({ id: 5 }), cannotRead],
    ["no word", withNotes([without("word")]), cannotRead],
    ['word ""', one({ word: "" }), cannotRead],
    ["no at", withNotes([without("at")]), cannotRead],
    ["at 2027-03-01", one({ at: "2027-03-01" }), cannotRead],
    ["neither text nor deleted", withNotes([without("text")]), cannotRead],
    ['text ""', one({ text: "" }), cannotRead],
    ["text 5", one({ text: 5 }), cannotRead],
    ["a text and deleted true", one({ deleted: true }), cannotRead],
    ["deleted false and no text", withNotes([without("text", { deleted: false })]), cannotRead],
    ['deleted "yes" and no text', withNotes([without("text", { deleted: "yes" })]), cannotRead],
    ["two notes with one id", withNotes([note, { ...note, text: "y" }]), cannotRead],
  ];
}

// Each case is tried with its name and the version of the progress it was made from.
const table = [
  ...literals,
  ...casesFrom(good()).map(([name, text, problem]) => [`${name} from version 2`, text, problem]),
  ...casesFrom(goodV1()).map(([name, text, problem]) => [`${name} from version 1`, text, problem]),
  ...noteCasesFrom(good()).map(([name, text, problem]) => [
    `${name} from version 2`,
    text,
    problem,
  ]),
  ...noteCasesFrom(goodV3()).map(([name, text, problem]) => [
    `${name} from version 3`,
    text,
    problem,
  ]),
];

test("C12.3: readProgress(null) gives version 3, no words, no pairs, newPerDay 8, front English and no notes, new at each call", async () => {
  const { readProgress } = await load();
  const first = readProgress(null);
  assert.deepEqual(
    first,
    {
      progress: {
        version: 3,
        words: {},
        pairs: {},
        settings: { newPerDay: 8, front: "English" },
        notes: [],
      },
    },
    "readProgress(null) gives the first progress",
  );
  first.progress.words.x = 1;
  first.progress.notes.push(1);
  const second = readProgress(null);
  assert.deepEqual(
    second.progress.words,
    {},
    "a changed first result does not change the next call",
  );
  assert.deepEqual(second.progress.notes, [], "a changed first list does not change the next call");
  assert.notEqual(first.progress.notes, second.progress.notes, "each call gives a new list");
});

test("C12.4: progress of version 3 with two words, a pair, changed settings and three notes comes back equal through writeProgress and readProgress, and the text holds version 3", async () => {
  const { readProgress, writeProgress } = await load();
  const progress = goodV3();
  const text = writeProgress(progress);
  assert.ok(text.includes('"version":3'), "writeProgress writes version 3");
  assert.deepEqual(readProgress(text), { progress }, "the text reads back as the same progress");
  assert.ok(
    writeProgress({ ...goodV3(), version: 2 }).includes('"version":3'),
    "writeProgress of a progress of version 2 writes version 3",
  );
  const noNotes = { ...good(), version: 3 };
  const noNotesText = writeProgress(noNotes);
  assert.equal(
    noNotesText.includes('"notes"'),
    false,
    "a progress without notes is written without them",
  );
  assert.deepEqual(
    readProgress(noNotesText),
    { progress: { ...noNotes, notes: [] } },
    "a text without notes is read with an empty list",
  );
});

test("C12.6: text that cannot be read, of a newer version, or with notes that are not a list of notes, gives a problem and no progress", async () => {
  const { readProgress } = await load();
  assert.equal(table.length, 97, "the table holds the 97 cases");
  for (const [name, text, problem] of table) {
    assert.deepEqual(readProgress(text), { problem }, `${name}: gives the problem and no progress`);
  }
  const extra = goodV3();
  extra.note = "x";
  extra.words = { ...extra.words, huis: { ...extra.words.huis, seen: 3 } };
  extra.settings = { ...extra.settings, topic: "Wonen" };
  extra.notes[0].colour = "red";
  assert.deepEqual(
    readProgress(JSON.stringify(extra)),
    { progress: extra },
    "fields the check does not name are kept unchanged",
  );
  assert.deepEqual(
    readProgress(JSON.stringify(goodV3())),
    { progress: goodV3() },
    "a text of version 3 is read, not taken for a newer one: version 3 is read",
  );
});

// A text as Day 11's page saved it, written out by hand: version 2, the words and pair of good().
const SAVED_BY_DAY_11 =
  '{"version":2,"words":{"huis":{"box":2,"due":"2027-01-03","misses":1,"started":"2026-12-20","at":"2027-01-01T09:30:00.000Z"},"boom":{"box":5,"due":"2027-02-01","misses":0,"started":"2026-11-01","at":"2027-01-02T18:00:00.000Z"}},"pairs":{"[\\"af\\",\\"of\\"]":{"box":1,"due":"2026-12-28","misses":2}},"settings":{"newPerDay":5,"front":"Dutch"}}';

// A version 1 text with a word in each box, all due 2027-03-31, and one pair.
const VERSION_1_BOXES =
  '{"version":1,"words":{"een":{"box":1,"due":"2027-03-31","misses":0,"started":"2027-01-01"},"twee":{"box":2,"due":"2027-03-31","misses":0,"started":"2027-01-01"},"drie":{"box":3,"due":"2027-03-31","misses":0,"started":"2027-01-01"},"vier":{"box":4,"due":"2027-03-31","misses":0,"started":"2027-01-01"},"vijf":{"box":5,"due":"2027-03-31","misses":0,"started":"2027-01-01"}},"pairs":{"af-of":{"box":2,"due":"2027-04-01","misses":0}},"settings":{"newPerDay":8,"front":"English"}}';

test("C12.5: a text saved by Day 11's page, and one of version 1, are read as version 3 with no notes", async () => {
  const { readProgress } = await load();
  const saved = readProgress(SAVED_BY_DAY_11);
  assert.deepEqual(
    saved,
    { progress: { ...good(), version: 3, notes: [] } },
    "a text saved by Day 11 is read as version 3 with no notes",
  );
  const { progress } = readProgress(VERSION_1_BOXES);
  assert.ok(progress, "the version 1 text is read");
  const moments = [
    ["een", 1, "2027-03-30T00:00:00.000Z"],
    ["twee", 2, "2027-03-28T00:00:00.000Z"],
    ["drie", 3, "2027-03-24T00:00:00.000Z"],
    ["vier", 4, "2027-03-17T00:00:00.000Z"],
    ["vijf", 5, "2027-03-01T00:00:00.000Z"],
  ];
  for (const [dutch, box, moment] of moments) {
    assert.ok(dutch in progress.words, `the word ${dutch} is read`);
    assert.equal(progress.words[dutch].at, moment, `a word of box ${box} has its moment`);
  }
  assert.equal(progress.version, 3, "the progress is version 3");
  assert.deepEqual(progress.notes, [], "a version 1 text has no notes");
  assert.deepEqual(
    progress.words.drie,
    { box: 3, due: "2027-03-31", misses: 0, started: "2027-01-01", at: "2027-03-24T00:00:00.000Z" },
    "a word keeps its four fields and gains its moment",
  );
  assert.ok("af-of" in progress.pairs, "the pair is read");
  assert.equal(Object.hasOwn(progress.pairs["af-of"], "at"), false, "the pair has no moment");
  const kept = readProgress(
    '{"version":1,"words":{"een":{"box":1,"due":"2027-03-31","misses":0,"started":"2027-01-01","at":"2027-03-02T08:00:00.000Z"}},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}',
  );
  assert.ok(
    kept.progress && "een" in kept.progress.words,
    "the version 1 word with a moment is read",
  );
  assert.equal(
    kept.progress.words.een.at,
    "2027-03-02T08:00:00.000Z",
    "a word that has a moment keeps it",
  );
  const gets = readProgress(
    '{"version":2,"words":{"drie":{"box":3,"due":"2027-03-31","misses":0,"started":"2027-01-01"}},"pairs":{"af-of":{"box":1,"due":"2027-04-01","misses":0,"at":null}},"settings":{"newPerDay":8,"front":"English"}}',
  );
  assert.ok(
    gets.progress && "drie" in gets.progress.words,
    "the version 2 word without a moment is read",
  );
  assert.equal(gets.progress.pairs["af-of"].at, null, "a pair's at is not looked at and kept");
  assert.equal(
    gets.progress.words.drie.at,
    "2027-03-24T00:00:00.000Z",
    "a version 2 word without a moment gets its box's",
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

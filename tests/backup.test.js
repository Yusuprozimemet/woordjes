// The backup file's text and the Backup screen's presses (the spec's C08.22, C09.2 and C12.7): what
// backupOf and readBackup make and refuse, and that the Backup screen's presses do nothing. Each test
// loads its module inside itself, so that a missing function fails by an assertion and not by an
// import error.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const DAY = "2026-12-26";
const NOT_BACKUP = "This is not a Woordjes backup.";
const NEWER = "This backup was saved by a newer version of the page.";
const CANNOT_READ = "The saved progress cannot be read.";
const NEWER_PROGRESS = "This progress was saved by a newer version of the page.";
const DATA = { words: [], groups: [], links: [] };

function blank() {
  return { version: 2, words: {}, pairs: {}, settings: { newPerDay: 8, front: "English" } };
}

function held() {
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
    settings: { newPerDay: 3, front: "Dutch" },
  };
}

function blankV3() {
  return { ...blank(), version: 3, notes: [] };
}

// held() with version 3, a text note on huis and a deleted marker on boom.
function heldWithNotes() {
  return {
    ...held(),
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
        at: "2027-01-02T18:01:00.000Z",
        deleted: true,
      },
    ],
  };
}

function fakeSave(answer) {
  const calls = [];
  const save = (p) => {
    calls.push(p);
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { save, calls };
}

async function loadSchedule() {
  const mod = await import("../app/schedule.js");
  assert.equal(typeof mod.act, "function", "no act");
  return mod.act;
}

test("C12.7: backupOf writes version 3 with the notes, and readBackup reads them back", async () => {
  const mod = await import("../app/progress.js");
  assert.equal(typeof mod.backupOf, "function", "no backupOf");
  assert.equal(typeof mod.readBackup, "function", "no readBackup");
  assert.deepEqual(
    mod.backupOf(blankV3(), DAY),
    {
      name: "woordjes-2026-12-26.json",
      text: '{"app":"woordjes","saved":"2026-12-26","progress":{"version":3,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"},"notes":[]}}',
    },
    "backupOf does not give the name and the text of progress with no words",
  );
  assert.deepEqual(
    mod.readBackup(mod.backupOf(blankV3(), DAY).text),
    {
      saved: DAY,
      progress: blankV3(),
    },
    "readBackup does not read back progress with no words",
  );
  assert.deepEqual(
    mod.readBackup(mod.backupOf(heldWithNotes(), "2027-01-02").text),
    {
      saved: "2027-01-02",
      progress: heldWithNotes(),
    },
    "readBackup does not read back the words, the note and the marker",
  );
});

test("C12.7: readBackup refuses what is not a backup, a file of version 4 as newer, and notes null, without throwing", async () => {
  const mod = await import("../app/progress.js");
  assert.equal(typeof mod.readBackup, "function", "no readBackup");
  const wrap = (progress, saved = DAY) => JSON.stringify({ app: "woordjes", saved, progress });
  const withBox9 = held();
  withBox9.words.huis.box = 9;
  const withDueX = held();
  withDueX.words.huis.due = "x";
  const version4 = { ...held(), version: 4 };
  assert.deepEqual(
    mod.readBackup(wrap(held())),
    { saved: DAY, progress: { ...held(), version: 3, notes: [] } },
    "a file of version 2 with a word is read",
  );
  assert.deepEqual(
    mod.readBackup(wrap(heldWithNotes())),
    { saved: DAY, progress: heldWithNotes() },
    "a file of version 3 with notes is read, not taken for newer",
  );
  const cases = [
    ["not JSON", "{", NOT_BACKUP],
    ["null", "null", NOT_BACKUP],
    ["[]", "[]", NOT_BACKUP],
    ['"x"', '"x"', NOT_BACKUP],
    ["no app", JSON.stringify({ saved: DAY, progress: held() }), NOT_BACKUP],
    ["another app", JSON.stringify({ app: "other", saved: DAY, progress: held() }), NOT_BACKUP],
    ["no saved", JSON.stringify({ app: "woordjes", progress: held() }), NOT_BACKUP],
    [
      "saved not YYYY-MM-DD",
      JSON.stringify({ app: "woordjes", saved: "26-12-2026", progress: held() }),
      NOT_BACKUP,
    ],
    [
      "saved a number",
      JSON.stringify({ app: "woordjes", saved: 20261226, progress: held() }),
      NOT_BACKUP,
    ],
    ["no progress", JSON.stringify({ app: "woordjes", saved: DAY }), NOT_BACKUP],
    ["a word in box 9", wrap(withBox9), NOT_BACKUP],
    ["a due day x", wrap(withDueX), NOT_BACKUP],
    ["notes null", wrap({ ...heldWithNotes(), notes: null }), NOT_BACKUP],
    ["version 4", wrap(version4), NEWER],
  ];
  for (const [label, text, sentence] of cases) {
    assert.deepEqual(mod.readBackup(text), { problem: sentence }, label);
  }
});

test("C08.22: backup gives the state back from Today, with a problem and without, and no file of app/ holds a file field", async () => {
  const act = await loadSchedule();
  const P = held();
  const goodText = JSON.stringify({ app: "woordjes", saved: "2026-12-20", progress: blank() });
  const states = [
    ["Today", { screen: "today", topic: "", message: "", progress: P }],
    [
      "Today with the unreadable problem",
      { screen: "today", topic: "", message: "", progress: null, problem: CANNOT_READ },
    ],
    [
      "Today with the newer version's problem",
      { screen: "today", topic: "", message: "", progress: null, problem: NEWER_PROGRESS },
    ],
  ];
  const { save, calls } = fakeSave(true);
  for (const [label, s] of states) {
    assert.deepEqual(
      act(s, { to: "backup" }, DATA, DAY, save),
      s,
      `backup does not give the state back from ${label}`,
    );
    for (const to of ["pickBackup", "keep", "replace"]) {
      assert.deepEqual(
        act(s, { to, text: goodText }, DATA, DAY, save),
        s,
        `${to} does not give the state back from ${label}`,
      );
    }
  }
  assert.deepEqual(calls, [], "a press saved");
  assert.deepEqual(P, held());

  const dir = new URL("../app/", import.meta.url);
  const holding = readdirSync(dir)
    .filter((f) => readFileSync(new URL(f, dir), "utf8").includes('type="file"'))
    .sort();
  assert.deepEqual(holding, [], "a file of app/ holds a file field");
});

// A file downloaded before Day 9, written out as the phone gave it: version 1, two words, saved
// on 2027-01-02. Only the four fields every version keeps are compared.
const DOWNLOADED_BEFORE_DAY_9 =
  '{"app":"woordjes","saved":"2027-01-02","progress":{"version":1,"words":{"huis":{"box":2,"due":"2027-01-03","misses":1,"started":"2026-12-20"},"boom":{"box":5,"due":"2027-02-01","misses":0,"started":"2026-11-01"}},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}}';

test("C12.7: a file downloaded before Day 12 is read as version 3 with no notes, by readBackup and offerOf", async () => {
  const mod = await import("../app/progress.js");
  const DOWNLOADED_BEFORE_DAY_12 =
    '{"app":"woordjes","saved":"2026-12-20","progress":{"version":2,"words":{"huis":{"box":2,"due":"2027-01-03","misses":1,"started":"2026-12-20","at":"2027-01-01T09:30:00.000Z"},"boom":{"box":5,"due":"2027-02-01","misses":0,"started":"2026-11-01","at":"2027-01-02T18:00:00.000Z"}},"pairs":{},"settings":{"newPerDay":3,"front":"Dutch"}}}';
  const expected = {
    saved: "2026-12-20",
    progress: { ...held(), pairs: {}, version: 3, notes: [] },
  };
  assert.deepEqual(
    mod.readBackup(DOWNLOADED_BEFORE_DAY_12),
    expected,
    "readBackup reads the file of version 2",
  );
  assert.deepEqual(mod.offerOf(DOWNLOADED_BEFORE_DAY_12), expected, "offerOf gives the same");
});

test("C09.2: a file downloaded before Day 9 is read by readBackup and offerOf, with its day and both words", async () => {
  const mod = await import("../app/progress.js");
  const expected = {
    huis: { box: 2, due: "2027-01-03", misses: 1, started: "2026-12-20" },
    boom: { box: 5, due: "2027-02-01", misses: 0, started: "2026-11-01" },
  };
  const four = (words) =>
    Object.fromEntries(
      Object.entries(words).map(([dutch, w]) => [
        dutch,
        { box: w.box, due: w.due, misses: w.misses, started: w.started },
      ]),
    );
  for (const [name, read] of [
    ["readBackup", mod.readBackup(DOWNLOADED_BEFORE_DAY_9)],
    ["offerOf", mod.offerOf(DOWNLOADED_BEFORE_DAY_9)],
  ]) {
    assert.ok(read && read.progress, `${name} reads the file downloaded before Day 9`);
    assert.equal(read.saved, "2027-01-02", `${name} gives the day it was saved`);
    assert.deepEqual(
      four(read.progress.words),
      expected,
      `${name} gives both words with their four fields`,
    );
  }
});

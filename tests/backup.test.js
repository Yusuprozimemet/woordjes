// The backup file's text and the Backup screen's presses (the spec's C06.5 to C06.8): what backupOf
// and readBackup make of a day's progress and what readBackup refuses, and what the presses backup,
// pickBackup, keep and replace do to the state and to the save. Each test loads its module inside
// itself, so that a missing function fails by an assertion and not by an import error. C06.7 and
// C06.8 build their backup texts by hand, so that they need no backupOf.
import assert from "node:assert/strict";
import { test } from "node:test";

const DAY = "2026-12-26";
const NOT_BACKUP = "This is not a Woordjes backup.";
const NEWER = "This backup was saved by a newer version of the page.";
const NOT_SAVED = "Not saved. The phone refused to store it.";
const CANNOT_READ = "The saved progress cannot be read.";
const DATA = { words: [], groups: [], links: [] };

function blank() {
  return { version: 1, words: {}, pairs: {}, settings: { newPerDay: 8, front: "English" } };
}

function held() {
  return {
    version: 1,
    words: {
      huis: { box: 2, due: "2027-01-03", misses: 1, started: "2026-12-20" },
      boom: { box: 5, due: "2027-02-01", misses: 0, started: "2026-11-01" },
    },
    pairs: { '["af","of"]': { box: 1, due: "2026-12-28", misses: 2 } },
    settings: { newPerDay: 3, front: "Dutch" },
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

test("C06.5: backupOf gives the file's name and text, and readBackup reads them back", async () => {
  const mod = await import("../app/progress.js");
  assert.equal(typeof mod.backupOf, "function", "no backupOf");
  assert.equal(typeof mod.readBackup, "function", "no readBackup");
  assert.deepEqual(mod.backupOf(blank(), DAY), {
    name: "woordjes-2026-12-26.json",
    text: '{"app":"woordjes","saved":"2026-12-26","progress":{"version":1,"words":{},"pairs":{},"settings":{"newPerDay":8,"front":"English"}}}',
  });
  assert.deepEqual(mod.readBackup(mod.backupOf(blank(), DAY).text), {
    saved: DAY,
    progress: blank(),
  });
  assert.deepEqual(mod.readBackup(mod.backupOf(held(), "2027-01-02").text), {
    saved: "2027-01-02",
    progress: held(),
  });
});

test("C06.6: readBackup refuses what is not a backup, each with its sentence, without throwing", async () => {
  const mod = await import("../app/progress.js");
  assert.equal(typeof mod.readBackup, "function", "no readBackup");
  const wrap = (progress, saved = DAY) => JSON.stringify({ app: "woordjes", saved, progress });
  const withBox9 = held();
  withBox9.words.huis.box = 9;
  const withDueX = held();
  withDueX.words.huis.due = "x";
  const version2 = { ...held(), version: 2 };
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
    ["version 2", wrap(version2), NEWER],
  ];
  for (const [label, text, sentence] of cases) {
    assert.deepEqual(mod.readBackup(text), { problem: sentence }, label);
  }
});

test("C06.7: backup opens the Backup screen; pickBackup and keep change no progress and save nothing", async () => {
  const act = await loadSchedule();
  const P = held();
  const Q = blank();
  Q.settings.newPerDay = 3;
  const today = { screen: "today", topic: "", message: "", progress: P };
  const { save, calls } = fakeSave(true);

  const B = act(today, { to: "backup" }, DATA, DAY, save);
  assert.deepEqual(B, { screen: "backup", message: "", progress: P });

  const problem = act(
    { screen: "today", topic: "", message: "", progress: null, problem: CANNOT_READ },
    { to: "backup" },
    DATA,
    DAY,
    save,
  );
  assert.deepEqual(problem, {
    screen: "backup",
    message: "",
    progress: null,
    problem: CANNOT_READ,
  });

  const goodText = JSON.stringify({ app: "woordjes", saved: "2026-12-20", progress: Q });
  const good = act(B, { to: "pickBackup", text: goodText }, DATA, DAY, save);
  assert.deepEqual(good, { ...B, picked: { saved: "2026-12-20", progress: Q } });

  const refused = act(B, { to: "pickBackup", text: "x" }, DATA, DAY, save);
  assert.deepEqual(refused, { ...B, picked: { problem: NOT_BACKUP } });

  const onProblem = act(problem, { to: "pickBackup", text: goodText }, DATA, DAY, save);
  assert.deepEqual(onProblem, { ...problem, picked: good.picked });

  const kept = act(good, { to: "keep" }, DATA, DAY, save);
  assert.deepEqual(kept, B);
  assert.equal("picked" in kept, false, "keep leaves no picked");

  assert.deepEqual(act(today, { to: "pickBackup", text: goodText }, DATA, DAY, save), today);
  const offScreen = { ...today, picked: good.picked };
  assert.deepEqual(act(offScreen, { to: "keep" }, DATA, DAY, save), offScreen);
  assert.deepEqual(calls, [], "no save");
  assert.deepEqual(P, held());
});

test("C06.8: replace saves the backup's progress once and gives Today, or keeps the state with the message", async () => {
  const act = await loadSchedule();
  const P = held();
  const Q = {
    version: 1,
    words: { kat: { box: 1, due: "2026-12-27", misses: 0, started: "2026-12-26" } },
    pairs: {},
    settings: { newPerDay: 5, front: "English" },
  };
  const B = { screen: "backup", message: "", progress: P };
  const picked = { saved: "2026-12-20", progress: Q };
  const toToday = { screen: "today", topic: "", message: "", progress: Q };

  const first = fakeSave(true);
  const replaced = act({ ...B, picked }, { to: "replace" }, DATA, DAY, first.save);
  assert.deepEqual(first.calls, [Q]);
  assert.deepEqual(replaced, toToday);

  const problemState = {
    screen: "backup",
    message: "",
    progress: null,
    problem: CANNOT_READ,
    picked,
  };
  const second = fakeSave(true);
  const fromProblem = act(problemState, { to: "replace" }, DATA, DAY, second.save);
  assert.deepEqual(fromProblem, toToday);
  assert.equal(second.calls.length, 1);

  const refused = fakeSave(false);
  const kept = act({ ...B, picked }, { to: "replace" }, DATA, DAY, refused.save);
  assert.deepEqual(kept, { ...B, picked, message: NOT_SAVED });
  assert.equal(refused.calls.length, 1);

  const broken = fakeSave(new Error("full"));
  const keptOnError = act({ ...B, picked }, { to: "replace" }, DATA, DAY, broken.save);
  assert.deepEqual(keptOnError, { ...B, picked, message: NOT_SAVED });
  assert.equal(broken.calls.length, 1);

  const none = fakeSave(true);
  assert.deepEqual(act(B, { to: "replace" }, DATA, DAY, none.save), B);
  const refusedPick = { ...B, picked: { problem: NOT_BACKUP } };
  assert.deepEqual(act(refusedPick, { to: "replace" }, DATA, DAY, none.save), refusedPick);
  const offScreen = { screen: "today", topic: "", message: "", progress: P, picked };
  assert.deepEqual(act(offScreen, { to: "replace" }, DATA, DAY, none.save), offScreen);
  assert.deepEqual(none.calls, []);
});

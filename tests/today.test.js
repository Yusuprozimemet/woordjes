// C08.6, C08.9 and C08.11: what Today counts, the topic it narrows to and the settings it saves. Each test
// loads its module inside itself, so a missing function fails by an assertion, not an import error.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load() {
  const mod = await import("../app/schedule.js");
  assert.equal(typeof mod.act, "function", "no act");
  return mod;
}

const DAY = "2027-03-01";
const NOT_SAVED = "Not saved. The phone refused to store it.";

function fakeSave(answer) {
  const calls = [];
  const save = (p) => {
    calls.push(p);
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { save, calls };
}

function deepFreeze(value) {
  if (value && typeof value === "object") {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

const word = (dutch, topic) => ({ dutch, english: dutch, topic, learned: "" });
const entry = (box, due, started) => ({ box, due, misses: 0, started });
const link = (from, to, sentence, other) => ({
  from,
  to,
  kind: "easy to confuse",
  note: `${from} vs ${to}`,
  sentence,
  other,
});

const data = deepFreeze({
  words: [
    ...["a", "b", "c", "d", "g"].map((x) => word(x, "Huis")),
    ...["e", "f", "h", "i", "j"].map((x) => word(x, "Werk")),
  ],
  groups: [
    { name: "G1", words: ["a", "b"] },
    { name: "G2", words: ["c", "d", "zz"] },
    { name: "G3", words: ["e", "f"] },
  ],
  links: [link("a", "b", "Ik [a] het.", "b"), link("h", "i", "Ik [h] het.", "i")],
});

const progress = deepFreeze({
  version: 1,
  words: {
    a: entry(2, "2027-02-28", "2027-02-20"),
    b: entry(3, "2027-03-05", "2027-02-20"),
    e: entry(1, "2027-03-01", "2027-02-27"),
    h: entry(2, "2027-03-10", "2027-02-20"),
    i: entry(5, "2027-04-01", "2027-02-01"),
    j: entry(1, "2027-03-02", "2027-03-01"),
    ghost: entry(4, "2027-02-01", "2027-02-01"),
  },
  pairs: {},
  settings: { newPerDay: 2, front: "English" },
});

// The same progress with c, d and f started before today: then every group is started.
const late = entry(1, "2027-03-05", "2027-02-25");
const started = deepFreeze({
  ...progress,
  words: { ...progress.words, c: late, d: late, f: late },
});

const ALL = {
  due: 2,
  started: 1,
  boxes: [2, 2, 1, 0, 1],
  notStarted: 4,
  next: { name: "G2", size: 2, notStarted: 2 },
};
const HUIS = {
  due: 1,
  started: 0,
  boxes: [0, 1, 1, 0, 0],
  notStarted: 3,
  next: { name: "G2", size: 2, notStarted: 2 },
};
const WERK = {
  due: 1,
  started: 1,
  boxes: [2, 1, 0, 0, 1],
  notStarted: 1,
  next: { name: "G3", size: 2, notStarted: 1 },
};

const today0 = deepFreeze({ screen: "today", topic: "", message: "", progress });
const PROBLEM = deepFreeze({
  screen: "today",
  topic: "",
  message: "",
  progress: null,
  problem: "The saved progress cannot be read.",
});
const withNewPerDay = (newPerDay) => ({
  ...progress,
  settings: { ...progress.settings, newPerDay },
});
const withFront = (front) => ({ ...progress, settings: { ...progress.settings, front } });
const card = (cards, due, from = progress) => ({
  screen: "card",
  cards,
  due,
  at: 0,
  side: "front",
  message: "",
  counts: { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 },
  progress: from,
});

test("C08.6: today counts the words to repeat, the words started that day, the boxes, those not started and the next group", async () => {
  const { today } = await load();
  assert.equal(typeof today, "function", "no today");
  assert.deepEqual(
    today(data, progress, DAY, ""),
    ALL,
    'today with the topic "" counts every topic',
  );
  assert.deepEqual(
    today(data, progress, DAY, undefined),
    ALL,
    "today with no topic counts every topic",
  );
  assert.deepEqual(today(data, progress, DAY, "Huis"), HUIS, "today counts Huis's words");
  assert.deepEqual(today(data, progress, DAY, "Werk"), WERK, "today counts Werk's words");
  const gone = deepFreeze({
    ...progress,
    words: { ...progress.words, gone: entry(1, "2027-03-02", DAY) },
  });
  assert.deepEqual(
    today(data, gone, DAY, ""),
    ALL,
    "a word the file has not, started today, is counted",
  );
  assert.equal(
    today(data, started, DAY, "").next,
    null,
    "next is not null once every group is started",
  );
});

test("C08.9: chooseTopic narrows Today's counts to the topic, and the empty topic undoes it", async () => {
  const { act, today } = await load();
  const { save, calls } = fakeSave(true);
  const one = deepFreeze(withNewPerDay(1));
  const state = deepFreeze({ screen: "today", topic: "", message: "", progress: one });
  const werk = act(state, { to: "chooseTopic", topic: "Werk" }, data, DAY, save);
  assert.deepEqual(
    werk,
    { screen: "today", topic: "Werk", message: "", progress: one },
    "chooseTopic narrows Today to Werk",
  );
  assert.equal(werk.progress, one, "chooseTopic keeps the progress: the choice is not saved");
  assert.deepEqual(today(data, werk.progress, DAY, werk.topic), WERK, "today counts Werk's words");
  const huis = act(state, { to: "chooseTopic", topic: "Huis" }, data, DAY, save);
  assert.equal(huis.progress, one, "chooseTopic Huis keeps the progress");
  assert.deepEqual(today(data, huis.progress, DAY, huis.topic), HUIS, "today counts Huis's words");
  const undone = act(werk, { to: "chooseTopic", topic: "" }, data, DAY, save);
  assert.deepEqual(undone, state, 'chooseTopic "" undoes the topic');
  assert.deepEqual(
    today(data, undone.progress, DAY, undone.topic),
    ALL,
    'today with the topic "" counts every topic',
  );
  assert.equal(calls.length, 0, "chooseTopic saves nothing");
});

test("C08.9: start after chooseTopic deals the topic's words, and the empty topic every word", async () => {
  const { act } = await load();
  const { save, calls } = fakeSave(true);
  const one = deepFreeze(withNewPerDay(1));
  const state = deepFreeze({ screen: "today", topic: "", message: "", progress: one });
  const werk = act(state, { to: "chooseTopic", topic: "Werk" }, data, DAY, save);
  const huis = act(state, { to: "chooseTopic", topic: "Huis" }, data, DAY, save);
  const every = act(werk, { to: "chooseTopic", topic: "" }, data, DAY, save);
  const start = { to: "start" };
  assert.deepEqual(
    act(werk, start, data, DAY, save),
    card(["e", "f"], 1, one),
    "start after chooseTopic Werk deals every new word of the topic",
  );
  assert.deepEqual(
    act(huis, start, data, DAY, save),
    card(["a", "c", "d", "g"], 1, one),
    "start after chooseTopic Huis deals every new word of the topic",
  );
  assert.deepEqual(
    act(every, start, data, DAY, save),
    card(["a", "e", "c", "d", "f", "g"], 2, one),
    'start after chooseTopic "" deals every new word of every topic',
  );
  assert.equal(calls.length, 0, "start after chooseTopic saves nothing");
});

test("C08.9: chooseTopic with a problem gives the state back, and saves nothing", async () => {
  const { act } = await load();
  const { save, calls } = fakeSave(true);
  const result = act(PROBLEM, { to: "chooseTopic", topic: "Werk" }, data, DAY, save);
  assert.equal(result, PROBLEM, "chooseTopic with a problem gives the state back");
  assert.equal(calls.length, 0, "chooseTopic with a problem saves nothing");
});

test("C08.11: setFront Dutch and English each save once, and another front gives the state back", async () => {
  const { act } = await load();
  for (const front of ["Dutch", "English"]) {
    const { save, calls } = fakeSave(true);
    const result = act(today0, { to: "setFront", front }, data, DAY, save);
    assert.deepEqual(calls, [withFront(front)], `setFront ${front} saves the front`);
    assert.deepEqual(
      result,
      { ...today0, progress: withFront(front) },
      `setFront ${front} gives the saved progress`,
    );
  }
  const { save, calls } = fakeSave(true);
  const result = act(today0, { to: "setFront", front: "Klingon" }, data, DAY, save);
  assert.equal(result, today0, "setFront Klingon gives the state back");
  assert.equal(calls.length, 0, "setFront Klingon saves nothing");
});

test("C08.11: a saved setFront clears the message and keeps the topic", async () => {
  const { act } = await load();
  const { save } = fakeSave(true);
  const state = { ...today0, topic: "Werk", message: NOT_SAVED };
  const front = act(state, { to: "setFront", front: "Dutch" }, data, DAY, save);
  assert.deepEqual(
    front,
    { ...state, message: "", progress: withFront("Dutch") },
    "setFront Dutch clears the message and keeps the topic",
  );
});

test("C08.11: a setFront the phone does not store gives the not-saved message, progress unchanged", async () => {
  const { act } = await load();
  for (const answer of [false, undefined, new Error("disk full")]) {
    const { save, calls } = fakeSave(answer);
    const result = act(today0, { to: "setFront", front: "Dutch" }, data, DAY, save);
    assert.deepEqual(
      result,
      { ...today0, message: NOT_SAVED },
      "setFront not stored gives the message",
    );
    assert.equal(calls.length, 1, "setFront not stored is saved once");
  }
});

test("C08.11: setFront with a problem gives the state back, and saves nothing", async () => {
  const { act } = await load();
  const { save, calls } = fakeSave(true);
  let front;
  assert.doesNotThrow(() => {
    front = act(PROBLEM, { to: "setFront", front: "Dutch" }, data, DAY, save);
  }, "setFront with a problem does not throw");
  assert.equal(front, PROBLEM, "setFront with a problem gives the state back");
  assert.equal(calls.length, 0, "setFront with a problem saves nothing");
});

test("C08.11: a press of setNewPerDay is no action: it saves nothing and gives the state back", async () => {
  const { act } = await load();
  for (const value of ["5", "0", "12", "abc"]) {
    const { save, calls } = fakeSave(true);
    const result = act(today0, { to: "setNewPerDay", value }, data, DAY, save);
    assert.deepEqual(result, today0, `setNewPerDay ${value} gives the state back`);
    assert.equal(calls.length, 0, `setNewPerDay ${value} saves nothing`);
    const problem = act(PROBLEM, { to: "setNewPerDay", value }, data, DAY, save);
    assert.deepEqual(problem, PROBLEM, `setNewPerDay ${value} gives the state back with a problem`);
    assert.equal(calls.length, 0, `setNewPerDay ${value} saves nothing with a problem`);
  }
});

test("C08.11: Today holds no new-words-a-day input", async () => {
  const { todayView } = await import("../app/views.js");
  assert.equal(typeof todayView, "function", "no todayView");
  const view = todayView(today0, data, DAY);
  assert.equal(view.includes("New words a day"), false, "Today names no new words a day");
  assert.equal(view.includes("setNewPerDay"), false, "Today has no setNewPerDay press");
});

// C06.1, C06.3, C06.4, C06.14 and C06.15, and C08.2 in place of C06.2: what a new word file does
// to the progress there is. The maintainer replaces words.csv whole; progress is kept by Dutch, so
// the words are read from the file's text with readWords, as the page reads them. All six are
// holds: C08.2 is true before Day 8's code, the others before Day 6's.
// C06.13 is new, not a hold: it fails before Day 6's code, where a retired word took a place.
import assert from "node:assert/strict";
import { test } from "node:test";

import { readProgress, writeProgress } from "../app/progress.js";
import { act, pairKey, rightForm, session, today } from "../app/schedule.js";
import { todayView } from "../app/views.js";
import { readWords } from "../app/words.js";

const DAY = "2027-03-01";

// A word file's text: one row per [Dutch, English, Topic, Learned]; Learned may be left out.
function file(rows) {
  const lines = rows.map(
    ([dutch, english, topic, learned = ""]) => `${dutch},${english},${topic},${learned}`,
  );
  return ["Dutch,English,Topic,Learned", ...lines].join("\n");
}

const ROWS = [
  ["een", "one", "T"],
  ["twee", "two", "T"],
  ["drie", "three", "T"],
];

// een and drie are due on DAY, drie the longer; twee is not. None was started on DAY.
const card = (box, due, misses) => ({ box, due, misses, started: "2027-02-01" });
const PROGRESS = {
  version: 1,
  words: {
    een: card(2, "2027-03-01", 1),
    twee: card(3, "2027-03-10", 0),
    drie: card(2, "2027-02-28", 2),
  },
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
};

// een and drie, easy to confuse, with a sentence: ready on DAY while both words are in the file.
const LINK = {
  from: "een",
  to: "drie",
  kind: "easy to confuse",
  note: "een vs drie",
  sentence: "Ik zie [een] kat.",
  other: "drie",
};

// The lists the page reads, handed in directly: CI refuses a links file whose word is gone (C01.9).
function dataOf(rows, links = [LINK]) {
  const { words, problems } = readWords(file(rows));
  assert.deepEqual(problems, []);
  return { words, groups: [], links };
}

function fakeSave() {
  const calls = [];
  const save = (p) => {
    calls.push(p);
    return true;
  };
  return { save, calls };
}

const todayState = (progress) => ({ screen: "today", topic: "", message: "", progress });

// Start a session and answer every card with "knew"; the progress each save was given.
function answerAll(data, progress) {
  const { save, calls } = fakeSave();
  let state = act(todayState(progress), { to: "start" }, data, DAY, save);
  const cards = state.cards;
  while (state.screen === "card") {
    state = act(state, { to: "turn" }, data, DAY, save);
    state = act(state, { to: "knew" }, data, DAY, save);
  }
  return { cards, calls, state };
}

test("C06.1: an added row is a new word, and every other word keeps its box and its day", () => {
  const data = dataOf([...ROWS, ["vier", "four", "T"]]);
  const before = structuredClone(PROGRESS);

  // A word with no progress must not be read as due: the call itself must not throw.
  let counts;
  assert.doesNotThrow(() => {
    counts = today(data, PROGRESS, DAY);
  });
  assert.equal(counts.due, 2);
  assert.equal(counts.fresh, 1);
  assert.equal(counts.notStarted, 1);
  assert.deepEqual(counts.boxes, [0, 2, 1, 0, 0]);

  const { cards, calls } = answerAll(data, PROGRESS);
  assert.deepEqual(cards, ["drie", "een", "vier"]);

  const words = calls.at(-1).words;
  assert.deepEqual(words.een, { box: 3, due: "2027-03-08", misses: 1, started: "2027-02-01" });
  assert.deepEqual(words.twee, PROGRESS.words.twee);
  assert.deepEqual(words.drie, { box: 3, due: "2027-03-08", misses: 2, started: "2027-02-01" });
  assert.deepEqual(words.vier, { box: 1, due: "2027-03-02", misses: 0, started: DAY });

  assert.deepEqual(PROGRESS, before);
});

// een's row removed; the one card left (drie) answered "knew". The progress save was given.
function removedAndAnswered() {
  const data = dataOf(ROWS.filter(([dutch]) => dutch !== "een"));
  const { cards, calls } = answerAll(data, PROGRESS);
  return { data, cards, saved: calls.at(-1) };
}

test("C08.2: a removed row's word is in no session, no box and not among those not started, and its progress is still saved", () => {
  const { data, cards, saved } = removedAndAnswered();
  assert.deepEqual(cards, ["drie"], "the session holds only drie");

  const counts = today(data, PROGRESS, DAY);
  assert.equal(counts.due, 1, "one word is due: drie");
  assert.equal(counts.notStarted, 0, "een is not counted as not started");
  assert.deepEqual(counts.boxes, [0, 1, 1, 0, 0], "een is in no box");

  const savedWords = JSON.parse(writeProgress(saved)).words;
  assert.deepEqual(savedWords.een, PROGRESS.words.een, "een's progress is still saved as it was");
});

test("C06.3: with the row back, the word has the box, day and misses it had", () => {
  const { saved } = removedAndAnswered();

  const read = readProgress(writeProgress(saved));
  assert.equal(read.problem, undefined);
  const back = read.progress;
  assert.deepEqual(back.words.een, PROGRESS.words.een);

  const data = dataOf(ROWS);
  const counts = today(data, back, DAY);
  assert.equal(counts.due, 1);
  assert.equal(counts.fresh, 0);
  assert.equal(counts.notStarted, 0);
  assert.deepEqual(counts.boxes, [0, 1, 2, 0, 0]);

  assert.deepEqual(answerAll(data, back).cards, ["een"]);
});

test("C06.4: a changed Dutch cell is a new word and the old one retired; other cells changed keep the progress", () => {
  const renamed = dataOf([["ene", "one", "T"], ROWS[1], ROWS[2]]);

  const first = answerAll(renamed, PROGRESS);
  assert.deepEqual(first.cards, ["drie", "ene"]);
  const kept = JSON.parse(writeProgress(first.calls.at(-1))).words;
  assert.deepEqual(kept.een, PROGRESS.words.een);
  assert.deepEqual(kept.ene, { box: 1, due: "2027-03-02", misses: 0, started: DAY });

  const renamedCounts = today(renamed, PROGRESS, DAY);
  assert.equal(renamedCounts.due, 1);
  assert.equal(renamedCounts.fresh, 1);
  assert.equal(renamedCounts.notStarted, 1);
  assert.deepEqual(renamedCounts.boxes, [0, 1, 1, 0, 0]);
  assert.equal(renamedCounts.ready, 0);

  const edited = dataOf([["een", "one (a)", "U", "2026-12-01"], ROWS[1], ROWS[2]]);

  const second = answerAll(edited, PROGRESS);
  assert.deepEqual(second.cards, ["drie", "een"]);
  assert.deepEqual(second.calls.at(-1).words.een, {
    box: 3,
    due: "2027-03-08",
    misses: 1,
    started: "2027-02-01",
  });

  const editedCounts = today(edited, PROGRESS, DAY);
  assert.equal(editedCounts.due, 2);
  assert.equal(editedCounts.fresh, 0);
  assert.equal(editedCounts.notStarted, 0);
  assert.deepEqual(editedCounts.boxes, [0, 2, 1, 0, 0]);
  assert.equal(editedCounts.ready, 1);
});

test("C06.14: with a word whose Topic is empty, Today offers All topics and the named topics only", () => {
  const data = dataOf(
    [
      ["een", "one", "T"],
      ["twee", "two", ""],
      ["drie", "three", "U"],
    ],
    [],
  );
  const html = todayView(todayState(PROGRESS), data, DAY);
  const choices = [...html.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map((m) => [
    m[1],
    m[2],
  ]);

  assert.deepEqual(choices, [
    ["", "All topics"],
    ["T", "T"],
    ["U", "U"],
  ]);
  assert.equal(choices.filter(([value]) => value === "").length, 1);
});

test("C06.15: choose, after the pair under the drill left the word file, gives the state back and saves nothing", () => {
  const before = dataOf(ROWS);
  const { save, calls } = fakeSave();

  const drill = act(todayState(PROGRESS), { to: "compare" }, before, DAY, save);
  assert.equal(drill.screen, "pair");
  assert.deepEqual(drill.pairs, [pairKey(LINK)]);

  const after = dataOf(
    ROWS.filter(([d]) => d !== "een"),
    [],
  );
  let next;
  assert.doesNotThrow(() => {
    next = act(drill, { to: "choose", form: rightForm(LINK) }, after, DAY, save);
  });

  assert.equal(next, drill);
  assert.equal(calls.length, 0);
});

test("C06.13: a retired word started that day does not take a new word's place", () => {
  const data = dataOf(
    [
      ["een", "one", "T"],
      ["twee", "two", "T"],
    ],
    [],
  );
  const settings = { newPerDay: 1, front: "English" };
  const retired = {
    version: 1,
    words: { oud: { box: 1, due: "2027-03-02", misses: 0, started: DAY } },
    pairs: {},
    settings,
  };
  assert.deepEqual(session(data, retired, DAY, { newPerDay: 1 }), ["een"]);
  assert.deepEqual(session(data, retired, DAY, { newPerDay: 1, topic: "T" }), ["een"]);
  assert.equal(today(data, retired, DAY, "").fresh, 1);
  assert.equal(today(data, retired, DAY, "T").fresh, 1);

  const counted = {
    ...retired,
    words: { ...retired.words, twee: { box: 1, due: "2027-03-02", misses: 0, started: DAY } },
  };
  assert.deepEqual(session(data, counted, DAY, { newPerDay: 1 }), []);
  assert.equal(today(data, counted, DAY, "").fresh, 0);
});

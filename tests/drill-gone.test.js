// C08.23 (the spec's Day 08): the pair drill is gone. Its presses and the Pairs screens' give the
// state back and save nothing, and no module exports what the drill used. The modules are loaded
// inside the test, so that a missing or an extra export fails by an assertion, not an import error.
import assert from "node:assert/strict";
import { test } from "node:test";

const DAY = "2027-01-10";
const UNREADABLE = "The saved progress cannot be read.";
const GONE = [
  "pairKey",
  "readyPairs",
  "answerPair",
  "rightForm",
  "pairView",
  "pairsView",
  "bothView",
];

const word = (dutch) => ({
  dutch,
  english: "e-" + dutch,
  example: "",
  category: "Verb",
  topic: "Werk",
  grammar: "",
  notes: "",
});

// kennen and weten would have made a ready pair: easy to confuse, with a sentence, both words in
// box 2 or higher and the pair new. liggen and leggen have no Sentence: a pair that both fit.
const DATA = {
  words: [word("kennen"), word("weten"), word("liggen"), word("leggen")],
  groups: [],
  links: [
    {
      from: "kennen",
      to: "weten",
      kind: "easy to confuse",
      note: "",
      sentence: "Ik [ken] hem.",
      other: "weet",
    },
    {
      from: "liggen",
      to: "leggen",
      kind: "easy to confuse",
      note: "lie or lay",
      sentence: "",
      other: "",
    },
  ],
};

function held() {
  const entry = (box, due) => ({ box, due, misses: 0, started: "2026-12-01" });
  return {
    version: 1,
    words: {
      kennen: entry(2, "2027-01-20"),
      weten: entry(3, "2027-01-15"),
      liggen: entry(2, "2027-01-20"),
      leggen: entry(2, "2027-01-20"),
    },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  };
}

function fakeSave() {
  const calls = [];
  return { calls, save: (p) => (calls.push(p), true) };
}

test("C08.23: compare, pairs and both give the state back and never call save, and no module exports the drill's functions", async () => {
  const { act } = await import("../app/schedule.js");
  const P = held();
  const states = [
    ["Today", { screen: "today", topic: "", message: "", progress: P }],
    ["Maps", { screen: "maps", progress: P }],
    [
      "Today with the unreadable problem",
      { screen: "today", topic: "", message: "", progress: null, problem: UNREADABLE },
    ],
  ];
  const actions = [
    { to: "compare" },
    { to: "pairs" },
    { to: "both", name: JSON.stringify(["leggen", "liggen"]) },
    { to: "both", name: JSON.stringify(["kennen", "weten"]) },
    { to: "choose", form: "ken" },
    { to: "nextPair" },
  ];
  const { save, calls } = fakeSave();
  for (const [label, s] of states) {
    for (const action of actions) {
      assert.deepEqual(
        act(s, action, DATA, DAY, save),
        s,
        `${action.to} does not give the state back from ${label}`,
      );
    }
  }
  assert.deepEqual(calls, [], "a press saved");
  assert.deepEqual(P, held());

  const schedule = await import("../app/schedule.js");
  const views = await import("../app/views.js");
  for (const name of GONE) {
    assert.ok(!(name in schedule), `app/schedule.js exports ${name}`);
    assert.ok(!(name in views), `app/views.js exports ${name}`);
  }
});

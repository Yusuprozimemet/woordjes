// C05.4: the drill and the Pairs screens in `act`. A drill is a pair screen: compare starts it,
// choose answers the pair on the screen, nextPair moves on, and pairs and both show the Pairs
// screen and a pair without a sentence. Each test loads its module inside itself, so that a
// missing function fails by an assertion and not by an import error.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load() {
  const mod = await import("../app/schedule.js");
  assert.equal(typeof mod.act, "function", "no act");
  assert.equal(typeof mod.pairKey, "function", "no pairKey");
  assert.equal(typeof mod.answerPair, "function", "no answerPair");
  return mod;
}

const NOT_SAVED = "Not saved. The phone refused to store it.";

const DAY = "2027-03-01";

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

const word = (dutch) => ({ dutch, english: dutch, topic: "T", learned: "" });
const link = (from, to, sentence, other) => ({
  from,
  to,
  kind: "easy to confuse",
  note: `${from} vs ${to}`,
  sentence,
  other,
});

const KEN = link("ken", "weet", "Ik [ken] hem al tien jaar.", "weet");
const LIG = link("lig", "leg", "Ik [ lig ] op bed.", "leg");
const BOTH = link("tijdens", "gedurende", "", "");
const data = deepFreeze({
  words: ["ken", "weet", "lig", "leg", "tijdens", "gedurende"].map(word),
  groups: [],
  links: [KEN, LIG, BOTH],
});
const known = { box: 2, due: "2027-03-10", misses: 0 };
const progress = deepFreeze({
  version: 1,
  words: {
    ken: known,
    weet: known,
    lig: known,
    leg: known,
    tijdens: known,
    gedurende: known,
  },
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
});
const today = deepFreeze({ screen: "today", topic: "", message: "", progress });

test("C05.4: compare starts the drill on the ready pairs, or gives the Pairs screen when none is ready", async () => {
  const { act, pairKey } = await load();
  const drill = deepFreeze({
    screen: "pair",
    pairs: [pairKey(KEN), pairKey(LIG)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  });
  const { save, calls } = fakeSave(true);
  assert.deepEqual(
    act(today, { to: "compare" }, data, DAY, save),
    drill,
    "compare starts the drill on KEN and LIG",
  );
  assert.equal(calls.length, 0, "compare saves nothing");

  const box1 = { box: 1, due: "2027-03-10", misses: 0 };
  const p1 = deepFreeze({
    version: 1,
    words: { ken: box1, weet: box1, lig: box1, leg: box1, tijdens: box1, gedurende: box1 },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  });
  const second = fakeSave(true);
  assert.deepEqual(
    act(deepFreeze({ ...today, progress: p1 }), { to: "compare" }, data, DAY, second.save),
    { screen: "pairs", progress: p1 },
    "compare with no pair ready gives the Pairs screen",
  );
  assert.equal(second.calls.length, 0, "compare with no pair ready saves nothing");
});

test("C05.4: choose saves the answer of the pair first, then holds the form pressed", async () => {
  const { act, pairKey, answerPair } = await load();
  const drill = deepFreeze({
    screen: "pair",
    pairs: [pairKey(KEN), pairKey(LIG)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  });

  const right = fakeSave(true);
  assert.deepEqual(
    act(drill, { to: "choose", form: "ken" }, data, DAY, right.save),
    { ...drill, chosen: "ken", progress: answerPair(progress, KEN, true, DAY) },
    "choosing the right form holds it and saves the right answer",
  );
  assert.equal(right.calls.length, 1, "choosing the right form saves once");
  assert.deepEqual(
    right.calls[0],
    answerPair(progress, KEN, true, DAY),
    "the saved progress is the answer of KEN, right",
  );

  const wrong = fakeSave(true);
  assert.deepEqual(
    act(drill, { to: "choose", form: "weet" }, data, DAY, wrong.save),
    { ...drill, chosen: "weet", progress: answerPair(progress, KEN, false, DAY) },
    "choosing the other form holds it and saves a wrong answer",
  );
  assert.equal(wrong.calls.length, 1, "choosing the other form saves once");
  assert.deepEqual(
    wrong.calls[0],
    answerPair(progress, KEN, false, DAY),
    "the saved progress is the answer of KEN, wrong",
  );

  const second = fakeSave(true);
  assert.deepEqual(
    act(deepFreeze({ ...drill, at: 1 }), { to: "choose", form: "lig" }, data, DAY, second.save),
    {
      ...drill,
      at: 1,
      chosen: "lig",
      progress: answerPair(progress, LIG, true, DAY),
    },
    "the trimmed form of LIG is the right one",
  );
  assert.deepEqual(
    second.calls[0],
    answerPair(progress, LIG, true, DAY),
    "the saved progress is the answer of LIG, right",
  );
});

test("C05.4: a choose that is not saved keeps the drill without the answer, with the message", async () => {
  const { act, pairKey } = await load();
  const drill = deepFreeze({
    screen: "pair",
    pairs: [pairKey(KEN), pairKey(LIG)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  });
  const refused = fakeSave(false);
  assert.deepEqual(
    act(drill, { to: "choose", form: "ken" }, data, DAY, refused.save),
    { ...drill, message: NOT_SAVED },
    "a save that answers false keeps the drill and gives the message",
  );
  assert.equal(refused.calls.length, 1, "a save that answers false is tried once");

  const thrown = fakeSave(new Error("full"));
  assert.deepEqual(
    act(drill, { to: "choose", form: "ken" }, data, DAY, thrown.save),
    { ...drill, message: NOT_SAVED },
    "a save that throws keeps the drill and gives the message",
  );
  assert.equal(thrown.calls.length, 1, "a save that throws is tried once");
});

test("C05.4: choose after the answer, with another form or off the drill gives the state back", async () => {
  const { act, pairKey, answerPair } = await load();
  const drill = deepFreeze({
    screen: "pair",
    pairs: [pairKey(KEN), pairKey(LIG)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  });
  const built = act(drill, { to: "choose", form: "ken" }, data, DAY, fakeSave(true).save);
  assert.deepEqual(
    built,
    { ...drill, chosen: "ken", progress: answerPair(progress, KEN, true, DAY) },
    "the answer that the other cases start from is the right one held",
  );
  const answered = deepFreeze(built);

  const again = fakeSave(true);
  assert.deepEqual(
    act(answered, { to: "choose", form: "weet" }, data, DAY, again.save),
    answered,
    "a second form after the answer gives the answered drill back",
  );
  assert.equal(again.calls.length, 0, "a second form after the answer saves nothing");

  const other = fakeSave(true);
  assert.deepEqual(
    act(drill, { to: "choose", form: "leg" }, data, DAY, other.save),
    drill,
    "a form of another pair gives the drill back",
  );
  assert.equal(other.calls.length, 0, "a form of another pair saves nothing");

  const empty = fakeSave(true);
  assert.deepEqual(
    act(drill, { to: "choose", form: "" }, data, DAY, empty.save),
    drill,
    "an empty form gives the drill back",
  );
  assert.equal(empty.calls.length, 0, "an empty form saves nothing");

  const none = fakeSave(true);
  assert.deepEqual(
    act(drill, { to: "choose" }, data, DAY, none.save),
    drill,
    "a choose with no form gives the drill back",
  );
  assert.equal(none.calls.length, 0, "a choose with no form saves nothing");

  const off = fakeSave(true);
  assert.deepEqual(
    act(today, { to: "choose", form: "ken" }, data, DAY, off.save),
    today,
    "a choose off the drill gives the screen back",
  );
  assert.equal(off.calls.length, 0, "a choose off the drill saves nothing");
});

test("C05.4: nextPair shows the next pair after the answer, and the Pairs screen after the last", async () => {
  const { act, pairKey, answerPair } = await load();
  const drill = deepFreeze({
    screen: "pair",
    pairs: [pairKey(KEN), pairKey(LIG)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  });
  const answered = deepFreeze({
    ...drill,
    chosen: "ken",
    progress: answerPair(progress, KEN, true, DAY),
  });

  const notYet = fakeSave(true);
  assert.deepEqual(
    act(drill, { to: "nextPair" }, data, DAY, notYet.save),
    drill,
    "nextPair before the answer gives the drill back",
  );
  assert.equal(notYet.calls.length, 0, "nextPair before the answer saves nothing");

  const next = fakeSave(true);
  assert.deepEqual(
    act(answered, { to: "nextPair" }, data, DAY, next.save),
    { ...answered, at: 1, chosen: "", message: "" },
    "nextPair after the answer shows the next pair",
  );
  assert.equal(next.calls.length, 0, "nextPair after the answer saves nothing");

  const last = fakeSave(true);
  assert.deepEqual(
    act(
      deepFreeze({ ...answered, at: 1, chosen: "lig" }),
      { to: "nextPair" },
      data,
      DAY,
      last.save,
    ),
    { screen: "pairs", progress: answered.progress },
    "nextPair after the last answer gives the Pairs screen",
  );
  assert.equal(last.calls.length, 0, "nextPair after the last answer saves nothing");

  const off = fakeSave(true);
  assert.deepEqual(
    act(today, { to: "nextPair" }, data, DAY, off.save),
    today,
    "nextPair off the drill gives the screen back",
  );
  assert.equal(off.calls.length, 0, "nextPair off the drill saves nothing");
});

test("C05.4: pairs gives the Pairs screen, and both gives a pair without a sentence", async () => {
  const { act, pairKey } = await load();
  const { save, calls } = fakeSave(true);
  assert.deepEqual(
    act(today, { to: "pairs" }, data, DAY, save),
    { screen: "pairs", progress },
    "pairs gives the Pairs screen",
  );
  assert.deepEqual(
    act(today, { to: "both", name: pairKey(BOTH) }, data, DAY, save),
    { screen: "both", name: pairKey(BOTH), progress },
    "both gives the pair without a sentence",
  );
  assert.deepEqual(
    act(today, { to: "both", name: pairKey(KEN) }, data, DAY, save),
    today,
    "both gives a pair with a sentence back",
  );
  assert.deepEqual(
    act(today, { to: "both", name: "nope" }, data, DAY, save),
    today,
    "both gives an unknown pair back",
  );
  assert.deepEqual(
    act(today, { to: "both" }, data, DAY, save),
    today,
    "both with no name gives the screen back",
  );
  assert.equal(calls.length, 0, "pairs and both save nothing");
});

test("C05.4: with a problem the drill's presses give the state back and pairs and both keep the problem", async () => {
  const { act, pairKey } = await load();
  const problem = "The saved progress cannot be read.";
  const bad = deepFreeze({ screen: "today", topic: "", message: "", progress: null, problem });
  const drill = {
    screen: "pair",
    pairs: [pairKey(KEN), pairKey(LIG)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  };
  const badDrill = deepFreeze({ ...drill, progress: null, problem });
  const badAnswered = deepFreeze({ ...drill, chosen: "ken", progress: null, problem });

  const { save, calls } = fakeSave(true);
  assert.doesNotThrow(() => {
    assert.deepEqual(act(bad, { to: "compare" }, data, DAY, save), bad, "compare with a problem");
  }, "compare with a problem does not throw");
  assert.doesNotThrow(() => {
    assert.deepEqual(
      act(badDrill, { to: "choose", form: "ken" }, data, DAY, save),
      badDrill,
      "choose with a problem gives the drill back",
    );
  }, "choose with a problem does not throw");
  assert.doesNotThrow(() => {
    assert.deepEqual(
      act(badAnswered, { to: "nextPair" }, data, DAY, save),
      badAnswered,
      "nextPair with a problem gives the drill back",
    );
  }, "nextPair with a problem does not throw");
  assert.equal(calls.length, 0, "the drill's presses with a problem save nothing");

  assert.deepEqual(
    act(bad, { to: "pairs" }, data, DAY, save),
    { screen: "pairs", progress: null, problem },
    "pairs with a problem keeps the problem",
  );
  assert.deepEqual(
    act(bad, { to: "both", name: pairKey(BOTH) }, data, DAY, save),
    { screen: "both", name: pairKey(BOTH), progress: null, problem },
    "both with a problem keeps the problem",
  );
});

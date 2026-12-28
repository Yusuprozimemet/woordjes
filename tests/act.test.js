// What each press does (the spec's C04.4 to C04.8, C08.4 and C09.4): the cards of a session, the
// turn, the answer and its save, the end of the session and the problem that stops every press. Each
// test loads its module inside itself, so that a missing function fails by an assertion and not
// by an import error.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load() {
  const mod = await import("../app/schedule.js");
  assert.equal(typeof mod.act, "function", "no act");
  return mod;
}

const NOT_SAVED = "Not saved. The phone refused to store it.";

const zeros = { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 };

const word = (dutch) => ({ dutch, english: dutch, topic: "T", learned: "" });

const startProgress = (newPerDay = 8) => ({
  version: 1,
  words: {},
  pairs: {},
  settings: { newPerDay, front: "English" },
});

function fakeSave(answer) {
  const calls = [];
  const save = (p) => {
    calls.push(p);
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { save, calls };
}

// The back of the first card of a session, with nothing saved on the way: the presses before the
// one a test is about.
function backOfFirst(mod, data, progress, day) {
  const { save } = fakeSave(true);
  const dealt = deepFreeze(
    mod.act(deepFreeze({ screen: "practise", progress }), { to: "start" }, data, day, save),
  );
  return deepFreeze(mod.act(dealt, { to: "turn" }, data, day, save));
}

// Turn the card up and answer it. The card up must be the named word, so the test says which
// word each answer is about.
function answerNamed(mod, state, dutch, knew, data, day, save) {
  assert.equal(state.screen, "card", `a card is up for ${dutch}`);
  assert.equal(state.cards[state.at], dutch, `the card up is ${dutch}`);
  const back = deepFreeze(mod.act(state, { to: "turn" }, data, day, save));
  return mod.act(back, { to: knew ? "knew" : "didNot" }, data, day, save);
}

test("C04.4: start deals the day's cards with every new word, turn shows the back, a front press changes nothing", async () => {
  const mod = await load();
  const { act, session } = mod;
  const data = deepFreeze({ words: [word("a"), word("b"), word("c")], groups: [], links: [] });
  const progress = deepFreeze(startProgress(2));
  const day = "2027-03-01";
  const { save, calls } = fakeSave(true);
  const started = act(
    deepFreeze({ screen: "practise", progress }),
    { to: "start" },
    data,
    day,
    save,
  );
  assert.deepEqual(
    started,
    {
      screen: "card",
      cards: ["a", "b", "c"],
      due: 0,
      at: 0,
      side: "front",
      message: "",
      counts: zeros,
      progress,
    },
    "start deals three new cards with the front up",
  );
  assert.deepEqual(started.cards, session(data, progress, day), "start deals the session's cards");
  assert.equal(calls.length, 0, "start saves nothing");
  const front = deepFreeze(started);
  const back = act(front, { to: "turn" }, data, day, save);
  assert.deepEqual(
    back,
    { ...front, side: "back" },
    "turn on a front shows its back and changes nothing else",
  );
  assert.deepEqual(
    act(deepFreeze(back), { to: "turn" }, data, day, save),
    back,
    "turn on a back changes nothing",
  );
  for (const press of ["knew", "didNot"]) {
    assert.deepEqual(
      act(front, { to: press }, data, day, save),
      front,
      `${press} on a front changes nothing`,
    );
  }
  assert.equal(calls.length, 0, "presses on a front save nothing");
  const practise = deepFreeze({ screen: "practise", progress });
  for (const to of ["turn", "knew", "didNot", "stop"]) {
    assert.deepEqual(
      act(practise, { to }, data, day, save),
      practise,
      `${to} off a card changes nothing`,
    );
  }
  assert.equal(calls.length, 0, "presses off a card save nothing");

  // The second case of this criterion, in its own block so its names stay its own.
  {
    const mod = await load();
    const data = deepFreeze({ words: [], groups: [], links: [] });
    const progress = deepFreeze(startProgress());
    const { save } = fakeSave(true);
    const done = mod.act(
      deepFreeze({ screen: "practise", progress }),
      { to: "start" },
      data,
      "2027-03-01",
      save,
    );
    assert.deepEqual(
      done,
      { screen: "done", of: 0, counts: zeros, progress },
      "no words gives the done screen",
    );
  }
});

test("C04.5: a back's answer is saved first, dated by the day of the press", async () => {
  const mod = await load();
  const { act, answerWord } = mod;
  const data = deepFreeze({ words: [word("a"), word("b")], groups: [], links: [] });
  const progress = deepFreeze(startProgress());
  for (const [press, knew] of [
    ["knew", true],
    ["didNot", false],
  ]) {
    const { save, calls } = fakeSave(true);
    const back = backOfFirst(mod, data, progress, "2026-12-31");
    const after = act(back, { to: press }, data, "2027-01-01", save);
    assert.equal(calls.length, 1, `${press} on a back saves once`);
    assert.deepEqual(
      calls[0],
      answerWord(progress, "a", knew, "2027-01-01"),
      `${press} saves the answer dated by the press's day`,
    );
    assert.equal(
      calls[0].words.a.due,
      "2027-01-02",
      `${press} puts the word back one day in box 1`,
    );
    assert.deepEqual(
      after.progress,
      calls[0],
      `${press} carries the saved progress into the state`,
    );
    assert.equal(after.at, 1, `${press} moves to the second card`);
    assert.equal(after.side, "front", `${press} shows the next card's front`);
  }
});

test("C04.6: a refused save keeps the back with the message, and the next answer clears it", async () => {
  const mod = await load();
  const { act } = mod;
  const data = deepFreeze({ words: [word("a"), word("b")], groups: [], links: [] });
  const progress = deepFreeze(startProgress());
  const day = "2027-03-01";
  const back = backOfFirst(mod, data, progress, day);
  for (const [label, answer] of [
    ["a save answering false", false],
    ["a save that throws", new Error("refused")],
    ["a save answering nothing", undefined],
  ]) {
    const { save, calls } = fakeSave(answer);
    const after = act(back, { to: "knew" }, data, day, save);
    assert.deepEqual(
      after,
      { ...back, message: NOT_SAVED },
      `${label}: the back stays with the not-saved message`,
    );
    assert.equal(calls.length, 1, `${label}: one save was tried`);
  }
  const refused = deepFreeze(act(back, { to: "knew" }, data, day, fakeSave(false).save));
  const cleared = act(refused, { to: "knew" }, data, day, fakeSave(true).save);
  assert.equal(cleared.message, "", "a saved answer clears the message");
  assert.equal(cleared.at, 1, "a saved answer after a refused one moves to the second card");
  assert.equal(cleared.side, "front", "a saved answer after a refused one shows the next front");
});

test("C04.7: the last answer ends the session, with the counts and the progress of the last save", async () => {
  const mod = await load();
  const { act, session } = mod;
  const data = deepFreeze({
    words: [word("a"), word("b"), word("c"), word("d")],
    groups: [],
    links: [],
  });
  const progress = deepFreeze({
    version: 1,
    words: {
      b: { box: 2, due: "2027-03-01", misses: 0, started: "2027-02-01" },
      c: { box: 1, due: "2027-03-01", misses: 0, started: "2027-02-01" },
    },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  });
  const day = "2027-03-01";
  const { save, calls } = fakeSave(true);
  const started = deepFreeze(
    act(deepFreeze({ screen: "practise", progress }), { to: "start" }, data, day, save),
  );
  assert.deepEqual(started.cards, session(data, progress, day), "start deals the session's cards");
  assert.deepEqual(started.cards, ["b", "c", "a", "d"], "due words come first, then the new ones");
  let state = started;
  for (const [dutch, knew] of [
    ["b", true],
    ["c", false],
    ["a", true],
    ["d", false],
  ]) {
    state = deepFreeze(answerNamed(mod, state, dutch, knew, data, day, save));
  }
  assert.equal(calls.length, 4, "each answer saved once");
  assert.deepEqual(
    state,
    {
      screen: "done",
      of: 4,
      counts: { knew: 2, didNot: 2, tomorrow: 3, later: 1, started: 2 },
      progress: calls[3],
    },
    "the last answer ends the session with the counts and the last save's progress",
  );

  // The second case of this criterion, in its own block so its names stay its own.
  {
    const mod = await load();
    const { act } = mod;
    const data = deepFreeze({
      words: [word("a"), word("b"), word("c"), word("d")],
      groups: [],
      links: [],
    });
    const progress = deepFreeze({
      version: 1,
      words: {
        b: { box: 2, due: "2027-03-01", misses: 0, started: "2027-02-01" },
        c: { box: 1, due: "2027-03-01", misses: 0, started: "2027-02-01" },
      },
      pairs: {},
      settings: { newPerDay: 8, front: "English" },
    });
    const day = "2027-03-01";
    const { save, calls } = fakeSave(true);
    const started = deepFreeze(
      act(deepFreeze({ screen: "practise", progress }), { to: "start" }, data, day, save),
    );
    assert.deepEqual(
      act(started, { to: "stop" }, data, day, save),
      { screen: "done", of: 4, counts: zeros, progress },
      "stop on a front before any answer gives four cards and zeros",
    );
    let state = deepFreeze(answerNamed(mod, started, "b", true, data, day, save));
    state = deepFreeze(answerNamed(mod, state, "c", false, data, day, save));
    assert.equal(calls.length, 2, "the two answers were saved");
    assert.deepEqual(
      act(state, { to: "stop" }, data, day, save),
      {
        screen: "done",
        of: 4,
        counts: { knew: 1, didNot: 1, tomorrow: 1, later: 1, started: 0 },
        progress: calls[1],
      },
      "stop after two answers gives the counts of those two",
    );
  }
});

test("C04.8: a saved session deals on the next start without the cards it answered", async () => {
  const mod = await load();
  const { act } = mod;
  const { readProgress, writeProgress } = await import("../app/progress.js");
  const data = deepFreeze({
    words: [word("a"), word("b"), word("c"), word("d")],
    groups: [],
    links: [],
  });
  const progress = deepFreeze(startProgress());
  const day = "2027-03-01";
  let text = null;
  const save = (p) => {
    text = writeProgress(p);
    return true;
  };
  const first = deepFreeze(
    act(deepFreeze({ screen: "practise", progress }), { to: "start" }, data, day, save),
  );
  assert.equal(first.cards.length, 4, "the first start deals four cards");
  const answered = [first.cards[0], first.cards[1]];
  const once = deepFreeze(answerNamed(mod, first, answered[0], true, data, day, save));
  answerNamed(mod, once, answered[1], false, data, day, save);
  assert.notEqual(text, null, "the answers were saved");
  const read = readProgress(text);
  assert.ok("progress" in read, "the saved progress can be read back");
  const again = act(
    deepFreeze({ screen: "practise", progress: read.progress }),
    { to: "start" },
    data,
    day,
    fakeSave(true).save,
  );
  assert.equal(again.screen, "card", "start on the same day deals cards again");
  const rest = first.cards.filter((w) => !answered.includes(w));
  assert.deepEqual(
    again.cards,
    rest,
    "the next start deals the cards not answered, in their order",
  );
  assert.ok(
    !again.cards.some((w) => answered.includes(w)),
    "the next start holds neither answered card",
  );
});

test("C08.4: on a problem the presses change nothing, today and maps keep it, and today resets the topic", async () => {
  const { act } = await load();
  const problem = "The saved progress cannot be read.";
  const day = "2027-03-01";
  const data = deepFreeze({
    words: [word("a"), word("b")],
    groups: [{ name: "G", words: ["a"] }],
    links: [],
  });
  const todayP = deepFreeze({ screen: "today", topic: "", message: "", progress: null, problem });
  const mapsP = deepFreeze({ screen: "maps", progress: null, problem });
  for (const state of [todayP, mapsP]) {
    for (const to of ["start", "turn", "knew", "didNot", "stop"]) {
      const { save, calls } = fakeSave(true);
      const label = `${state.screen} with ${to}`;
      let got;
      assert.doesNotThrow(() => {
        got = act(state, { to }, data, day, save);
      }, `${label}: the press does not throw`);
      assert.deepEqual(got, state, `${label}: the press changes nothing`);
      assert.equal(calls.length, 0, `${label}: nothing is saved`);
    }
  }

  const { save, calls } = fakeSave(true);
  assert.deepEqual(
    act(mapsP, { to: "today" }, data, day, save),
    { screen: "today", topic: "", message: "", progress: null, problem },
    "today does not keep the problem",
  );
  assert.deepEqual(
    act(todayP, { to: "maps" }, data, day, save),
    { screen: "maps", progress: null, problem },
    "maps does not keep the problem",
  );
  assert.equal(calls.length, 0, "a press with a problem saved the progress");

  const progress = deepFreeze(startProgress());
  const froms = [
    ["maps", { screen: "maps" }],
    ["group", { screen: "group", name: "G" }],
    ["word", { screen: "word", dutch: "a" }],
    ["done", { screen: "done", of: 0, counts: zeros }],
    ["card", { screen: "card", cards: ["a"], at: 0, side: "back", message: "", counts: zeros }],
    ["words", { screen: "words", search: "x" }],
    [
      "today with a topic",
      { screen: "today", topic: "T", message: "Give a whole number from 0 to 50." },
    ],
  ];
  for (const [name, from] of froms) {
    const next = act(deepFreeze({ ...from, progress }), { to: "today" }, data, day, save);
    assert.deepEqual(
      next,
      { screen: "today", topic: "", message: "", progress },
      `from ${name} the today press does not open Today with no topic`,
    );
    assert.ok(!("problem" in next), `from ${name} the today press has a problem key`);
  }

  const plain = deepFreeze({ screen: "today", topic: "", message: "", progress });
  assert.deepEqual(
    act(plain, { to: "maps" }, data, day, save),
    { screen: "maps", progress },
    "maps from Today has no problem key",
  );
  assert.deepEqual(
    act(plain, { to: "group", name: "G" }, data, day, save),
    { screen: "group", name: "G", progress },
    "a group from Today has no problem key",
  );
});

function deepFreeze(value) {
  if (value && typeof value === "object") {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

test("C09.4: act saves the moment of the press with the answered word", async () => {
  const mod = await load();
  const { act } = mod;
  const data = deepFreeze({ words: [word("a"), word("b")], groups: [], links: [] });
  const day = "2027-03-01";
  const progress = deepFreeze(startProgress());
  const { save, calls } = fakeSave(true);
  const back = backOfFirst(mod, data, progress, day);
  assert.equal(back.cards.length, 2, "the session has two cards");
  const first = back.cards[back.at];
  const firstAt = "2027-03-01T10:01:30.000Z";
  const after = act(back, { to: "knew" }, data, day, save, firstAt);
  assert.equal(calls.length, 1, "knew on a back saves once");
  assert.ok(first in calls[0].words, "the first word is saved");
  assert.equal(calls[0].words[first].at, firstAt, "the saved word has the moment of the press");
  assert.equal(after.progress.words[first].at, firstAt, "the state holds the moment of the press");

  const second = after.cards[after.at];
  assert.equal(after.at, 1, "the second card is up");
  const turned = act(after, { to: "turn" }, data, day, save);
  const secondAt = "2027-03-01T10:02:00.000Z";
  const done = act(turned, { to: "didNot" }, data, day, save, secondAt);
  assert.equal(calls.length, 2, "didNot on a back saves once more");
  assert.ok(second in calls[1].words, "the second word is saved");
  assert.equal(calls[1].words[second].at, secondAt, "the second answer has its own moment");
  assert.equal(calls[1].words[first].at, firstAt, "the first answer keeps its moment");
  assert.equal(done.progress.words[second].at, secondAt, "the state holds the second moment");

  const old = "2027-02-01T08:00:00.000Z";
  const saved = deepFreeze({
    ...startProgress(),
    words: { a: { box: 1, due: day, misses: 0, started: "2027-02-01", at: old } },
  });
  const refusing = fakeSave(false);
  const dueBack = backOfFirst(mod, data, saved, day);
  assert.equal(dueBack.cards[dueBack.at], "a", "the word with a moment is the card up");
  const refused = act(
    dueBack,
    { to: "knew" },
    data,
    day,
    refusing.save,
    "2027-03-01T10:01:30.000Z",
  );
  assert.equal(refusing.calls.length, 1, "the refused save is tried once");
  assert.equal(refused.progress.words.a.at, old, "a refused save keeps the moment the word had");
});

// What app/sync.js's takeIn gives (the spec's C10.11): the words of a copy merged in, saved once, and
// nothing else changed. Each test loads its modules inside itself, so that a missing function fails by
// an assertion and not by an import error (as tests/offer-view.test.js does). Every expected word is
// written out as text here, never computed with the code under test.
import assert from "node:assert/strict";
import { test } from "node:test";

const DAY = "2027-01-10";
const MOMENT = "2027-01-10T08:00:00.000Z";
const LATER = "2027-01-11T08:00:00.000Z";
const MOMENT2 = "2027-01-10T09:00:00.000Z";

function word(dutch, english) {
  return { dutch, english, example: "", category: "Noun", topic: "Wonen", grammar: "", notes: "" };
}

const data = {
  words: [word("huis", "house"), word("boot", "boat")],
  groups: [{ name: "Wonen", words: ["huis", "boot"] }],
  links: [],
};

// Freezes the value and everything in it, so that a change to it throws in strict mode.
function deepFreeze(value) {
  if (typeof value === "object" && value !== null) {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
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

// The device's progress: huis started and due on DAY, with a non-default pair and the front on Dutch.
function deviceProgress() {
  return {
    version: 2,
    words: {
      huis: { box: 1, due: DAY, misses: 0, started: "2027-01-09", at: "2027-01-09T08:00:00.000Z" },
    },
    pairs: { "huis|house": { box: 2, due: DAY, misses: 1, started: "2027-01-08" } },
    settings: { newPerDay: 8, front: "Dutch" },
  };
}

// The device's state after its first answer: huis answered knew on MOMENT (box 2, due three days on),
// so the card of boot is the next one, and every entry it holds has an at.
async function answeredState(act) {
  const save = fakeSave(true).save;
  const start = { screen: "today", topic: "", message: "", progress: deviceProgress() };
  const card = act(start, { to: "start" }, data, DAY, save, MOMENT);
  const turned = act(card, { to: "turn" }, data, DAY, save, MOMENT);
  return act(turned, { to: "knew" }, data, DAY, save, MOMENT);
}

test("C10.11: takeIn merges the words in, saves once, and changes nothing else on a card", async () => {
  const sync = await import("../app/sync.js");
  const { act } = await import("../app/schedule.js");
  assert.equal(typeof sync.takeIn, "function", "app/sync.js gives no takeIn");
  const state = deepFreeze(await answeredState(act));
  assert.equal(state.progress.words.huis.box, 2, "the device's answer did not move huis to box 2");
  const words = deepFreeze({
    huis: { box: 4, due: "2027-01-24", misses: 0, started: "2027-01-09", at: LATER },
    boot: {
      box: 2,
      due: "2027-01-13",
      misses: 0,
      started: "2027-01-10",
      at: "2027-01-09T09:00:00.000Z",
    },
  });
  const { save, calls } = fakeSave(true);

  const result = sync.takeIn(state, words, save);

  const merged = {
    huis: { box: 4, due: "2027-01-24", misses: 0, started: "2027-01-09", at: LATER },
    boot: {
      box: 2,
      due: "2027-01-13",
      misses: 0,
      started: "2027-01-10",
      at: "2027-01-09T09:00:00.000Z",
    },
  };
  assert.ok("progress" in result, "takeIn gave back no progress");
  assert.deepEqual(result.progress.words, merged, "the words are not the merged ones");
  assert.equal(calls.length, 1, "save was not called once");
  assert.deepEqual(
    calls[0],
    {
      version: 3,
      words: merged,
      pairs: { "huis|house": { box: 2, due: DAY, misses: 1, started: "2027-01-08" } },
      settings: { newPerDay: 8, front: "Dutch" },
      notes: [],
    },
    "save was not called with the merged progress",
  );
  for (const field of ["screen", "cards", "at", "side", "counts", "due", "message"]) {
    assert.ok(field in result, `takeIn dropped ${field}`);
    assert.deepEqual(result[field], state[field], `takeIn changed ${field}`);
  }
  assert.deepEqual(result.progress.settings, state.progress.settings, "the settings changed");
  assert.deepEqual(result.progress.pairs, state.progress.pairs, "the pairs changed");

  const card = result.cards.indexOf("boot");
  assert.notEqual(card, -1, "boot has no card in the session");
  assert.equal(result.at, card, "the card of boot is not the current one");
  const turned = act(result, { to: "turn" }, data, DAY, fakeSave(true).save, MOMENT2);
  const knew = act(turned, { to: "knew" }, data, DAY, fakeSave(true).save, MOMENT2);
  assert.ok(knew.progress.words.boot, "boot has no entry after the answer");
  assert.equal(knew.progress.words.boot.box, 3, "boot's box is not the incoming box 2 plus one");
});

test("C10.11: when nothing changes takeIn gives the state back and does not save", async () => {
  const sync = await import("../app/sync.js");
  const { act } = await import("../app/schedule.js");
  assert.equal(typeof sync.takeIn, "function", "app/sync.js gives no takeIn");
  const state = deepFreeze(await answeredState(act));
  const same = {
    huis: { at: MOMENT, started: "2027-01-09", misses: 0, due: "2027-01-13", box: 2 },
  };
  const earlier = {
    huis: { box: 1, due: DAY, misses: 0, started: "2027-01-09", at: "2027-01-09T08:00:00.000Z" },
  };
  for (const [label, words] of [
    ["words equal to the device's", same],
    ["no words", {}],
    ["an entry that loses to the device's", earlier],
  ]) {
    const { save, calls } = fakeSave(true);
    const result = sync.takeIn(state, deepFreeze(words), save);
    assert.strictEqual(result, state, `${label}: takeIn did not give the state back`);
    assert.equal(calls.length, 0, `${label}: takeIn saved`);
  }
});

test("C10.11: a refused or failing save, or progress that cannot be read, gives the state back", async () => {
  const sync = await import("../app/sync.js");
  const { act } = await import("../app/schedule.js");
  const { firstState } = await import("../app/progress.js");
  assert.equal(typeof sync.takeIn, "function", "app/sync.js gives no takeIn");
  const state = deepFreeze(await answeredState(act));
  const words = deepFreeze({
    boot: {
      box: 2,
      due: "2027-01-13",
      misses: 0,
      started: "2027-01-10",
      at: "2027-01-09T09:00:00.000Z",
    },
  });
  for (const [label, answer] of [
    ["a save that answers false", false],
    ["a save that answers undefined", undefined],
    ["a save that throws", new Error("blocked")],
  ]) {
    const { save, calls } = fakeSave(answer);
    const result = sync.takeIn(state, words, save);
    assert.strictEqual(result, state, `${label}: takeIn did not give the state back`);
    assert.equal(calls.length, 1, `${label}: save was not called once`);
  }
  for (const [label, text] of [
    ["progress that is not json", "not json"],
    ["progress of a newer version", '{"version":4}'],
  ]) {
    const unreadable = deepFreeze(firstState(text));
    const { save, calls } = fakeSave(true);
    const result = sync.takeIn(unreadable, words, save);
    assert.strictEqual(result, unreadable, `${label}: takeIn did not give the state back`);
    assert.equal(calls.length, 0, `${label}: takeIn saved`);
  }
});

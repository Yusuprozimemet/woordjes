// The committed progress (the spec's C08.16 and C12.7): offerOf reads the committed progress
// file's text, and the press loadOffer loads it. Each test loads its module inside itself, so that
// a missing function fails by an assertion and not by an import error (as tests/backup.test.js does).
import assert from "node:assert/strict";
import { test } from "node:test";

const DAY = "2027-01-02";
const NOT_SAVED = "Not saved. The phone refused to store it.";
const CANNOT_READ = "The saved progress cannot be read.";
const NEWER = "This progress was saved by a newer version of the page.";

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
    },
    pairs: {},
    settings: { newPerDay: 5, front: "Dutch" },
  };
}

function blankV3() {
  return { ...blank(), version: 3, notes: [] };
}

function heldV3() {
  return { ...held(), version: 3, notes: [] };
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

test("C12.7: offerOf gives the saved day and progress of a file with a word, its notes kept, and null for anything else", async () => {
  const mod = await import("../app/progress.js");
  assert.equal(typeof mod.offerOf, "function", "no offerOf");
  assert.deepEqual(
    mod.offerOf(JSON.stringify({ app: "woordjes", saved: DAY, progress: held() })),
    { saved: DAY, progress: heldV3() },
    "offerOf does not give the saved day and progress of a file of version 2 with a word",
  );
  assert.deepEqual(
    mod.offerOf(mod.backupOf(held(), DAY).text),
    { saved: DAY, progress: heldV3() },
    "offerOf does not give the saved day and progress of a file with a word",
  );
  const withNotes = {
    ...heldV3(),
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
  assert.deepEqual(
    mod.offerOf(mod.backupOf(withNotes, DAY).text),
    { saved: DAY, progress: withNotes },
    "offerOf does not give the saved day and progress of a file with a word and its notes",
  );
  const refused = [
    ["a failed fetch", null],
    ["a text that is not JSON", "not json"],
    [
      "a file of version 4",
      JSON.stringify({ app: "woordjes", saved: DAY, progress: { ...held(), version: 4 } }),
    ],
    ["a file with no words", mod.backupOf(blankV3(), DAY).text],
    [
      "a file with a note and no word",
      mod.backupOf(
        {
          ...blank(),
          notes: [
            {
              id: "2027-01-01T09:31:00.000Z-a1",
              word: "huis",
              text: "het huis is groot",
              at: "2027-01-01T09:31:00.000Z",
            },
          ],
        },
        DAY,
      ).text,
    ],
    [
      "a file whose notes are null",
      JSON.stringify({ app: "woordjes", saved: DAY, progress: { ...heldV3(), notes: null } }),
    ],
  ];
  for (const [label, text] of refused) {
    assert.equal(mod.offerOf(text), null, `${label} is an offer`);
  }
});

test("C08.16: loadOffer loads the offer over no words or unreadable progress, on Today only", async () => {
  const { act } = await import("../app/schedule.js");
  const { firstState } = await import("../app/progress.js");
  const offer = { saved: DAY, progress: held() };
  const data = { words: [], groups: [], links: [], offer };
  const toToday = { screen: "today", topic: "", message: "", progress: held() };

  const empty = { screen: "today", topic: "", message: "", progress: blank() };
  const one = fakeSave(true);
  const got = act(empty, { to: "loadOffer" }, data, DAY, one.save);
  assert.equal(one.calls.length, 1, "loadOffer over progress with no words did not save once");
  assert.deepEqual(
    one.calls[0],
    held(),
    "loadOffer over progress with no words saved another progress",
  );
  assert.deepEqual(
    got,
    toToday,
    "loadOffer over progress with no words did not open Today on the offer",
  );

  // The unreadable state as the page opens on it, so that its problem is progress.js's own sentence.
  const broken = firstState("not json");
  assert.equal(broken.problem, CANNOT_READ, "firstState does not give the unreadable problem");
  const two = fakeSave(true);
  const back = act(broken, { to: "loadOffer" }, data, DAY, two.save);
  assert.equal(two.calls.length, 1, "loadOffer over unreadable progress did not save once");
  assert.deepEqual(
    two.calls[0],
    held(),
    "loadOffer over unreadable progress saved another progress",
  );
  assert.deepEqual(
    back,
    toToday,
    "loadOffer over unreadable progress did not open Today on the offer",
  );

  const no = fakeSave(false);
  assert.deepEqual(
    act(empty, { to: "loadOffer" }, data, DAY, no.save),
    { ...empty, message: NOT_SAVED },
    "a refused save of the offer did not keep Today with the message",
  );
  assert.equal(no.calls.length, 1, "a refused save of the offer was not tried once");
  const full = fakeSave(new Error("full"));
  assert.deepEqual(
    act(broken, { to: "loadOffer" }, data, DAY, full.save),
    { ...broken, message: NOT_SAVED },
    "a save of the offer that throws did not keep the state with the message",
  );

  const kept = [
    ["no offer", empty, { words: [], groups: [], links: [] }],
    ["the offer null", empty, { ...data, offer: null }],
    ["a word in the progress", { ...toToday }, data],
    ["another screen", { screen: "words", search: "", progress: blank() }, data],
    [
      "the newer version",
      { screen: "today", topic: "", message: "", progress: null, problem: NEWER },
      data,
    ],
  ];
  for (const [label, state, given] of kept) {
    const saved = fakeSave(true);
    assert.deepEqual(
      act(state, { to: "loadOffer" }, given, DAY, saved.save),
      state,
      `loadOffer given back ${label} changed the state`,
    );
    assert.equal(saved.calls.length, 0, `loadOffer given back ${label} saved`);
  }
});

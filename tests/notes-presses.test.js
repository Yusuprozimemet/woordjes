// The presses on a card's back that write a note (the spec's C12.18 to C12.22): typing, adding,
// changing, saving and deleting a note, the answer and the stop that keep what was typed, and the
// offer that brings the device's notes along. Each test loads its module inside itself, so that a
// missing function fails by an assertion and not by an import error.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load() {
  const mod = await import("../app/schedule.js");
  assert.equal(typeof mod.act, "function", "no act");
  return mod;
}

const DAY = "2027-03-01";
const AT = "2027-03-01T10:00:00.000Z";
const LATER = "2027-03-01T11:00:00.000Z";
const NOT_SAVED = "Not saved. The phone refused to store it.";

const zeros = { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 };

const w = (dutch) => ({ dutch, english: dutch, topic: "T", learned: "" });

const kat1 = { id: "n0", word: "de kat", text: "old", at: "2027-02-01T08:00:00.000Z" };
const huis1 = { id: "h0", word: "het huis", text: "house", at: "2027-02-01T08:00:00.000Z" };
const gone = { id: "g0", word: "de kat", at: "2027-02-02T08:00:00.000Z", deleted: true };

function deepFreeze(value) {
  if (value && typeof value === "object") {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

const data = deepFreeze({ words: [w("de kat"), w("het huis")], groups: [], links: [] });

function progressWith(notes, words = {}) {
  return { version: 3, words, pairs: {}, settings: { newPerDay: 8, front: "English" }, notes };
}

// The back of the first card of two, as a session holds it.
function back(progress, extra = {}) {
  return {
    screen: "card",
    cards: ["de kat", "het huis"],
    due: 0,
    at: 0,
    side: "back",
    message: "",
    counts: zeros,
    progress,
    ...extra,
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

test("C12.18: a press that types keeps the text on the back, and saves nothing", async () => {
  const mod = await load();
  const { act } = mod;
  const { save, calls } = fakeSave(true);
  const state = deepFreeze(back(progressWith([kat1])));
  const typed = act(state, { to: "typeNote", text: "wa" }, data, DAY, save, AT);
  assert.equal(typed.typed, "wa", "the typed text is kept on the back");
  assert.deepEqual(
    { ...typed, typed: undefined },
    { ...state, typed: undefined },
    "typing keeps every other key of the back",
  );
  const open = deepFreeze(
    back(progressWith([kat1]), { editing: { id: "n0", text: "old", was: "old" } }),
  );
  const changed = act(open, { to: "typeNote", note: "n0", text: "new" }, data, DAY, save, AT);
  assert.equal(changed.editing?.text, "new", "the open note takes the typed text");
  assert.equal(changed.editing?.was, "old", "the open note keeps what it was");
  assert.equal(calls.length, 0, "typing saves nothing");
  const front = deepFreeze({ ...back(progressWith([kat1])), side: "front" });
  assert.ok(
    act(front, { to: "typeNote", text: "wa" }, data, DAY, save, AT) === front,
    "a press on the front leaves the state as it was",
  );
  const today = deepFreeze({
    screen: "today",
    topic: "",
    message: "",
    progress: progressWith([kat1]),
  });
  assert.ok(
    act(today, { to: "typeNote", text: "wa" }, data, DAY, save, AT) === today,
    "a press on Today leaves the state as it was",
  );
  assert.ok(
    act(open, { to: "typeNote", note: "h0", text: "x" }, data, DAY, save, AT) === open,
    "a note that is not open is not typed into",
  );
});

test("C12.19: addNote saves the typed text as a note of the word on the back, and nothing else", async () => {
  const mod = await load();
  const { act } = mod;
  const progress = progressWith([kat1, huis1], {
    "de kat": { box: 1, due: "2027-03-02", misses: 0, started: DAY },
  });
  const typed = deepFreeze(back(progress, { typed: "  waarom de?  " }));
  const s = fakeSave(true);
  const got = act(typed, { to: "addNote", id: "n1" }, data, DAY, s.save, AT);
  assert.equal(s.calls.length, 1, "addNote saves the new note once");
  assert.deepEqual(
    s.calls[0]?.notes,
    [kat1, huis1, { id: "n1", word: "de kat", text: "waarom de?", at: AT }],
    "the saved notes hold the typed note at the end",
  );
  assert.deepEqual(
    { ...s.calls[0], notes: undefined },
    { ...progress, notes: undefined },
    "the saved words, pairs and settings are as they were",
  );
  assert.deepEqual(
    got,
    { ...typed, typed: "", message: "", progress: s.calls[0] },
    "the state keeps the saved progress and clears the typed text",
  );
  const all = progressWith([kat1, gone, huis1]);
  const nothing = [
    [back(all, { typed: "" }), { to: "addNote", id: "n1" }],
    [back(all, { typed: "  " }), { to: "addNote", id: "n1" }],
    [back(all, { typed: "x" }), { to: "addNote", id: "n0" }],
    [back(all, { typed: "x" }), { to: "addNote", id: "g0" }],
    [back(all, { typed: "x" }), { to: "addNote" }],
    [
      { ...back(all, { typed: "x" }), side: "front" },
      { to: "addNote", id: "n1" },
    ],
  ];
  for (const [state, action] of nothing) {
    const frozen = deepFreeze(state);
    const probe = fakeSave(true);
    assert.ok(
      act(frozen, action, data, DAY, probe.save, AT) === frozen && probe.calls.length === 0,
      "a blank, a taken id or the front adds nothing",
    );
  }
  for (const answer of [false, new Error("full")]) {
    const refusing = fakeSave(answer);
    const out = act(typed, { to: "addNote", id: "n1" }, data, DAY, refusing.save, AT);
    assert.deepEqual(
      out,
      { ...typed, message: NOT_SAVED },
      "a refused note keeps the typed text and the progress",
    );
  }
});

test("C12.20: changeNote opens a note of the word on the back, saveNote and deleteNote save it, and cancelNote closes it", async () => {
  const mod = await load();
  const { act } = mod;
  const progress = progressWith([kat1, gone, huis1]);
  const state = deepFreeze(back(progress));
  const so = fakeSave(true);
  const opened = act(state, { to: "changeNote", note: "n0" }, data, DAY, so.save, AT);
  assert.equal(so.calls.length, 0, "changeNote calls no save");
  assert.deepEqual(
    opened.editing,
    { id: "n0", text: "old", was: "old" },
    "changeNote opens the note of the word on the back",
  );
  for (const note of ["g0", "h0", "zz"]) {
    const probe = fakeSave(true);
    assert.ok(
      act(state, { to: "changeNote", note }, data, DAY, probe.save, AT) === state &&
        probe.calls.length === 0,
      "changeNote opens only a text of the word on the back",
    );
  }
  const open = deepFreeze(back(progress, { editing: { id: "n0", text: "old", was: "old" } }));
  const sc = fakeSave(true);
  const cancelled = act(open, { to: "cancelNote" }, data, DAY, sc.save, AT);
  assert.ok(!("editing" in cancelled), "cancelNote closes the open note");
  assert.equal(sc.calls.length, 0, "cancelNote calls no save");

  const typing = deepFreeze(back(progress, { editing: { id: "n0", text: "  new  ", was: "old" } }));
  const s = fakeSave(true);
  const saved = act(typing, { to: "saveNote" }, data, DAY, s.save, AT);
  assert.equal(s.calls.length, 1, "saveNote saves the open note once");
  assert.deepEqual(
    s.calls[0]?.notes,
    [{ id: "n0", word: "de kat", text: "new", at: AT }, gone, huis1],
    "saveNote puts the trimmed text in the place of the note",
  );
  assert.ok(!("editing" in saved), "saveNote closes the note it saved");

  const blank = deepFreeze(back(progress, { editing: { id: "n0", text: "  ", was: "old" } }));
  const sb = fakeSave(true);
  assert.ok(
    act(blank, { to: "saveNote" }, data, DAY, sb.save, AT) === blank && sb.calls.length === 0,
    "a blank open note is not saved",
  );

  const newer = { ...kat1, text: "newer", at: LATER };
  const unchanged = deepFreeze(
    back(progressWith([newer, gone, huis1]), { editing: { id: "n0", text: "old", was: "old" } }),
  );
  const su = fakeSave(true);
  const kept = act(unchanged, { to: "saveNote" }, data, DAY, su.save, AT);
  assert.ok(!("editing" in kept), "an unchanged open note closes without a save");
  assert.equal(su.calls.length, 0, "an unchanged open note saves nothing");
  assert.deepEqual(kept.progress.notes[0], newer, "the note the list holds is kept as it is");

  const del = deepFreeze(back(progress, { editing: { id: "n0", text: "old", was: "old" } }));
  const sd = fakeSave(true);
  const deleted = act(del, { to: "deleteNote" }, data, DAY, sd.save, AT);
  assert.equal(sd.calls.length, 1, "deleteNote saves the marker once");
  const marker = sd.calls[0]?.notes?.[0];
  assert.deepEqual(
    marker,
    { id: "n0", word: "de kat", at: AT, deleted: true },
    "the marker keeps the id, the word and the moment",
  );
  assert.ok(!("text" in marker), "the marker holds no text");
  assert.ok(!("editing" in deleted), "deleteNote closes the note it deleted");

  for (const answer of [false, new Error("full")]) {
    const refusingSave = fakeSave(answer);
    const out = act(typing, { to: "saveNote" }, data, DAY, refusingSave.save, AT);
    assert.deepEqual(
      out,
      { ...typing, message: NOT_SAVED },
      "a refused saveNote keeps the open note",
    );
    const refusingDelete = fakeSave(answer);
    const gone2 = act(del, { to: "deleteNote" }, data, DAY, refusingDelete.save, AT);
    assert.deepEqual(
      gone2,
      { ...del, message: NOT_SAVED },
      "a refused deleteNote keeps the open note",
    );
  }

  for (const id of ["g0", "x9"]) {
    const edit = deepFreeze(back(progress, { editing: { id, text: "y", was: "x" } }));
    const probe = fakeSave(true);
    const r1 = act(edit, { to: "saveNote" }, data, DAY, probe.save, AT);
    const r2 = act(edit, { to: "deleteNote" }, data, DAY, probe.save, AT);
    assert.ok(
      !("editing" in r1) && !("editing" in r2) && probe.calls.length === 0,
      "a note that is a marker or not in the list is closed, not saved",
    );
  }
});

test("C12.21: knew, didNot and stop save the typed note with the answer, and keep an open note's text", async () => {
  const mod = await load();
  const { act } = mod;
  const typed = deepFreeze(back(progressWith([kat1, huis1]), { typed: "later" }));
  for (const to of ["knew", "didNot"]) {
    const s = fakeSave(true);
    const got = act(typed, { to, id: "n1" }, data, DAY, s.save, AT);
    assert.equal(s.calls.length, 1, "the answer saves once");
    assert.deepEqual(
      s.calls[0]?.notes,
      [kat1, huis1, { id: "n1", word: "de kat", text: "later", at: AT }],
      "the answer saves the typed note with the word",
    );
    assert.equal(
      s.calls[0]?.words?.["de kat"]?.at,
      AT,
      "the answered word is saved with the moment",
    );
    assert.equal(got.at, 1, "the answer goes on to the second card");
    assert.ok(
      !("typed" in got) && !("editing" in got),
      "the next front holds no typed text and no open note",
    );
  }

  const edited = deepFreeze(
    back(progressWith([kat1, huis1]), { editing: { id: "n0", text: "changed", was: "old" } }),
  );
  const s2 = fakeSave(true);
  const next = act(edited, { to: "knew", id: "n1" }, data, DAY, s2.save, AT);
  assert.ok(
    next.side === "front" && !("editing" in next),
    "the next front drops the note that was open",
  );
  assert.equal(s2.calls.length, 1, "the open note is saved with the answer once");
  assert.deepEqual(
    s2.calls[0]?.notes?.[0],
    { ...kat1, text: "changed", at: AT },
    "the open note text is saved with the answer",
  );
  assert.equal(s2.calls[0]?.words?.["de kat"]?.at, AT, "the word is answered with the open note");

  const newer = { ...kat1, text: "newer", at: LATER };
  const stale = deepFreeze(
    back(progressWith([newer, huis1]), { editing: { id: "n0", text: "old", was: "old" } }),
  );
  const s3 = fakeSave(true);
  act(stale, { to: "knew", id: "n1" }, data, DAY, s3.save, AT);
  assert.deepEqual(
    s3.calls[0]?.notes?.[0],
    newer,
    "an unchanged open note is saved as the list holds it",
  );

  for (const editing of [
    { id: "g0", text: "y", was: "x" },
    { id: "n0", text: "  ", was: "old" },
  ]) {
    const list = [kat1, gone, huis1];
    const sk = fakeSave(true);
    act(deepFreeze(back(progressWith(list), { editing })), { to: "knew" }, data, DAY, sk.save, AT);
    assert.deepEqual(sk.calls[0]?.notes, list, "a marker or a blank open note is not kept");
  }

  const s4 = fakeSave(true);
  const done = act(typed, { to: "stop", id: "n1" }, data, DAY, s4.save, AT);
  assert.equal(s4.calls.length, 1, "stop saves the typed note once");
  assert.equal(done.screen, "done", "stop with a typed note goes to the done screen");
  assert.deepEqual(done.progress, s4.calls[0], "the done screen holds the saved progress");

  const plain = deepFreeze(back(progressWith([kat1, huis1])));
  const s5 = fakeSave(true);
  const ended = act(plain, { to: "stop", id: "n1" }, data, DAY, s5.save, AT);
  assert.equal(s5.calls.length, 0, "stop with nothing typed saves nothing");
  assert.deepEqual(
    ended,
    { screen: "done", of: 2, counts: zeros, progress: plain.progress },
    "stop with nothing typed gives the done screen as today",
  );

  for (const answer of [false, new Error("full")]) {
    const refused = act(typed, { to: "knew", id: "n1" }, data, DAY, fakeSave(answer).save, AT);
    assert.deepEqual(
      refused,
      { ...typed, message: NOT_SAVED },
      "a refused answer keeps the typed text and the counts",
    );
    const stopped = act(typed, { to: "stop", id: "n1" }, data, DAY, fakeSave(answer).save, AT);
    assert.deepEqual(
      stopped,
      { ...typed, message: NOT_SAVED },
      "a refused stop keeps the typed text",
    );
  }
});

test("C12.22: loadOffer saves the offer with the notes this device holds, merged by id", async () => {
  const mod = await load();
  const { act } = mod;
  const O = progressWith([huis1], { "het huis": { box: 1, due: DAY, misses: 0, started: DAY } });
  const offered = deepFreeze({ ...data, offer: { saved: DAY, progress: O } });
  const today = deepFreeze({
    screen: "today",
    topic: "",
    message: "",
    progress: progressWith([kat1]),
  });
  const s = fakeSave(true);
  const got = act(today, { to: "loadOffer" }, offered, DAY, s.save, AT);
  assert.equal(s.calls.length, 1, "loadOffer saves the offer once");
  assert.deepEqual(
    s.calls[0]?.notes,
    [huis1, kat1],
    "the saved offer holds the notes of both lists sorted by id",
  );
  assert.deepEqual(
    got,
    { screen: "today", topic: "", message: "", progress: { ...O, notes: [huis1, kat1] } },
    "loadOffer opens Today on the merged progress",
  );

  const empty = deepFreeze({ screen: "today", topic: "", message: "", progress: progressWith([]) });
  const s2 = fakeSave(true);
  act(empty, { to: "loadOffer" }, offered, DAY, s2.save, AT);
  assert.deepEqual(s2.calls[0], O, "with no notes here the offer is saved as it is");

  const unreadable = deepFreeze({
    screen: "today",
    topic: "",
    message: "",
    progress: null,
    problem: "The saved progress cannot be read.",
  });
  const s3 = fakeSave(true);
  act(unreadable, { to: "loadOffer" }, offered, DAY, s3.save, AT);
  assert.deepEqual(s3.calls[0], O, "over unreadable progress the offer is saved as it is");
});

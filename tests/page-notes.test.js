// The box on a word's page (the spec's Day 13, C13.3 to C13.7): the presses of the box and the leaving
// presses of a page, the page with a problem, and the box that wordView and cardView draw. A page is
// given to act and to the views as a state, with a save fake that records what it is handed. Every
// expected value is written out here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { act } from "../app/schedule.js";
import { cardView, pageView, wordView } from "../app/views.js";

const DAY = "2027-03-01";
const MOMENT = "2027-03-01T10:00:00.000Z";
const NOT_SAVED = "Not saved. The phone refused to store it.";
const UNREADABLE = "The saved progress cannot be read.";
const zeros = { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 };

function deepFreeze(value) {
  if (value && typeof value === "object") {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

const word = (dutch, english) => ({
  dutch,
  english,
  example: `een ${dutch}`,
  category: "Noun",
  topic: "Werk",
  grammar: "",
  notes: "",
  learned: "",
});

const data = deepFreeze({
  words: [
    word("de kat", "the cat"),
    word("de hond", "the dog"),
    word("het huis", "the house"),
    word("alleen", "alone"),
  ],
  groups: [
    { name: "Dieren", words: ["de kat", "de hond"] },
    { name: "Thuis", words: ["het huis"] },
  ],
  links: [{ from: "de kat", to: "de hond", kind: "synoniem", note: "", sentence: "", other: "" }],
});

const K1 = { id: "k1", word: "de kat", text: "eerste", at: "2027-01-01T00:00:00.000Z" };
const H1 = { id: "h1", word: "de hond", text: "ander", at: "2027-01-01T00:00:00.000Z" };
const K0 = { id: "k0", word: "de kat", at: "2027-01-01T00:00:00.000Z", deleted: true };
const K3 = { id: "k3", word: "de kat", text: "derde", at: "2027-01-03T00:00:00.000Z" };

const P0 = deepFreeze({
  version: 3,
  words: { "de hond": { box: 2, due: "2027-03-04", misses: 0, started: "2027-02-01" } },
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
  notes: [K1, H1, K0],
});

// The page of de kat with the progress P0, and what the case adds to it.
const onPage = (extra = {}) => ({ screen: "word", dutch: "de kat", progress: P0, ...extra });

// A save fake that records each progress handed to it. It answers `answer`, or throws it when it is an Error.
function recorder(answer = true) {
  const calls = [];
  const save = (progress) => {
    calls.push(progress);
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { calls, save };
}

// The my-notes section of a page's HTML, or "" when it has none.
function sectionOf(html) {
  const start = html.indexOf('<section class="my-notes">');
  if (start < 0) return "";
  return html.slice(start, html.indexOf("</section>", start) + "</section>".length);
}

test("C13.3: typeNote keeps the text on a word's page and saves nothing; addNote saves it as a note of the page's word, and a refused save keeps it", () => {
  const page = deepFreeze(onPage());
  const typing = recorder();
  const typed = act(page, { to: "typeNote", text: "add: serieus" }, data, DAY, typing.save, MOMENT);
  assert.notStrictEqual(typed, page, "act gives the state back for typeNote");
  assert.deepEqual(
    typed,
    onPage({ typed: "add: serieus" }),
    "typeNote does not keep the text on the page",
  );
  assert.equal(typing.calls.length, 0, "typeNote saved");

  const pending = deepFreeze(onPage({ typed: "  add: serieus  " }));
  const saved = recorder();
  const added = act(pending, { to: "addNote", id: "n1" }, data, DAY, saved.save, MOMENT);
  assert.equal(saved.calls.length, 1, "addNote does not save once");
  assert.deepEqual(
    saved.calls[0],
    { ...P0, notes: [K1, H1, K0, { id: "n1", word: "de kat", text: "add: serieus", at: MOMENT }] },
    "addNote does not add the note of the page's word after the earlier notes, the rest as it was",
  );
  assert.deepEqual(
    added,
    { screen: "word", dutch: "de kat", progress: saved.calls[0], typed: "", message: "" },
    "addNote does not give the page with the saved progress and no typed text",
  );

  const blank = deepFreeze(onPage({ typed: "   " }));
  const none = recorder();
  assert.strictEqual(
    act(blank, { to: "addNote", id: "n1" }, data, DAY, none.save, MOMENT),
    blank,
    "a blank text does not give the page back",
  );
  assert.equal(none.calls.length, 0, "a blank text saved");

  for (const answer of [false, new Error("storage")]) {
    const refused = recorder(answer);
    assert.deepEqual(
      act(pending, { to: "addNote", id: "n1" }, data, DAY, refused.save, MOMENT),
      { ...pending, message: NOT_SAVED },
      `a refused save (${answer === false ? "false" : "a throw"}) does not keep the typed text and the progress`,
    );
  }
});

test("C13.4: changeNote opens a text of the page's word, and gives the page back for a marker, another word's note or none; saveNote, deleteNote and cancelNote write or close it", () => {
  const page = deepFreeze(onPage());
  const quiet = recorder();
  const opened = act(page, { to: "changeNote", note: "k1" }, data, DAY, quiet.save, MOMENT);
  assert.notStrictEqual(opened, page, "act gives the state back for changeNote");
  assert.deepEqual(
    opened,
    onPage({ editing: { id: "k1", text: "eerste", was: "eerste" } }),
    "changeNote does not open the note as its text",
  );
  for (const note of ["k0", "h1", "zz"]) {
    assert.strictEqual(
      act(page, { to: "changeNote", note }, data, DAY, quiet.save, MOMENT),
      page,
      `changeNote of ${note}, no text of the page's word, gives another page`,
    );
  }

  const typing = act(
    opened,
    { to: "typeNote", note: "k1", text: "tweede" },
    data,
    DAY,
    quiet.save,
    MOMENT,
  );
  const saved = recorder();
  const changed = act(typing, { to: "saveNote" }, data, DAY, saved.save, MOMENT);
  assert.equal(saved.calls.length, 1, "saveNote does not save once");
  assert.deepEqual(
    saved.calls[0],
    { ...P0, notes: [{ id: "k1", word: "de kat", text: "tweede", at: MOMENT }, H1, K0] },
    "saveNote does not save the changed text with the press's moment",
  );
  assert.deepEqual(
    changed,
    { screen: "word", dutch: "de kat", progress: saved.calls[0], message: "" },
    "saveNote does not close the note",
  );

  const removed = recorder();
  act(opened, { to: "deleteNote" }, data, DAY, removed.save, MOMENT);
  assert.equal(removed.calls.length, 1, "deleteNote does not save once");
  assert.deepEqual(
    removed.calls[0],
    { ...P0, notes: [{ id: "k1", word: "de kat", at: MOMENT, deleted: true }, H1, K0] },
    "deleteNote does not turn the note into a marker with the press's moment",
  );

  const cancel = recorder();
  assert.deepEqual(
    act(opened, { to: "cancelNote" }, data, DAY, cancel.save, MOMENT),
    { screen: "word", dutch: "de kat", progress: P0 },
    "cancelNote does not close the note",
  );
  assert.equal(cancel.calls.length, 0, "cancelNote saved");
});

test("C13.5: back, next, word, today, maps and words save the typed note and give the screen they give, with no typed text and no open note", () => {
  const SAVED = {
    ...P0,
    notes: [K1, H1, K0, { id: "n9", word: "de kat", text: "later", at: MOMENT }],
  };
  const typed = deepFreeze(onPage({ typed: "later" }));
  const moves = [
    [
      { to: "back", id: "n9" },
      { screen: "group", name: "Dieren", progress: SAVED },
    ],
    [
      { to: "next", id: "n9" },
      { screen: "word", dutch: "de hond", progress: SAVED },
    ],
    [
      { to: "word", dutch: "de hond", id: "n9" },
      { screen: "word", dutch: "de hond", progress: SAVED },
    ],
    [
      { to: "today", id: "n9" },
      { screen: "today", topic: "", message: "", progress: SAVED },
    ],
    [
      { to: "maps", id: "n9" },
      { screen: "maps", progress: SAVED },
    ],
    [
      { to: "words", id: "n9" },
      { screen: "words", search: "", progress: SAVED },
    ],
  ];
  for (const [action, result] of moves) {
    const saved = recorder();
    const got = act(typed, action, data, DAY, saved.save, MOMENT);
    assert.equal(saved.calls.length, 1, `${action.to} calls no save`);
    assert.deepEqual(saved.calls[0], SAVED, `${action.to} does not save the typed note`);
    assert.deepEqual(got, result, `${action.to} does not give its screen with the progress`);
  }

  const changed = deepFreeze(
    onPage({ typed: "later", editing: { id: "k1", text: "nieuw", was: "eerste" } }),
  );
  const both = recorder();
  act(changed, { to: "back", id: "n9" }, data, DAY, both.save, MOMENT);
  assert.equal(both.calls.length, 1, "back does not save the new note and the changed one once");
  assert.deepEqual(
    both.calls[0].notes,
    [
      { id: "k1", word: "de kat", text: "nieuw", at: MOMENT },
      H1,
      K0,
      { id: "n9", word: "de kat", text: "later", at: MOMENT },
    ],
    "back does not save the changed text with the typed note",
  );

  const changedOnly = deepFreeze(onPage({ editing: { id: "k1", text: "nieuw", was: "eerste" } }));
  const onlyOpen = recorder();
  act(changedOnly, { to: "back", id: "n9" }, data, DAY, onlyOpen.save, MOMENT);
  assert.equal(onlyOpen.calls.length, 1, "back with only an open note changed does not save once");
  assert.deepEqual(
    onlyOpen.calls[0],
    { ...P0, notes: [{ id: "k1", word: "de kat", text: "nieuw", at: MOMENT }, H1, K0] },
    "back with only an open note changed does not save its text",
  );

  const unchanged = deepFreeze(onPage({ editing: { id: "k1", text: "eerste", was: "eerste" } }));
  const still = recorder();
  const kept = act(unchanged, { to: "back", id: "n9" }, data, DAY, still.save, MOMENT);
  assert.equal(still.calls.length, 0, "an open note that is not changed is saved");
  assert.deepEqual(
    kept,
    { screen: "group", name: "Dieren", progress: P0 },
    "back gives another page",
  );
  assert.strictEqual(kept.progress, P0, "back made a new progress with nothing to save");

  const empty = deepFreeze(onPage({ typed: "" }));
  const nothing = recorder();
  assert.deepEqual(
    act(empty, { to: "back", id: "n9" }, data, DAY, nothing.save, MOMENT),
    { screen: "group", name: "Dieren", progress: P0 },
    "back with nothing typed gives another page",
  );
  assert.equal(nothing.calls.length, 0, "back with nothing typed saved");

  for (const answer of [false, new Error("storage")]) {
    for (const action of [
      { to: "back", id: "n9" },
      { to: "maps", id: "n9" },
    ]) {
      const refused = recorder(answer);
      assert.deepEqual(
        act(changed, action, data, DAY, refused.save, MOMENT),
        { ...changed, message: NOT_SAVED },
        `${action.to} does not keep the page when the save is refused (${answer === false ? "false" : "a throw"})`,
      );
    }
  }

  const unknown = recorder();
  assert.strictEqual(
    act(typed, { to: "word", dutch: "zz", id: "n9" }, data, DAY, unknown.save, MOMENT),
    typed,
    "a word the list does not have gives another page",
  );
  assert.equal(unknown.calls.length, 0, "a word the list does not have saved");

  const alone = deepFreeze({ screen: "word", dutch: "alleen", progress: P0, typed: "later" });
  const solo = recorder();
  assert.strictEqual(
    act(alone, { to: "next", id: "n9" }, data, DAY, solo.save, MOMENT),
    alone,
    "next on a word in no group gives another page",
  );
  assert.equal(solo.calls.length, 0, "next on a word in no group saved");

  const lone = deepFreeze({ screen: "word", dutch: "het huis", progress: P0, typed: "later" });
  const one = recorder();
  const moved = act(lone, { to: "next", id: "n9" }, data, DAY, one.save, MOMENT);
  assert.equal(one.calls.length, 1, "next on the one word of its group does not save once");
  assert.deepEqual(
    one.calls[0].notes,
    [K1, H1, K0, { id: "n9", word: "het huis", text: "later", at: MOMENT }],
    "next on the one word of its group does not save the note of that word",
  );
  assert.deepEqual(
    moved,
    { screen: "word", dutch: "het huis", progress: one.calls[0] },
    "next on the one word of its group does not give that word's page with no typed text",
  );
});

test("C13.6: with a problem and no progress, the box's six presses give the page back, back keeps the problem, and the page of the word has no my-notes", () => {
  const problem = deepFreeze({
    screen: "word",
    dutch: "de kat",
    progress: null,
    problem: UNREADABLE,
    typed: "later",
  });
  const saved = recorder();
  const presses = [
    { to: "typeNote", text: "x" },
    { to: "addNote", id: "n1" },
    { to: "changeNote", note: "k1" },
    { to: "saveNote" },
    { to: "deleteNote" },
    { to: "cancelNote" },
  ];
  for (const press of presses) {
    assert.strictEqual(
      act(problem, press, data, DAY, saved.save, MOMENT),
      problem,
      `${press.to} with a problem gives another page`,
    );
  }
  assert.deepEqual(
    act(problem, { to: "back", id: "n9" }, data, DAY, saved.save, MOMENT),
    { screen: "group", name: "Dieren", progress: null, problem: UNREADABLE },
    "back with a problem does not keep the problem",
  );
  assert.equal(saved.calls.length, 0, "a press with a problem saved");
  assert.ok(
    pageView(problem, data, DAY).includes('<h2 lang="nl">de kat</h2>'),
    "the page with a problem does not show the word",
  );
  assert.ok(
    !pageView(problem, data, DAY).includes('class="my-notes"'),
    "the page with a problem holds my-notes",
  );
  const normal = deepFreeze({ screen: "word", dutch: "de kat", progress: P0 });
  assert.ok(
    pageView(normal, data, DAY).includes('class="my-notes"'),
    "the normal page holds no my-notes",
  );
});

test("C13.7: wordView draws the box between the word and the linked words, with the notes of the word, the new note's field, the open note and the message", () => {
  const PN = deepFreeze({ ...P0, notes: [K3, H1, K0, K1] });
  const state = { screen: "word", dutch: "de kat", progress: PN };
  const shown = wordView("de kat", data, state);
  assert.ok(shown.includes('class="my-notes"'), "the page holds no my-notes");
  const at = {
    box: shown.indexOf('class="word box'),
    notes: shown.indexOf('class="my-notes"'),
    near: shown.indexOf('class="neighbours"'),
  };
  assert.ok(
    at.box >= 0 && at.box < at.notes && at.notes < at.near,
    "my-notes is not between the word's box and its linked words",
  );
  const section = sectionOf(shown);
  assert.ok(
    section.indexOf("eerste") >= 0 && section.indexOf("eerste") < section.indexOf("derde"),
    "the list does not show eerste before derde",
  );
  assert.ok(!section.includes("ander"), "the list shows another word's note");
  assert.equal(section.split("<li>").length - 1, 2, "the list does not have 2 items");

  const typed = sectionOf(wordView("de kat", data, { ...state, typed: "half" }));
  assert.ok(
    typed.includes('aria-label="A new note">half</textarea>'),
    "the new note's field does not hold what was typed",
  );

  const open = { id: "k1", text: "veranderd", was: "eerste" };
  const editing = sectionOf(wordView("de kat", data, { ...state, editing: open }));
  assert.ok(
    editing.includes('data-note="k1" aria-label="This note">veranderd</textarea>'),
    "the open note is not drawn as its field",
  );
  for (const button of [
    '<button data-to="saveNote">Save</button>',
    '<button data-to="deleteNote">Delete</button>',
    '<button data-to="cancelNote">Cancel</button>',
  ]) {
    assert.ok(editing.includes(button), `the open note has no ${button}`);
  }

  const card = {
    screen: "card",
    cards: ["de kat"],
    due: 0,
    at: 0,
    side: "back",
    message: "",
    counts: zeros,
    progress: PN,
    typed: "half",
    editing: open,
  };
  assert.equal(
    sectionOf(wordView("de kat", data, { ...state, typed: "half", editing: open })),
    sectionOf(cardView(card, data)),
    "the box of a word's page is not the box of a card's back",
  );

  const withMessage = wordView("de kat", data, { ...state, message: "<b>x</b>" });
  const after = withMessage.slice(withMessage.indexOf("</section>") + "</section>".length);
  assert.ok(
    after.startsWith('<p class="message">&lt;b&gt;x&lt;/b&gt;</p>'),
    "the message does not follow the box, escaped",
  );
  assert.ok(
    !wordView("de kat", data, { ...state, message: "" }).includes('class="message"'),
    "an empty message is drawn",
  );
  assert.ok(
    !wordView("de kat", data, state).includes('class="message"'),
    "a page with no message draws one",
  );

  const lone = wordView("het huis", data, { screen: "word", dutch: "het huis", progress: PN });
  assert.ok(
    lone.includes('class="my-notes"') &&
      lone.indexOf('class="my-notes"') < lone.indexOf("No linked words."),
    "my-notes of a word with no links does not come before No linked words.",
  );

  assert.ok(
    !wordView("de kat", data).includes('class="my-notes"'),
    "a page with two arguments holds my-notes",
  );
  assert.equal(
    wordView("de kat", data, { ...state, progress: null }),
    wordView("de kat", data),
    "a state with no progress is drawn other than with two arguments",
  );
});

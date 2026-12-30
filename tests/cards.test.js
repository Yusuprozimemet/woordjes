// What app/views.js writes for a card and for the end of a session (the spec's C08.5, C04.10 to C04.12 and
// C04.17): the front and back of a card, the buttons and what they do, the linked words, the
// done screen, and the escaping of every cell. Each test loads the module inside itself, so that
// on a tree without a function the test fails by an assertion and not by an import error.
import assert from "node:assert/strict";
import { test } from "node:test";
import { act } from "../app/schedule.js";

async function load(name) {
  let mod;
  try {
    mod = await import("../app/views.js");
  } catch (error) {
    assert.fail(`app/views.js cannot be loaded: ${error.code ?? error.name}`);
  }
  assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

const word = (dutch, english, extra = {}) => ({
  dutch,
  english,
  example: "",
  category: "Noun",
  topic: "Werk",
  grammar: "",
  notes: "",
  ...extra,
});

const data = {
  words: [
    word("de kat", "the cat", {
      example: "De kat slaapt.",
      grammar: "de-woord",
      notes: "vaak gebruikt",
    }),
    word("de hond", "the dog"),
    word("het huis", "the house"),
    ...["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "w9"].map((dutch, i) =>
      word(dutch, `e${i + 1}`),
    ),
  ],
  groups: [],
  links: [
    { from: "de kat", to: "de hond", kind: "opposite" },
    { from: "het huis", to: "de kat", kind: "similar" },
  ],
};

const cards = [
  "w1",
  "w2",
  "w3",
  "de kat",
  "de hond",
  "het huis",
  "w4",
  "w5",
  "w6",
  "w7",
  "w8",
  "w9",
];

const progress = (words = {}) => ({
  version: 1,
  words,
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
});

const cardState = (extra) => ({
  screen: "card",
  cards,
  at: 3,
  due: 2,
  side: "front",
  message: "",
  counts: { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 },
  progress: progress(),
  ...extra,
});

// The data-to value of the button whose text starts with `label`; the test fails when there is none.
function dataTo(html, label) {
  const found = new RegExp(`<button[^>]*data-to="([^"]*)"[^>]*>${label}`).exec(html);
  assert.ok(found, `no button ${label}`);
  return found[1];
}

// Each part of the view is there, and in the order given.
function inOrder(text, parts, where = "") {
  let last = -1;
  for (const part of parts) {
    assert.ok(text.includes(part), `${where}no ${part}`);
    const at = text.indexOf(part);
    assert.ok(at > last, `${where}${part} is out of order`);
    last = at;
  }
}

test("C08.5: a card says its place, Repeating n of due or New word n, and the front shows only the meaning with Turn and Stop", async () => {
  const { cardView } = await load("cardView");
  const placeOf = (view) => view.match(/<p class="place">(.*?)<\/p>/)?.[1];
  const day = "2027-01-10";
  const d = {
    words: [word("r1", "er1"), word("r2", "er2"), word("n1", "en1"), word("n2", "en2")],
    groups: [],
    links: [],
  };
  const entry = (due) => ({ box: 1, due, misses: 0, started: "2027-01-01" });
  const p = progress({ r1: entry("2027-01-09"), r2: entry("2027-01-10") });
  const dealt = act(
    { screen: "today", topic: "", message: "", progress: p },
    { to: "start" },
    d,
    day,
    () => true,
  );
  const firstFront = cardView({ ...dealt, at: 0, side: "front" }, d);
  assert.equal(
    placeOf(firstFront),
    "Repeating 1 of 2",
    `the first card says ${placeOf(firstFront)}`,
  );
  assert.equal(dealt.due, 2, "due is not 2");
  const places = ["Repeating 1 of 2", "Repeating 2 of 2", "New word 1", "New word 2"];
  for (const side of ["front", "back"]) {
    for (const [at, expected] of places.entries()) {
      const view = cardView({ ...dealt, at, side }, d);
      assert.equal(placeOf(view), expected, `the ${side} of card ${at + 1} says ${placeOf(view)}`);
      assert.ok(!view.includes("Card"), `the ${side} of card ${at + 1} says Card`);
    }
  }
  const none = act(
    { screen: "today", topic: "", message: "", progress: progress() },
    { to: "start" },
    d,
    day,
    () => true,
  );
  assert.equal(none.due, 0, "due is not 0 with no word to repeat");
  assert.equal(
    placeOf(cardView({ ...none, at: 0 }, d)),
    "New word 1",
    "no New word 1 with none to repeat",
  );

  const state = cardState();
  const view = cardView(state, data);
  assert.equal(placeOf(view), "New word 2", `the front says ${placeOf(view)}`);
  assert.ok(!view.includes("Card"), "the front says Card");
  assert.ok(view.includes("the cat"), "no the cat");
  assert.ok(view.includes(">Turn<"), "no Turn button");
  assert.ok(view.includes(">Stop<"), "no Stop button");
  for (const hidden of [
    "de kat",
    "De kat slaapt.",
    "de-woord",
    "vaak gebruikt",
    "Example",
    "Grammar",
    "Notes",
    "de hond",
    "het huis",
    "Linked words",
  ]) {
    assert.ok(!view.includes(hidden), `the front holds ${hidden}`);
  }
  assert.ok(!view.includes('class="message"'), "the front holds a message with none to show");
  assert.equal(dataTo(view, "Turn"), "turn", "Turn does not say turn");
  assert.equal(dataTo(view, "Stop"), "stop", "Stop does not say stop");
  let saves = 0;
  const save = () => {
    saves += 1;
    return true;
  };
  assert.deepEqual(
    act(state, { to: dataTo(view, "Turn") }, data, "2027-01-10", save),
    { ...state, side: "back" },
    "Turn does not turn the card",
  );
  const stopped = act(state, { to: dataTo(view, "Stop") }, data, "2027-01-10", save);
  assert.equal(stopped.screen, "done", "Stop does not end the session");
  assert.equal(stopped.of, 12, "Stop does not count the cards");
  assert.deepEqual(stopped.counts, state.counts, "Stop changes the counts");
  assert.equal(saves, 0, "a press on the front saved progress");
});

test("C04.10: the back of a card shows the word, its cells and its three buttons", async () => {
  const { cardView } = await load("cardView");
  const view = cardView(cardState({ side: "back" }), data);
  inOrder(view, [
    `<h2 class="dutch" lang="nl">de kat</h2>`,
    "the cat",
    "<h3>Example</h3>",
    "De kat slaapt.",
    "<h3>Grammar</h3>",
    "de-woord",
    "<h3>Notes</h3>",
    "vaak gebruikt",
  ]);
  assert.ok(!view.includes('class="message"'), "the back holds a message with none to show");
  assert.equal(dataTo(view, "Did not"), "didNot", "Did not does not say didNot");
  assert.ok(
    view.includes('Did not <span class="when">back tomorrow</span>'),
    "Did not is not back tomorrow",
  );
  assert.equal(dataTo(view, "Knew it"), "knew", "Knew it does not say knew");
  assert.ok(
    view.includes('Knew it <span class="when">back tomorrow</span>'),
    "de kat is new but Knew it is not back tomorrow",
  );
  assert.equal(dataTo(view, "Stop"), "stop", "Stop does not say stop");

  for (const [box, when] of [
    [2, "back in 7 days"],
    [4, "back in 30 days"],
    [5, "back in 30 days"],
  ]) {
    const kept = progress({
      "de kat": { box, due: "2027-01-01", misses: 0, started: "2026-12-01" },
    });
    const shown = cardView(cardState({ side: "back", progress: kept }), data);
    assert.ok(
      shown.includes(`Knew it <span class="when">${when}</span>`),
      `box ${box} does not show ${when}`,
    );
    assert.ok(
      shown.includes(`Did not <span class="when">back tomorrow</span>`),
      `box ${box} changes Did not`,
    );
  }

  const bare = cardView(cardState({ side: "back", at: 5 }), data);
  for (const hidden of ["Example", "Grammar", "Notes"]) {
    assert.ok(!bare.includes(hidden), `het huis shows ${hidden}`);
  }

  const notesOnly = {
    ...data,
    words: data.words.map((w) => (w.dutch === "w1" ? { ...w, notes: "let op" } : w)),
  };
  const noted = cardView(cardState({ side: "back", at: 0 }), notesOnly);
  assert.ok(noted.includes("<h3>Notes</h3>"), "no Notes heading for a word with notes");
  assert.ok(noted.includes("let op"), "no let op");
  assert.ok(!noted.includes("Example"), "a word with only notes shows Example");
  assert.ok(!noted.includes("Grammar"), "a word with only notes shows Grammar");
});

test("C05.11: with the front set to Dutch, the front shows the word and nothing else; the back is unchanged", async () => {
  const { cardView } = await load("cardView");
  const dutchProgress = { ...progress(), settings: { newPerDay: 8, front: "Dutch" } };
  const view = cardView(cardState({ progress: dutchProgress }), data);
  assert.ok(!view.includes("the cat"), "the Dutch front shows the meaning");
  assert.ok(
    view.includes(`<h2 class="dutch" lang="nl">de kat</h2>`),
    "the Dutch front has no word",
  );
  assert.ok(view.includes("New word 2"), "the Dutch front has no place");
  for (const hidden of [
    "De kat slaapt.",
    "de-woord",
    "vaak gebruikt",
    "Example",
    "Grammar",
    "Notes",
    "de hond",
    "het huis",
    "Linked words",
  ]) {
    assert.ok(!view.includes(hidden), `the Dutch front holds ${hidden}`);
  }
  assert.equal(dataTo(view, "Turn"), "turn");
  assert.equal(dataTo(view, "Stop"), "stop");

  assert.equal(
    cardView(cardState({ side: "back", progress: dutchProgress }), data),
    cardView(cardState({ side: "back" }), data),
    "the back changes with the setting",
  );

  const english = cardView(cardState(), data);
  assert.ok(english.includes("the cat"), "the English front lost its meaning");
  assert.ok(
    !english.includes('<h2 class="dutch"'),
    "the English front shows the word as a heading",
  );

  const tricky = { ...data, words: [...data.words, word("a<b>&c", "x")] };
  const odd = cardView(
    cardState({ progress: dutchProgress, cards: ["a<b>&c"], at: 0, message: "Not saved." }),
    tricky,
  );
  assert.ok(odd.includes(">a&lt;b&gt;&amp;c</h2>"), "the Dutch front does not escape the word");
  assert.ok(odd.includes('<p class="message">Not saved.</p>'), "the Dutch front drops the message");
});

test("C04.11: the back lists the linked words as text, not as buttons", async () => {
  const { cardView } = await load("cardView");
  const view = cardView(cardState({ side: "back" }), data);
  inOrder(view, [
    "Linked words",
    "opposite",
    "de hond",
    "the dog",
    "similar",
    "het huis",
    "the house",
  ]);
  const buttons = [...view.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1]);
  // The count includes `Add note` (Day 12). The old wording stays: Day 4's recorded break
  // "a neighbour is a button" reports it.
  assert.equal(view.split("<button").length - 1, 4, "the back has other than three buttons");
  assert.ok(
    buttons.every((text) => !text.includes("de hond") && !text.includes("het huis")),
    "a linked word is drawn inside a button",
  );

  const alone = cardView(cardState({ side: "back", at: 0 }), data);
  assert.ok(!alone.includes("Linked words"), "w1 shows Linked words");
  assert.ok(!alone.includes("No linked words."), "w1 shows No linked words.");
});

test("C04.12: the done screen lists the five counts, or says nothing to practise", async () => {
  const { doneView } = await load("doneView");
  const view = doneView({
    screen: "done",
    of: 4,
    counts: { knew: 2, didNot: 1, tomorrow: 1, later: 2, started: 0 },
  });
  inOrder(view, [
    "<li>Knew it: 2 words</li>",
    "<li>Did not: 1 word</li>",
    "<li>Back tomorrow: 1 word</li>",
    "<li>Back later: 2 words</li>",
    "<li>New words started: 0 words</li>",
  ]);
  assert.ok(
    !view.includes("Nothing to practise today."),
    "a session of 4 says nothing to practise",
  );

  const empty = doneView({
    screen: "done",
    of: 0,
    counts: { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 },
  });
  assert.ok(empty.includes("Nothing to practise today."), "no Nothing to practise today.");
  for (const label of [
    "Knew it: ",
    "Did not: ",
    "Back tomorrow: ",
    "Back later: ",
    "New words started: ",
  ]) {
    assert.ok(!empty.includes(label), `an empty session shows ${label}`);
  }

  const save = () => true;
  const stopped = act(cardState(), { to: "stop" }, data, "2027-01-10", save);
  const early = doneView(stopped);
  inOrder(
    early,
    [
      "<li>Knew it: 0 words</li>",
      "<li>Did not: 0 words</li>",
      "<li>Back tomorrow: 0 words</li>",
      "<li>Back later: 0 words</li>",
      "<li>New words started: 0 words</li>",
    ],
    "stopped at once: ",
  );
  assert.ok(
    !early.includes("Nothing to practise today."),
    "a session stopped at once says nothing to practise",
  );
});

test("C04.17: every cell of a card is escaped, and the save message is drawn", async () => {
  const { cardView } = await load("cardView");
  const x = '<b>"x"&y';
  const e = "&lt;b&gt;&quot;x&quot;&amp;y";
  const tricky = {
    words: [
      word("a" + x, "b" + x, {
        example: "c" + x,
        grammar: "d" + x,
        notes: "f" + x,
      }),
      word("n" + x, "m" + x),
    ],
    groups: [],
    links: [{ from: "a" + x, to: "n" + x, kind: "similar" }],
  };
  const trickyState = cardState({ cards: ["a" + x], at: 0 });

  const front = cardView(trickyState, tricky);
  assert.ok(front.includes("b" + e), "the front does not hold the escaped English");
  assert.ok(!front.includes("<b>"), "the front holds a raw tag");

  const back = cardView({ ...trickyState, side: "back" }, tricky);
  for (const part of ["a", "b", "c", "d", "f", "n", "m"]) {
    assert.ok(back.includes(part + e), `the back does not hold ${part} escaped`);
  }
  assert.ok(!back.includes("<b>"), "the back holds a raw tag");
  assert.ok(back.includes(`<h2 class="dutch" lang="nl">a${e}</h2>`), "no escaped Dutch heading");
  assert.ok(back.includes(`<p class="example" lang="nl">c${e}</p>`), "no escaped example");
  assert.ok(back.includes(`<span class="dutch" lang="nl">n${e}</span>`), "no escaped neighbour");

  const sentence = "Not saved. The phone refused to store it.";
  const refused = cardState({ cards: ["a" + x], at: 0, message: sentence });
  assert.ok(
    cardView(refused, tricky).includes(sentence),
    "the front does not show the save message",
  );
  assert.ok(
    cardView({ ...refused, side: "back" }, tricky).includes(sentence),
    "the back does not show the save message",
  );
});

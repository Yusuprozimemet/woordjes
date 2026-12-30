// What app/views.js writes for the Today screen (C08.7): each count with its name, the start, the
// next group, the boxes, the topics, the card front, the message and the problem. The test
// loads the module inside itself, so that a missing function fails by an assertion and not by an import.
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

// The text of an attribute of a button's open tag, unescaped as the page's listener reads it.
function attr(tag, name) {
  const found = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  if (found === null) return undefined;
  return found[1]
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

// The open tag of the button whose text starts with `label`; the test fails when there is none.
function openTag(html, label) {
  const found = new RegExp(`<button[^>]*>${label}`).exec(html);
  assert.ok(found, `no button ${label}`);
  return found[0];
}

// The options of the topic list, as [value, " selected" or undefined, text].
function options(html) {
  return [...html.matchAll(/<option value="([^"]*)"( selected)?>([^<]*)<\/option>/g)].map((m) => [
    m[1],
    m[2],
    m[3],
  ]);
}

const day = "2027-01-10";

const word = (dutch, topic) => ({
  dutch,
  english: "e-" + dutch,
  example: "",
  category: "Noun",
  topic,
  grammar: "",
  notes: "",
});

// An easy-to-confuse link with its sentence and its wrong form.
const pair = (from, to, sentence, other) => ({
  from,
  to,
  kind: "easy to confuse",
  note: "",
  sentence,
  other,
});

const entry = (box, due, started = "2026-12-01") => ({ box, due, misses: 0, started });

const data = {
  words: [
    word("kennen", "Werk"),
    word("weten", "Werk"),
    word("liggen", "Werk"),
    word("leggen", "Werk"),
    word("tafel", "Huis"),
    word("stoel", "Huis"),
    word("kast", "Huis"),
    word("deur", "Huis"),
  ],
  groups: [
    { name: "Werkwoorden", words: ["kennen", "weten", "liggen", "leggen"] },
    { name: "Meubels", words: ["tafel", "stoel", "kast"] },
  ],
  links: [
    pair("kennen", "weten", "Ik [ken] hem.", "weet"),
    pair("liggen", "leggen", "Het [ligt] daar.", "legt"),
  ],
};

const progressA = {
  version: 1,
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
  words: {
    kennen: entry(2, "2027-01-20", day),
    weten: entry(3, "2027-01-05"),
    liggen: entry(2, "2027-01-10"),
    leggen: entry(5, "2027-02-01"),
    tafel: entry(1, "2027-01-11", day),
    deur: entry(1, "2027-01-11"),
  },
};

const rows = [
  {
    topic: "",
    due: "2 words to repeat",
    started: "2 new words started today",
    next: "Next: Meubels, 3 words, 2 not started",
    boxes: [2, 2, 1, 0, 1],
    notStarted: "2 words not started",
  },
  {
    topic: "Huis",
    due: "0 words to repeat",
    started: "1 new word started today",
    next: "Next: Meubels, 3 words, 2 not started",
    boxes: [2, 0, 0, 0, 0],
    notStarted: "2 words not started",
  },
  {
    topic: "Werk",
    due: "2 words to repeat",
    started: "1 new word started today",
    next: null,
    boxes: [0, 2, 1, 0, 1],
    notStarted: "0 words not started",
  },
];

// Fixture B: singulars, a group name with an ampersand, and the Dutch front.
const linkB = pair("boot", "trein", "Ik neem de [boot].", "trein");

const dataB = {
  words: [word("boot", "Reizen"), word("fiets", "Reizen"), word("trein", "Reizen")],
  groups: [{ name: "Een & één", words: ["fiets"] }],
  links: [linkB],
};

const progressB = {
  version: 1,
  pairs: {},
  settings: { newPerDay: 1, front: "Dutch" },
  words: { boot: entry(2, "2027-01-10"), trein: entry(2, "2027-01-30") },
};

// Fixture B2: nothing due, nothing new, nothing ready.
const progressB2 = {
  version: 1,
  pairs: {},
  settings: { newPerDay: 1, front: "Dutch" },
  words: {
    boot: entry(2, "2027-01-11"),
    trein: entry(2, "2027-01-30"),
    fiets: entry(1, "2027-01-11", "2027-01-09"),
  },
};

test("C08.7: Today names each count, starts, opens the next group, and holds the topics, the card front and the message; it names no pair", async () => {
  const { todayView } = await load("todayView");

  const b = todayView({ screen: "today", topic: "", message: "", progress: progressB }, dataB, day);
  for (const gone of ["new today", "pair ready", "Compare them"]) {
    assert.ok(!b.includes(gone), `fixture B says ${gone}`);
  }
  for (const part of [
    "1 word to repeat",
    "0 new words started today",
    "Next: Een &amp; één, 1 word, 1 not started",
    "1 word not started",
    "Box 2: 2",
  ]) {
    assert.ok(b.includes(part), `fixture B: no ${part}`);
  }
  const bMap = openTag(b, "Open its map");
  assert.ok(bMap.includes('data-name="Een &amp; één"'), "fixture B: data-name is not escaped");
  assert.equal(attr(bMap, "data-name"), "Een & één", "fixture B: data-name");
  assert.equal(attr(openTag(b, "Dutch"), "aria-pressed"), "true", "fixture B: Dutch pressed");
  assert.equal(attr(openTag(b, "English"), "aria-pressed"), "false", "fixture B: English pressed");

  for (const row of rows) {
    const where = `topic "${row.topic}": `;
    const state = { screen: "today", topic: row.topic, message: "", progress: progressA };
    const view = todayView(state, data, day);
    const parts = [
      row.due,
      row.started,
      row.notStarted,
      ...row.boxes.map((n, i) => `Box ${i + 1}: ${n}`),
    ];
    for (const part of parts) assert.ok(view.includes(part), `${where}no ${part}`);
    assert.ok(!/pair/i.test(view), `${where}names a pair`);
    assert.ok(!view.includes("Compare them"), `${where}holds Compare them`);

    assert.equal(attr(openTag(view, "Start repeating"), "data-to"), "start", `${where}start`);
    assert.equal(act(state, { to: "start" }, data, day, () => true).screen, "card", where);

    if (row.next === null) {
      assert.ok(!view.includes("Next:"), `${where}holds Next:`);
      assert.ok(!view.includes("Open its map"), `${where}holds Open its map`);
    } else {
      assert.ok(view.includes(row.next), `${where}no ${row.next}`);
    }
    if (row.topic === "") {
      const map = openTag(view, "Open its map");
      assert.equal(attr(map, "data-to"), "group", `${where}group`);
      assert.equal(attr(map, "data-name"), "Meubels", `${where}data-name`);
    }

    assert.ok(view.includes('<select data-to="chooseTopic">'), `${where}no topic list`);
    const sel = (value) => (value === row.topic ? " selected" : undefined);
    assert.deepEqual(
      options(view),
      [
        ["", sel(""), "All topics"],
        ["Werk", sel("Werk"), "Werk"],
        ["Huis", sel("Huis"), "Huis"],
      ],
      `${where}topics`,
    );

    const english = openTag(view, "English");
    assert.equal(attr(english, "data-to"), "setFront", `${where}setFront`);
    assert.equal(attr(english, "data-front"), "English", `${where}English`);
    assert.equal(attr(english, "aria-pressed"), "true", `${where}English pressed`);
    const dutch = openTag(view, "Dutch");
    assert.equal(attr(dutch, "data-front"), "Dutch", `${where}Dutch`);
    assert.equal(attr(dutch, "aria-pressed"), "false", `${where}Dutch pressed`);
  }

  const shown = { screen: "today", topic: "", message: "", progress: progressA };
  const withMessage = todayView(
    { ...shown, message: "Give a whole number from 0 to 50." },
    data,
    day,
  );
  assert.ok(
    withMessage.includes('<p class="message">Give a whole number from 0 to 50.</p>'),
    "the message is not on Today",
  );
  assert.ok(!todayView(shown, data, day).includes('class="message"'), "an empty message is drawn");

  const quiet = todayView(
    { screen: "today", topic: "", message: "", progress: progressB2 },
    dataB,
    day,
  );
  for (const part of ["0 words to repeat", "0 new words started today", "0 words not started"]) {
    assert.ok(quiet.includes(part), `fixture B2: no ${part}`);
  }
  for (const part of ['data-to="start"', "Next:", "Open its map", "Compare them"]) {
    assert.ok(!quiet.includes(part), `fixture B2: holds ${part}`);
  }

  // Nothing to repeat and nothing started today, but words not started: Start repeating is there.
  const fresh = todayView(
    { screen: "today", topic: "", message: "", progress: { ...progressB2, words: {} } },
    dataB,
    day,
  );
  assert.ok(
    fresh.includes("3 words not started"),
    "fixture B, no progress: no 3 words not started",
  );
  assert.equal(
    attr(openTag(fresh, "Start repeating"), "data-to"),
    "start",
    "fixture B, no progress: start",
  );

  const problem = todayView(
    { screen: "today", topic: "", message: "", progress: null, problem: "Saved <b> & lost." },
    data,
    day,
  );
  assert.ok(
    problem.includes('<p class="problem">Saved &lt;b&gt; &amp; lost.</p>'),
    "the problem is not shown",
  );
  for (const part of [
    "to repeat",
    "started today",
    "not started",
    "Box ",
    "Next:",
    "Open its map",
    "Start repeating",
    'data-to="chooseTopic"',
    'data-to="setFront"',
    "Compare them",
  ]) {
    assert.ok(!problem.includes(part), `with a problem: ${part}`);
  }
});

test("S-nothing-in-topic.1: where Start repeating is left out, Today's sign says there is nothing to practise, in the topic when one is chosen", async () => {
  const { todayView } = await load("todayView");
  const whole = "Nothing to practise today.";
  const inTopic = "Nothing to practise in this topic today.";
  const signOf = (topic, progress, from) => {
    const view = todayView({ screen: "today", topic, message: "", progress }, from, day);
    return view.match(/<section class="sign">([\s\S]*?)<\/section>/)[1];
  };

  const none = signOf("", progressB2, dataB);
  assert.ok(none.includes(whole), "every topic: the sign does not say nothing to practise");
  assert.ok(!none.includes(inTopic), "every topic: the sign names a topic");
  assert.ok(!none.includes("Start repeating"), "every topic: the sign has Start repeating");

  const topic = signOf("Reizen", progressB2, dataB);
  assert.ok(topic.includes(inTopic), "a topic: the sign does not say nothing to practise in it");
  assert.ok(!topic.includes(whole), "a topic: the sign speaks of every topic");

  for (const row of rows) {
    const sign = signOf(row.topic, progressA, data);
    assert.ok(sign.includes("Start repeating"), `topic "${row.topic}": no Start repeating`);
    assert.ok(
      !sign.includes("Nothing to practise"),
      `topic "${row.topic}": says nothing to practise`,
    );
  }
});

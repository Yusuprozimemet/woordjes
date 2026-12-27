// What app/views.js writes for the drill and the Pairs screen (C05.3, C05.5, C05.6). Each test loads
// the module inside itself, so that a missing function fails by an assertion and not by an import.
import assert from "node:assert/strict";
import { test } from "node:test";
import { act, pairKey, readyPairs } from "../app/schedule.js";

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

const word = (dutch, english, example = "") => ({
  dutch,
  english,
  example,
  category: "Verb",
  topic: "T",
});

const words = [
  word("kennen", "to know (a person)", "Ik ken haar."),
  word("weten", "to know (a fact)"),
  word("liggen", "to lie", "Het ligt daar."),
  word("leggen", "to lay"),
  word("tijdens", "during"),
  word("gedurende", "during"),
  word("groot", "big"),
  word("klein", "small"),
];

const K = {
  from: "kennen",
  to: "weten",
  kind: "easy to confuse",
  note: "kennen: a person",
  sentence: "Ik [ken] hem al tien jaar.",
  other: "weet",
};
const L = {
  from: "liggen",
  to: "leggen",
  kind: "easy to confuse",
  note: "liggen: no object",
  sentence: "Ik [lig] op bed.",
  other: "leg",
};
const T = {
  from: "tijdens",
  to: "gedurende",
  kind: "easy to confuse",
  note: "the same",
  sentence: "",
  other: "",
};
const G = { from: "groot", to: "klein", kind: "opposite", note: "", sentence: "", other: "" };

const data = { words, groups: [], links: [K, L, T, G] };
const day = "2027-01-10";

const entry = (box) => ({ box, due: "2027-01-20", misses: 0, started: "2026-12-01" });
const progress = {
  words: { kennen: entry(2), weten: entry(2), liggen: entry(2), leggen: entry(1) },
  pairs: {},
  settings: { newPerDay: 10, front: "English" },
};

const buttonsOf = (text) => text.match(/<button[^>]*>.*?<\/button>/g) ?? [];

test("C05.3: pairView shows the sentence with a gap and the two forms in Dutch order, each with its word, and nothing says which is right", async () => {
  const { pairView } = await load("pairView");
  const state = {
    screen: "pair",
    pairs: [pairKey(K), pairKey(L)],
    at: 0,
    chosen: "",
    message: "",
    progress,
  };
  const shown = pairView(state, data);
  assert.ok(shown.includes("Ik ____ hem al tien jaar."), "the sentence has no gap");
  assert.ok(!shown.includes("[ken]"), "the brackets are shown");
  assert.ok(shown.includes('<p class="place">Pair 1 of 2</p>'), "the place is not written");

  const buttons = buttonsOf(shown);
  assert.equal(buttons.length, 2, "the drill has not two choices");
  assert.deepEqual(
    buttons.map((b) => attr(b, "data-form")),
    ["ken", "weet"],
    "the forms are not in Dutch order",
  );
  assert.ok(buttons[0].indexOf("kennen") > buttons[0].indexOf(">ken<"), "kennen is not after ken");
  assert.ok(buttons[1].indexOf("weten") > buttons[1].indexOf(">weet<"), "weten is not after weet");
  assert.ok(
    buttons.every((b) => attr(b, "data-to") === "choose"),
    "a choice is not choose",
  );

  const first = buttons[0].replaceAll("kennen", "W").replaceAll("ken", "F");
  const second = buttons[1].replaceAll("weten", "W").replaceAll("weet", "F");
  assert.equal(first, second, "the two choices differ by more than their words");
  const rest = shown.replace(buttons[0], "").replace(buttons[1], "");
  assert.ok(!rest.includes("ken"), "the text outside the choices names the right form");

  const turned = buttonsOf(pairView({ ...state, at: 1 }, data));
  assert.deepEqual(
    turned.map((b) => attr(b, "data-form")),
    ["leg", "lig"],
    "the right form is first at pair L",
  );

  // localeCompare and not <, which puts capitals first: "aan" before "Bij".
  const C = { from: "a", to: "b", kind: "easy to confuse", note: "", other: "Bij" };
  C.sentence = "Ik ga [aan] het werk.";
  const capital = { ...data, links: [...data.links, C] };
  const caps = buttonsOf(pairView({ ...state, pairs: [pairKey(C)] }, capital));
  assert.deepEqual(
    caps.map((b) => attr(b, "data-form")),
    ["aan", "Bij"],
    "capitals go first",
  );

  const messaged = pairView({ ...state, message: "M" }, data);
  assert.ok(messaged.includes('<p class="message">M</p>'), "the message is not written");
});

test("C05.5: after the answer the drill says right or not, the whole sentence, both words side by side, the Note and Next", async () => {
  const { pairView } = await load("pairView");
  const state = {
    screen: "pair",
    pairs: [pairKey(K)],
    at: 0,
    chosen: "ken",
    message: "",
    progress,
  };
  const right = pairView(state, data);
  assert.ok(right.includes("Right: it is ken."), "a right answer is not said");

  const wrong = pairView({ ...state, chosen: "weet" }, data);
  assert.ok(wrong.includes("Not this one: it is ken."), "a wrong answer is not said");
  assert.ok(!wrong.includes("Right:"), "a wrong answer says right");

  assert.ok(right.includes("Ik ken hem al tien jaar."), "the whole sentence is not shown");
  assert.ok(!right.includes("____"), "the gap is still shown");
  assert.ok(!right.includes('data-to="choose"'), "a choice is still offered");

  assert.ok(right.includes('<div class="both">'), "the sides are not shown");
  const both = right.slice(right.indexOf('<div class="both">'));
  const parts = ["kennen", "to know (a person)", "Ik ken haar.", "weten", "to know (a fact)"];
  for (const part of parts) {
    assert.ok(both.includes(part), `${part} is not beside the other word`);
  }
  assert.ok(both.indexOf("kennen") < both.indexOf("weten"), "kennen is not on the left");
  assert.ok(right.includes("kennen: a person"), "the note is not shown");

  assert.equal(right.split("<button").length - 1, 1, "the answered drill has not one button");
  assert.ok(right.includes('<button class="next" data-to="nextPair">Next</button>'), "no Next");

  const X = { from: "x&y", to: "q", kind: "easy to confuse", note: "<i>", other: "q" };
  X.sentence = '<b>[x&y]</b> "z".';
  const shown = pairView(
    { screen: "pair", pairs: [pairKey(X)], at: 0, chosen: "q", message: "", progress },
    { ...data, links: [...data.links, X] },
  );
  assert.ok(
    shown.includes("&lt;b&gt;x&amp;y&lt;/b&gt; &quot;z&quot;."),
    "the sentence is not escaped",
  );
  assert.ok(shown.includes("&lt;i&gt;"), "the note is not escaped");
  assert.ok(!shown.includes("<b>"), "a sentence's tag is written");
  assert.ok(!shown.includes("<i>"), "a note's tag is written");
});

test("C05.6: pairsView lists the ready pairs with Compare them and the pairs that both fit as buttons; bothView shows the two and asks nothing", async () => {
  const { pairsView } = await load("pairsView");
  const shown = pairsView({ screen: "pairs", progress }, data, day);
  assert.deepEqual(readyPairs(data, progress, day).map(pairKey), [pairKey(K)], "ready is not K");
  assert.ok(shown.includes("Ready to compare"), "the ready heading is missing");
  const list = shown.slice(shown.indexOf('<ul class="ready">'), shown.indexOf("</ul>"));
  assert.ok(list.includes("kennen") && list.includes("weten"), "the ready pair is not listed");
  assert.ok(!list.includes("<button"), "a ready pair is a button");
  const compare = '<button class="compare" data-to="compare">Compare them</button>';
  assert.ok(shown.includes(compare), "no Compare them with a pair ready");
  assert.ok(!shown.includes("liggen"), "a pair not ready is listed");
  assert.ok(!shown.includes("groot"), "a pair not easy to confuse is listed");

  const buttons = buttonsOf(shown);
  assert.equal(buttons.length, 2, "the Pairs screen has not two buttons");
  const bothButtons = buttons.filter((b) => b.includes('data-to="both"'));
  assert.equal(bothButtons.length, 1, "Both can fit does not have one button");
  const name = attr(bothButtons[0], "data-name");
  assert.equal(name, pairKey(T), "the pair that fits is not the tijdens pair");
  assert.ok(shown.indexOf("Both can fit") < shown.indexOf('data-to="both"'), "no heading");

  assert.deepEqual(
    act({ screen: "pairs", progress }, { to: "both", name }, data, day, () => true),
    { screen: "both", name: pairKey(T), progress },
    "the button does not reach the both screen",
  );

  const boxOne = {
    ...progress,
    words: Object.fromEntries(["kennen", "weten", "liggen", "leggen"].map((w) => [w, entry(1)])),
  };
  const none = pairsView({ screen: "pairs", progress: boxOne }, data, day);
  const sentence = "No pair is ready. A pair is ready when you know both words.";
  assert.ok(none.includes(sentence), "no pair ready is not said");
  assert.ok(!none.includes("Compare them"), "Compare them shows with no ready pair");

  const problem = pairsView({ screen: "pairs", progress: null, problem: "P<" }, data, day);
  assert.equal(problem, '<p class="problem">P&lt;</p>', "a problem is not shown alone");

  const { bothView } = await load("bothView");
  const sides = bothView({ screen: "both", name: pairKey(T), progress }, data);
  const after = sides.slice(sides.indexOf('<div class="both">'));
  assert.ok(sides.includes('<div class="both">'), "the two are not side by side");
  for (const part of ["tijdens", "gedurende", "during", "the same"]) {
    assert.ok(after.includes(part), `${part} is not shown after the sides`);
  }
  assert.equal(buttonsOf(sides).length, 1, "bothView has not one button");
  assert.ok(sides.includes('data-to="pairs"'), "Back does not go to the Pairs screen");
  assert.ok(!sides.includes('data-to="choose"'), "bothView asks a choice");
  assert.ok(!sides.includes('data-to="compare"'), "bothView asks to compare");
});

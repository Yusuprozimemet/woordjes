// What app/views.js writes for the page (the spec's C03.5, C03.6, C03.8, C03.9 and C03.11): the
// topics and groups, a group's map, the escaping of both and the actions of their buttons, as
// text. Each test loads the module inside itself, so that on a tree without a function the test
// fails by an assertion and not by an import error that prints an absolute path.
import assert from "node:assert/strict";
import { test } from "node:test";
import { go } from "../app/schedule.js";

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

const word = (dutch, english, category, topic = "Werk") => ({
  dutch,
  english,
  example: "",
  category,
  topic,
});

const link = (from, to, kind) => ({ from, to, kind });

const count = (text, part) => text.split(part).length - 1;

// The box a group's map draws for a word, as the view writes it.
const box = (cls, dutch, english) =>
  `<button class="box ${cls}" data-to="word" data-dutch="${dutch}"><span lang="nl">${dutch}</span> <span class="english">${english}</span></button>`;

// The position of a part of the view, once the part is known to be there.
function place(text, part) {
  assert.ok(text.includes(part), `no ${part}`);
  return text.indexOf(part);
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

// The action a button's data- attributes give, as main.js builds it.
function actionOf(tag) {
  const action = { to: attr(tag, "data-to") };
  for (const key of ["name", "dutch"]) {
    const value = attr(tag, `data-${key}`);
    if (value !== undefined) action[key] = value;
  }
  return action;
}

test("C03.5: mapsView holds each topic once above its groups, in topicsOf's order, with the counts line", async () => {
  const { mapsView } = await load("mapsView");
  const data = {
    words: [
      word("a", "A", "Noun", "Werk"),
      word("b", "B", "Noun", "Werk"),
      word("c", "C", "Noun", "Huis"),
      word("d", "D", "Noun", "Huis"),
      word("e", "E", "Noun", "Huis"),
      word("f", "F", "Noun", "Werk"),
      word("g", "G", "Noun", "Huis"),
    ],
    groups: [
      { name: "G1", words: ["a", "b"] },
      { name: "G2", words: ["c", "d", "e"] },
      { name: "G3", words: ["f"] },
    ],
    links: [link("a", "c", "similar"), link("c", "f", "opposite")],
  };
  const shown = mapsView(data);
  assert.equal(count(shown, "<h2>Werk</h2>"), 1);
  assert.equal(count(shown, "<h2>Huis</h2>"), 1);
  const order = [
    place(shown, "<h2>Werk</h2>"),
    place(shown, 'data-name="G1"'),
    place(shown, 'data-name="G3"'),
    place(shown, "<h2>Huis</h2>"),
    place(shown, 'data-name="G2"'),
  ];
  for (let i = 1; i < order.length; i++) {
    assert.ok(order[i - 1] < order[i], "topics and groups are not in topicsOf's order");
  }
  assert.ok(shown.includes('data-name="G3">G3 <span class="count">1 word</span>'));
  assert.ok(!shown.includes("1 words"));
  assert.ok(shown.includes('data-name="G1">G1 <span class="count">2 words</span>'));
  assert.ok(shown.includes('<p class="counts">7 words, 3 groups, 2 links</p>'));
});

test("C03.6: groupView draws each pair with its kind between two boxes, colours by Category and lines by Kind", async () => {
  const { groupView } = await load("groupView");
  const data = {
    words: [
      word("lopen", "walk", "Verb"),
      word("stoel", "chair", "Noun"),
      word("mooi", "nice", "Adjective"),
      word("vaak", "often", "Adverb"),
      word("dat is goed", "that is good", "Expression"),
      word("omdat", "because", "Linking word"),
      word("naar", "to", "Preposition"),
      word("ik ben", "I am", "Sentence pattern"),
      word("ding", "thing", "Thing"),
      word("buiten", "outside", "Noun"),
    ],
    groups: [
      {
        name: "G",
        words: ["lopen", "stoel", "mooi", "vaak", "dat is goed", "omdat", "naar", "ik ben", "ding"],
      },
    ],
    links: [
      link("lopen", "buiten", "similar"),
      link("lopen", "stoel", "opposite"),
      link("mooi", "vaak", "similar"),
      link("dat is goed", "omdat", "same root"),
      link("naar", "ik ben", "easy to confuse"),
    ],
  };
  const shown = groupView("G", data);
  assert.equal(count(shown, 'class="pair"'), 4);
  assert.ok(!shown.includes("buiten"));
  assert.ok(
    shown.includes(
      `<div class="pair">${box("verb", "lopen", "walk")}<span class="line opposite">↔ opposite</span>${box("noun", "stoel", "chair")}</div>`,
    ),
  );
  assert.ok(
    shown.includes(
      `<div class="pair">${box("adj", "mooi", "nice")}<span class="line similar">similar</span>${box("adv", "vaak", "often")}</div>`,
    ),
  );
  assert.ok(
    shown.includes(
      `<div class="pair">${box("expr", "dat is goed", "that is good")}<span class="line same-root">same root</span>${box("link", "omdat", "because")}</div>`,
    ),
  );
  assert.ok(
    shown.includes(
      `<div class="pair">${box("link", "naar", "to")}<span class="line confuse">↔ easy to confuse</span>${box("sent", "ik ben", "I am")}</div>`,
    ),
  );
  assert.ok(shown.includes(`<div class="alone">${box("expr", "ding", "thing")}</div>`));
});

test('C03.8: mapsView and groupView escape every cell and mark Dutch text lang="nl"', async () => {
  const { mapsView } = await load("mapsView");
  const { groupView } = await load("groupView");
  const bad = '<b>"x"&y';
  const maps = {
    words: [word(bad, "e", "Noun", bad)],
    groups: [{ name: bad, words: [bad] }],
    links: [],
  };
  const shownMaps = mapsView(maps);
  assert.ok(!shownMaps.includes("<b>"));
  assert.ok(!shownMaps.includes("<u>"));
  assert.ok(!shownMaps.includes("<i>"));
  assert.ok(!shownMaps.includes('"x"'));
  assert.ok(shownMaps.includes("&lt;b&gt;&quot;x&quot;&amp;y"));

  const data = {
    words: [word(bad, '<u>"e"&q', "Noun"), word("b", "c", "Verb")],
    groups: [{ name: '<i>"g"&z', words: [bad, "b"] }],
    links: [link(bad, "b", "similar")],
  };
  const shown = groupView('<i>"g"&z', data);
  // Both words are in the pair: no empty list of words alone is drawn.
  assert.ok(!shown.includes('class="alone"'), "an empty list of words alone is drawn");
  assert.ok(!shown.includes("<b>"));
  assert.ok(!shown.includes("<u>"));
  assert.ok(!shown.includes("<i>"));
  assert.ok(!shown.includes('"x"'));
  assert.ok(shown.includes("&lt;b&gt;&quot;x&quot;&amp;y"));
  assert.ok(shown.includes("&lt;u&gt;&quot;e&quot;&amp;q"));
  assert.ok(shown.includes("&lt;i&gt;&quot;g&quot;&amp;z"));
  // Every text node that is a word's Dutch is inside a tag marked lang="nl", one per box.
  const dutch = ["&lt;b&gt;&quot;x&quot;&amp;y", "b"];
  const nodes = [...shown.matchAll(/<([a-z0-9]+)([^>]*)>([^<]*)(?=<)/g)].filter((m) =>
    dutch.includes(m[3]),
  );
  assert.equal(nodes.length, 2);
  assert.ok(nodes.every((m) => m[2].includes('lang="nl"')));
});

test("C03.11: the buttons of mapsView and groupView carry actions go turns into the group, the word and the list", async () => {
  const { mapsView } = await load("mapsView");
  const { groupView } = await load("groupView");
  const bad = '<b>"x"&y';
  const maps = {
    words: [word(bad, "e", "Noun", bad)],
    groups: [{ name: bad, words: [bad] }],
    links: [],
  };
  const groupButtons = [...mapsView(maps).matchAll(/<button([^>]*)>/g)];
  assert.equal(groupButtons.length, 1);
  assert.deepEqual(go({ screen: "maps" }, actionOf(groupButtons[0][1]), maps), {
    screen: "group",
    name: bad,
  });

  const data = {
    words: [word(bad, "e", "Noun"), word("b", "c", "Verb")],
    groups: [{ name: bad, words: [bad, "b"] }],
    links: [link(bad, "b", "similar")],
  };
  const buttons = [...groupView(bad, data).matchAll(/<button([^>]*)>/g)];
  // The Back button first, then one box for each word of the group.
  assert.equal(buttons.length, 3);
  const [back, ...boxes] = buttons.map((m) => actionOf(m[1]));
  assert.equal(boxes.length, data.groups[0].words.length);
  assert.deepEqual(go({ screen: "group", name: bad }, back, data), { screen: "maps" });
  assert.deepEqual(
    boxes.map((action) => go({ screen: "group", name: bad }, action, data)),
    [
      { screen: "word", dutch: bad },
      { screen: "word", dutch: "b" },
    ],
  );
});

// Last of the file: break.py reports the last AssertionError line of a run, so under a break of
// the escaping this test's assertion is the one it reports.
test("C03.9: problemView gives the list under one heading, each problem escaped", async () => {
  const { problemView } = await load("problemView");
  // A view that takes one problem throws on a list: fail by an assertion that says so, not by a
  // stack frame.
  let shown;
  try {
    shown = problemView(['row 4: "a<b" & c', "<", ">"]);
  } catch (error) {
    assert.fail(`problemView cannot take a list: ${error.message}`);
  }
  assert.ok(count(shown, "The words could not be read") === 1);
  assert.ok(count(shown, "row 4: &quot;a&lt;b&quot; &amp; c") === 1);
  assert.ok(shown.includes("&lt;") && shown.includes("&gt;"));
  assert.ok(!shown.includes("&amp;lt;"));
  assert.ok(!shown.includes("<b"));
  assert.ok(!shown.includes('"a'));
  assert.ok(count(shown, "<li") === 3);
});

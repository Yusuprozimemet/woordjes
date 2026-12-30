// What app/views.js writes for the page (the spec's C03.5 to C03.9 and C03.11, and C08.3, C08.12 and C08.13): the
// topics and groups, a group's map, a word's map, the escaping of both and the actions of their
// buttons, as text. Each test loads the module inside itself, so that on a tree without a
// function the test fails by an assertion and not by an import error that prints an absolute path.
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
  for (const key of ["name", "dutch", "front", "note"]) {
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

// The words, groups and links of C03.7's views: a hostile word in a group of three, linked as the
// From of one link and the To of two, one from another group; a word with no link; a word in no
// group with a link.
const bad = '<b>"x"&y';
const badEsc = "&lt;b&gt;&quot;x&quot;&amp;y";
const wordData = {
  words: [
    { ...word(bad, '<u>"e"&q', "Verb"), example: '<i>"v"&w' },
    word("b", '<s>"bee"&', "Noun"),
    word("c", "cee", "Adjective"),
    word("d", "dee", "Adverb"),
    word("lone", "alone", "Noun"),
    word("e", "eee", "Noun"),
    word("f", "eff", "Noun"),
  ],
  groups: [
    { name: '<i>"g"&z', words: [bad, "c", "b"] },
    { name: "other", words: ["d"] },
    { name: "solo", words: ["lone", "e"] },
  ],
  links: [
    link(bad, "b", "opposite"),
    link("c", bad, "same root"),
    link("b", "c", "similar"),
    link("d", bad, "easy to confuse"),
    link("f", "b", "similar"),
  ],
};

// The open tags and inner texts of a view's buttons, with the action each carries.
function buttonsOf(view) {
  return [...view.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map((m) => ({
    action: actionOf(m[1]),
    inner: m[2],
  }));
}

test("C03.7: wordView shows the word escaped, its English and example, each Dutch text lang=nl", async () => {
  const { wordView } = await load("wordView");
  const shown = wordView(bad, wordData);
  assert.ok(!shown.includes("<b>"), "the word is not escaped");
  assert.ok(!shown.includes("<u>"), "the English is not escaped");
  assert.ok(!shown.includes("<i>"), "the example is not escaped");
  assert.ok(!shown.includes("<s>"), "a neighbour's English is not escaped");
  assert.ok(!shown.includes('"x"'), "a quote is not escaped");
  assert.ok(shown.includes(badEsc), "the word is not shown escaped");
  assert.ok(
    shown.includes("&lt;u&gt;&quot;e&quot;&amp;q"),
    "the word's English is not shown escaped",
  );
  assert.equal(count(shown, "&lt;i&gt;&quot;v&quot;&amp;w"), 1, "the example is not shown once");
  assert.ok(shown.includes('class="word box verb"'), "the word's box has not its category's class");
  assert.ok(!shown.includes("No linked words."), "the word with links says no linked words");
  // Each Dutch text is the whole text of a tag of its own, and that tag is marked lang="nl".
  const dutch = [badEsc, "b", "c", "d", "&lt;i&gt;&quot;v&quot;&amp;w"];
  const nodes = [...shown.matchAll(/<([a-z0-9]+)([^>]*)>([^<]*)(?=<)/g)].filter((m) =>
    dutch.includes(m[3]),
  );
  assert.equal(nodes.length, 5, "a Dutch text is not a tag of its own");
  assert.ok(
    nodes.every((m) => m[2].includes('lang="nl"')),
    'a Dutch text is not lang="nl"',
  );
});

test("C03.7: wordView's neighbours, next and Back are buttons go turns into the word, the next word and the group", async () => {
  const { wordView } = await load("wordView");
  const buttons = buttonsOf(wordView(bad, wordData));
  const from = { screen: "word", dutch: bad };
  assert.equal(buttons.length, 5, "the view does not have 5 buttons");
  const neighbours = buttons.filter((b) => b.action.to === "word");
  assert.deepEqual(
    neighbours.map((b) => go(from, b.action, wordData)),
    [
      { screen: "word", dutch: "b" },
      { screen: "word", dutch: "c" },
      { screen: "word", dutch: "d" },
    ],
    "the neighbours' buttons do not give b, c and d in that order",
  );
  const expected = [
    ["b", "opposite", "&lt;s&gt;&quot;bee&quot;&amp;"],
    ["c", "same root", "cee"],
    ["d", "easy to confuse", "dee"],
  ];
  expected.forEach(([dutchText, kind, english], i) => {
    const inner = neighbours[i].inner;
    assert.ok(
      inner.includes(`<span lang="nl">${dutchText}</span>`),
      `${dutchText}'s button has not its Dutch`,
    );
    assert.ok(inner.includes(kind), `${dutchText}'s button has not its kind`);
    assert.ok(inner.includes(english), `${dutchText}'s button has not its English`);
  });
  const nexts = buttons.filter((b) => b.action.to === "next");
  assert.equal(nexts.length, 1, "the view does not have one next button");
  assert.deepEqual(
    go(from, nexts[0].action, wordData),
    { screen: "word", dutch: "c" },
    "the next button does not give the group's next word",
  );
  const backs = buttons.filter((b) => b.action.to === "back");
  assert.equal(backs.length, 1, "the view does not have one Back button");
  assert.equal(backs[0].inner, "Back", "the Back button is not labelled Back");
  assert.deepEqual(
    go(from, backs[0].action, wordData),
    { screen: "group", name: '<i>"g"&z' },
    "Back does not give the word's group",
  );
});

test("C03.7: wordView of a word with no link says so, keeps its next button and writes no empty element", async () => {
  const { wordView } = await load("wordView");
  const lone = wordView("lone", wordData);
  assert.equal(count(lone, "No linked words."), 1, "a word with no link does not say so");
  const actions = buttonsOf(lone).map((b) => b.action);
  assert.ok(!actions.some((a) => a.to === "word"), "a word with no link has a neighbour button");
  const next = actions.filter((a) => a.to === "next");
  assert.equal(next.length, 1, "a word with no link has no next button");
  assert.deepEqual(
    go({ screen: "word", dutch: "lone" }, next[0], wordData),
    { screen: "word", dutch: "e" },
    "the next button of a word with no link is not e",
  );
  assert.ok(!/<([a-z0-9]+)[^>]*><\/\1>/.test(lone), "an empty element is written");
});

test("C03.7: wordView of a word in no group has no next button, and of a neighbour's view reads the hostile word back whole", async () => {
  const { wordView } = await load("wordView");
  const stray = buttonsOf(wordView("f", wordData)).map((b) => b.action);
  assert.ok(!stray.some((a) => a.to === "next"), "a word in no group has a next button");
  const back = stray.filter((a) => a.to === "back");
  assert.equal(back.length, 1, "a word in no group has no Back button");
  assert.deepEqual(
    go({ screen: "word", dutch: "f" }, back[0], wordData),
    { screen: "maps" },
    "Back from a word in no group is not the maps",
  );
  assert.deepEqual(
    stray.filter((a) => a.to === "word").map((a) => a.dutch),
    ["b"],
    "f's one neighbour is not b",
  );

  // A neighbour's cells are escaped too, and its data-dutch reads back whole.
  const fromB = wordView("b", wordData);
  const words = buttonsOf(fromB)
    .map((b) => b.action)
    .filter((a) => a.to === "word");
  assert.deepEqual(
    words.map((a) => go({ screen: "word", dutch: "b" }, a, wordData)),
    [
      { screen: "word", dutch: bad },
      { screen: "word", dutch: "c" },
      { screen: "word", dutch: "f" },
    ],
    "b's neighbours do not read back as the hostile word, c and f",
  );
  assert.ok(!fromB.includes("<b>") && !fromB.includes("<s>"), "a cell is not escaped");
  assert.ok(!fromB.includes('"x"'), "a neighbour's quote is not escaped");
  assert.ok(fromB.includes(badEsc), "the neighbour's Dutch is not shown escaped");
  assert.ok(
    fromB.includes("&lt;u&gt;&quot;e&quot;&amp;q"),
    "the neighbour's English is not shown escaped",
  );
  assert.ok(
    fromB.includes("&lt;s&gt;&quot;bee&quot;&amp;"),
    "b's own English is not shown escaped",
  );
});

// The words, the group and the links of C08.3's views: a and b are linked as easy to confuse, b and
// c as similar, and the three are in one group.
const confuseData = {
  words: [word("a", "ay", "Noun"), word("b", "bee", "Noun"), word("c", "cee", "Noun")],
  groups: [{ name: "G", words: ["a", "b", "c"] }],
  links: [link("a", "b", "easy to confuse"), link("b", "c", "similar")],
};

// The position of a part of a named view, so that two views missing the same part say which.
function placeIn(view, text, part) {
  assert.ok(text.includes(part), `${view} has no ${part}`);
  return text.indexOf(part);
}

// The text of a word's button in a named view, from its data-dutch to the end of the button.
function buttonAt(view, text, dutch) {
  const start = placeIn(view, text, `data-dutch="${dutch}"`);
  const end = text.indexOf("</button>", start);
  assert.ok(end > start, `${view}: the button of ${dutch} does not end`);
  return text.slice(start, end);
}

test("C08.3: an easy to confuse link is drawn with its kind on the group map, on both words' maps and on both cards' backs", async () => {
  const { groupView } = await load("groupView");
  const drawn = groupView("G", confuseData);
  const first = placeIn("the group map", drawn, 'data-dutch="a"');
  const kind = placeIn("the group map", drawn, "easy to confuse");
  const second = placeIn("the group map", drawn, 'data-dutch="b"');
  assert.ok(first < kind && kind < second, "the group map does not draw a, its kind and then b");

  const { wordView } = await load("wordView");
  assert.ok(
    buttonAt("the word map of a", wordView("a", confuseData), "b").includes("easy to confuse"),
    "the word map of a does not draw b with the kind",
  );
  assert.ok(
    buttonAt("the word map of b", wordView("b", confuseData), "a").includes("easy to confuse"),
    "the word map of b does not draw a with the kind",
  );

  const { cardView } = await load("cardView");
  const progress = {
    version: 1,
    words: {},
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  };
  const counts = { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 };
  const back = (dutch) => ({
    screen: "card",
    cards: [dutch],
    at: 0,
    side: "back",
    message: "",
    counts,
    progress,
  });
  const cardOfA = cardView(back("a"), confuseData);
  const headingA = placeIn("the card of a", cardOfA, "Linked words");
  const liOfB = cardOfA.lastIndexOf(
    "<li>",
    placeIn("the card of a", cardOfA, '<span class="dutch" lang="nl">b</span>'),
  );
  assert.ok(liOfB > headingA, "the link of b is not under Linked words on a's card");
  assert.ok(
    cardOfA.slice(liOfB, cardOfA.indexOf("</li>", liOfB)).includes("easy to confuse"),
    "the link of b on a's card does not hold the kind",
  );
  const cardOfB = cardView(back("b"), confuseData);
  const headingB = placeIn("the card of b", cardOfB, "Linked words");
  const liOfA = cardOfB.lastIndexOf(
    "<li>",
    placeIn("the card of b", cardOfB, '<span class="dutch" lang="nl">a</span>'),
  );
  assert.ok(liOfA > headingB, "the link of a is not under Linked words on b's card");
  assert.ok(
    cardOfB.slice(liOfA, cardOfB.indexOf("</li>", liOfA)).includes("easy to confuse"),
    "the link of a on b's card does not hold the kind",
  );
});

// The words, the group and the links of C08.12's group map: a is drawn in two pairs, with b and
// with c; d, e and y are alone, y a word the list does not hold. a, b and d have an Example, a's
// hostile; c, e and y have none. a's link to x leaves the group, so x is drawn on a's word map only.
const exampleData = {
  words: [
    { ...word("a", "ay", "Noun"), example: bad },
    { ...word("b", "bee", "Noun"), example: "Het is b." },
    word("c", "cee", "Noun"),
    { ...word("d", "dee", "Noun"), example: "Een d hier." },
    word("e", "ee", "Noun"),
    { ...word("x", "ex", "Noun"), example: "Buiten de groep." },
  ],
  groups: [{ name: "G", words: ["a", "b", "c", "d", "e", "y"] }],
  links: [link("a", "b", "similar"), link("a", "c", "opposite"), link("a", "x", "same root")],
};

test("C08.12: every box of the group map holds its word's Example under its English, escaped and lang=nl", async () => {
  const { groupView } = await load("groupView");
  const drawn = groupView("G", exampleData);
  assert.ok(!drawn.includes(bad), "the group map holds a's Example unescaped");
  // The boxes with lang="nl" taken off the Example, so that a missing lang fails its own assertion.
  const plain = drawn.replaceAll('<span class="example" lang="nl">', '<span class="example">');
  const under = (english, example) =>
    `<span class="english">${english}</span><span class="example">${example}</span></button>`;
  assert.equal(
    count(plain, under("ay", badEsc)),
    2,
    "the box of a does not hold its Example in both pairs",
  );
  assert.equal(
    count(plain, under("bee", "Het is b.")),
    1,
    "the box of b does not hold its Example",
  );
  assert.equal(
    count(plain, under("dee", "Een d hier.")),
    1,
    "the box of d, alone, does not hold its Example",
  );
  assert.ok(
    drawn.includes(`<span class="english">cee</span></button>`),
    "the box of c, with no Example, holds an element after its English",
  );
  assert.ok(
    drawn.includes(`<span class="english">ee</span></button>`),
    "the box of e, with no Example, holds an element after its English",
  );
  assert.ok(
    drawn.includes(`<span lang="nl">y</span> <span class="english"></span></button>`),
    "the box of y, which the list does not hold, holds an element after its English",
  );
  assert.equal(count(drawn, 'class="example"'), 4, "the group map holds an Example of no box");
  assert.equal(
    count(drawn, '<span class="example" lang="nl">'),
    4,
    'an Example on the group map is not marked lang="nl"',
  );

  const { wordView } = await load("wordView");
  const map = wordView("a", exampleData);
  for (const dutch of ["b", "c", "x"]) {
    assert.ok(
      !buttonAt("the word map of a", map, dutch).includes('class="example"'),
      `the box of ${dutch} round a holds an Example`,
    );
  }
});

test("C08.13: the back of a card shows each linked word's note, escaped and as text, and no element for none", async () => {
  const { cardView } = await load("cardView");
  const noted = (from, to, kind, note) => ({ ...link(from, to, kind), note });
  const data = {
    words: [word("a", "ay", "Noun"), word("b", "bee", "Noun"), word("c", "cee", "Noun")],
    groups: [{ name: "G", words: ["a", "b"] }],
    links: [noted("a", "b", "easy to confuse", bad), noted("c", "a", "similar", "")],
  };
  const progress = {
    version: 1,
    words: {},
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  };
  const counts = { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 };
  const back = (dutch) => ({
    screen: "card",
    cards: [dutch],
    at: 0,
    side: "back",
    message: "",
    counts,
    progress,
  });
  const itemOf = (text, dutch) => {
    const at = text.lastIndexOf(
      "<li>",
      text.indexOf(`<span class="dutch" lang="nl">${dutch}</span>`),
    );
    assert.ok(at >= 0, `the card has no linked ${dutch}`);
    return text.slice(at, text.indexOf("</li>", at));
  };
  const cardOfA = cardView(back("a"), data);
  assert.ok(!cardOfA.includes(bad), "a's card holds the note unescaped");
  assert.ok(
    itemOf(cardOfA, "b").includes(`<span class="note">${badEsc}</span>`),
    "the link of b on a's card does not show its note, escaped",
  );
  assert.ok(
    !itemOf(cardOfA, "c").includes('class="note"'),
    "the link of c on a's card, with no note, holds a note element",
  );
  assert.equal(count(cardOfA, 'class="note"'), 1, "a's card holds a note of no link");
  const cardOfB = cardView(back("b"), data);
  assert.ok(
    itemOf(cardOfB, "a").includes(`<span class="note">${badEsc}</span>`),
    "the link of a on b's card does not show its note, escaped",
  );

  const { wordView } = await load("wordView");
  assert.ok(!wordView("a", data).includes('class="note"'), "the word map of a shows a note");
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

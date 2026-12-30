// The Words screen and a word's page (the spec's Day 13, C13.9 to C13.11): a row of the Words screen
// opens its word's page with a button that covers the row, and a word opened from the Words screen
// keeps its search, so that Back returns to it. A word opened from a group or the maps has no search,
// and Back goes to its group or the maps. States are made by `act`, as the page makes them, and the
// view is loaded inside each test (`load`), so a missing export fails by an assertion.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { act } from "../app/schedule.js";

const DAY = "2026-12-30";
const save = () => true;
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];

const WORDS = [
  { dutch: "ernstig", english: "serious", notes: "" },
  { dutch: "ernst", english: "seriousness", notes: "" },
  { dutch: "huis", english: "house", notes: "" },
  { dutch: '<b>"&', english: "odd", notes: "" },
  { dutch: "los", english: "loose", notes: "" },
];
const DATA = {
  words: WORDS,
  groups: [{ name: "Ziek zijn", words: ["ernstig", "ernst"] }],
  links: [{ from: "ernstig", to: "huis", kind: "similar", note: "", sentence: "", other: "" }],
};
const PROGRESS = { version: 1, words: {} };

// The words view, loaded by name: a tree without the function fails by an assertion.
async function load(...names) {
  const mod = await import("../app/words-view.js").catch(() => ({}));
  for (const name of names) assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

// The text of each row of the Words screen, its tags taken out and its spaces collapsed.
function rowTexts(page) {
  const items = [...page.matchAll(/<li class="word-row">(.*?)<\/li>/g)];
  return items.map(([, inner]) =>
    inner
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

// The inner HTML of each row of the Words screen.
function rowInners(page) {
  return [...page.matchAll(/<li class="word-row">(.*?)<\/li>/g)].map(([, inner]) => inner);
}

// The rules of the style: their selectors and their declarations, in source order.
function rules() {
  const clean = (text) => text.trim().replace(/\s+/g, " ");
  return [...style.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: selectors.split(",").map(clean),
    decls: body.split(";").flatMap((line) => {
      const at = line.indexOf(":");
      return at === -1 ? [] : [[line.slice(0, at).trim(), clean(line.slice(at + 1))]];
    }),
  }));
}

// What the style declares for the selector, merged over every rule that names it exactly; a later
// declaration wins.
function declared(selector) {
  const found = new Map();
  for (const rule of rules()) {
    if (!rule.selectors.includes(selector)) continue;
    for (const [property, value] of rule.decls) found.set(property, value);
  }
  return found;
}

// Whether any rule that names the selector exactly declares the property.
function namesPosition(selector) {
  return rules().some(
    (rule) => rule.selectors.includes(selector) && rule.decls.some(([p]) => p === "position"),
  );
}

// The Words screen, opened from Today on the progress.
function wordsScreen(progress = PROGRESS) {
  const today = { screen: "today", topic: "", message: "", progress };
  return act(today, { to: "words" }, DATA, DAY, save);
}

test("C13.9: each row of the Words screen opens its word's page with one button, written as the spec writes it", async () => {
  const { wordsView } = await load("wordsView");
  const state = wordsScreen();
  const page = wordsView(state, DATA, DAY);
  assert.ok(page.includes('class="word-open"'), "a row holds no button");

  const rows = rowInners(page);
  assert.equal(rows.length, WORDS.length, "the Words screen does not list every word");
  for (const row of rows) {
    assert.equal(row.split("<button").length - 1, 1, "a row does not hold exactly one button");
  }
  assert.ok(
    rows[0].startsWith(
      '<button class="word-open" data-to="word" data-dutch="ernstig"><span class="dutch" lang="nl">ernstig</span></button>',
    ),
    "the row of ernstig does not open its word with the button as the spec writes it",
  );
  assert.ok(
    rows[3].startsWith(
      '<button class="word-open" data-to="word" data-dutch="&lt;b&gt;&quot;&amp;"><span class="dutch" lang="nl">&lt;b&gt;&quot;&amp;</span></button>',
    ),
    'the row of <b>"& does not escape its word in the button',
  );
  assert.ok(!page.includes("<b>"), "the raw <b> of a word is in the HTML");

  assert.ok(
    page.includes('<button class="word-open" data-to="word" data-dutch="ernstig">'),
    "the button of ernstig is not written with its data",
  );
  const action = act(state, { to: "word", dutch: "ernstig" }, DATA, DAY, save);
  assert.equal(action.screen, "word", "the button does not open a word's page");
  assert.equal(action.dutch, "ernstig", "the button does not open ernstig");

  assert.deepEqual(rowTexts(page), [
    "ernstig serious New not started",
    "ernst seriousness New not started",
    "huis house New not started",
    "&lt;b&gt;&quot;&amp; odd New not started",
    "los loose New not started",
  ]);

  assert.equal(declared(".word-row").get("position"), "relative", "a row is not position relative");
  const open = declared(".word-open");
  assert.equal(open.get("min-height"), "0", "the button keeps its minimum height");
  assert.equal(open.get("margin"), "0", "the button keeps its margin");
  assert.equal(open.get("padding"), "0", "the button keeps its padding");
  assert.equal(open.get("border"), "0", "the button keeps its border");
  assert.equal(open.get("text-align"), "left", "the button is not aligned left");
  assert.equal(namesPosition(".word-open"), false, "the button has a position of its own");
  const cover = declared(".word-open::after");
  assert.equal(cover.get("content"), '""', "the cover has no content");
  assert.equal(cover.get("position"), "absolute", "the cover is not absolute");
  assert.equal(cover.get("inset"), "0", "the cover does not fill the row");
});

test("C13.10: a word opened from the Words screen carries its search, and Back returns to it", async () => {
  for (const search of ["ernst", ""]) {
    const words = { screen: "words", search, progress: PROGRESS };
    const page = act(words, { to: "word", dutch: "ernstig" }, DATA, DAY, save);
    const label = `search "${search}"`;
    assert.equal(page.search, search, `${label}: the word's page has no search`);
    assert.ok("search" in page, `${label}: the word's page has no search key`);
    assert.deepEqual(
      page,
      { screen: "word", dutch: "ernstig", search, progress: PROGRESS },
      `${label}: the word's page is not as the spec writes it`,
    );
    const back = { screen: "words", search, progress: PROGRESS };
    assert.deepEqual(
      act(page, { to: "back" }, DATA, DAY, save),
      back,
      `${label}: Back does not return to the search`,
    );

    const next = act(page, { to: "next" }, DATA, DAY, save);
    assert.deepEqual(
      next,
      { screen: "word", dutch: "ernst", search, progress: PROGRESS },
      `${label}: next does not carry the search`,
    );
    assert.deepEqual(
      act(next, { to: "back" }, DATA, DAY, save),
      back,
      `${label}: Back after next does not return to the search`,
    );

    const linked = act(page, { to: "word", dutch: "huis" }, DATA, DAY, save);
    assert.deepEqual(
      linked,
      { screen: "word", dutch: "huis", search, progress: PROGRESS },
      `${label}: a linked word does not carry the search`,
    );
    assert.deepEqual(
      act(linked, { to: "back" }, DATA, DAY, save),
      back,
      `${label}: Back from a linked word does not return to the search`,
    );
  }
});

test("C13.11: a word opened from a group or the maps has no search, and Back gives its group or the maps", () => {
  const group = { screen: "group", name: "Ziek zijn", progress: PROGRESS };
  const fromGroup = act(group, { to: "word", dutch: "ernstig" }, DATA, DAY, save);
  assert.equal("search" in fromGroup, false, "a word opened from a group has a search");
  assert.deepEqual(act(fromGroup, { to: "back" }, DATA, DAY, save), group, "Back is not the group");

  const maps = { screen: "maps", progress: PROGRESS };
  const los = act(maps, { to: "word", dutch: "los" }, DATA, DAY, save);
  assert.equal("search" in los, false, "a word opened from the maps has a search");
  assert.deepEqual(act(los, { to: "back" }, DATA, DAY, save), maps, "Back is not the maps");

  const ernst = act(maps, { to: "word", dutch: "ernst" }, DATA, DAY, save);
  const nextErnst = act(ernst, { to: "next" }, DATA, DAY, save);
  assert.equal("search" in nextErnst, false, "next from the maps has a search");
  assert.deepEqual(
    act(nextErnst, { to: "back" }, DATA, DAY, save),
    group,
    "Back after next is not the group",
  );

  const linked = act(fromGroup, { to: "word", dutch: "huis" }, DATA, DAY, save);
  assert.equal("search" in linked, false, "a linked word from a group has a search");
  assert.deepEqual(
    act(linked, { to: "back" }, DATA, DAY, save),
    maps,
    "Back from a linked word is not the maps",
  );
});

// The Words screen (the spec's C07.8 to C07.10): every word of the file with its box and the day it
// is next due, the search that narrows them, and the words missed three times or more with their
// notes above the list. Each test loads the module inside itself (`load`). States are made by
// `act`, as the page makes them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { act } from "../app/schedule.js";

const DAY = "2026-12-27";
const HEADING = "Missed three times or more";
const CANNOT_READ = "The saved progress cannot be read.";
const save = () => true;

// The word file: seven words, in this order.
const WORDS = [
  { dutch: "huis", english: "house", notes: "" },
  { dutch: "café", english: "coffee house", notes: "Say ka-fee." },
  { dutch: "lopen", english: "to walk", notes: "Irregular: liep, gelopen." },
  { dutch: "weg", english: "road", notes: "" },
  { dutch: "zee", english: "sea", notes: "" },
  { dutch: "fiets", english: "bicycle", notes: "" },
  { dutch: "boom", english: "tree", notes: "" },
];
const DATA = { words: WORDS, groups: [], links: [] };

// This phone: `weg` not started, `fiets` with no `misses`, and `oud` retired from the file.
const PROGRESS = {
  version: 1,
  words: {
    huis: { box: 3, due: "2027-01-02", misses: 2, started: "2026-12-01" },
    café: { box: 1, due: "2026-12-27", misses: 4, started: "2026-12-01" },
    lopen: { box: 2, due: "2026-12-20", misses: 3, started: "2026-12-01" },
    zee: { box: 4, due: "2027-02-10", misses: 4, started: "2026-12-01" },
    fiets: { box: 5, due: "2027-03-15", started: "2026-12-01" },
    boom: { box: 1, due: "2026-12-28", misses: 5, started: "2026-12-01" },
    oud: { box: 2, due: "2026-12-27", misses: 6, started: "2026-12-01" },
  },
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
};

// The module's functions, each name checked in the order given. A tree without the file fails on
// the first name, by an assertion and not by an import error that prints an absolute path.
async function load(...names) {
  const mod = await import("../app/words-view.js").catch(() => ({}));
  for (const name of names) assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

// The Words screen opened from Today, as the tab opens it, on this progress.
function opened(progress = PROGRESS) {
  const today = { screen: "today", topic: "", message: "", progress };
  return act(today, { to: "words" }, DATA, DAY, save);
}

// The text of each <li> of a class, its tags taken out and its spaces collapsed.
function texts(html, cls) {
  const items = [...html.matchAll(new RegExp(`<li class="${cls}">(.*?)</li>`, "g"))];
  return items.map(([, inner]) =>
    inner
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

const dutchOf = (words) => words.map((w) => w.dutch);

test("C07.8: the Words screen lists every word with its box and the day it is due", async () => {
  const { wordsView } = await load("wordsView");
  const state = opened();
  assert.equal(state.screen, "words", "the words action does not open the Words screen");
  const rows = texts(wordsView(state, DATA, DAY), "word-row");
  const row = (dutch) => rows.find((text) => text.startsWith(`${dutch} `));
  assert.equal(
    row("huis"),
    "huis house Box 3 due 2 Jan",
    "a later due day is not its day and month",
  );
  assert.equal(
    row("lopen"),
    "lopen to walk Box 2 due today",
    "a word due earlier is not due today",
  );
  assert.equal(row("weg"), "weg road New not started", "a new word is not New and not started");
  assert.deepEqual(
    rows,
    [
      "huis house Box 3 due 2 Jan",
      "café coffee house Box 1 due today",
      "lopen to walk Box 2 due today",
      "weg road New not started",
      "zee sea Box 4 due 10 Feb",
      "fiets bicycle Box 5 due 15 Mar",
      "boom tree Box 1 due 28 Dec",
    ],
    "the rows are not the file's words with their box and due day",
  );
  const broken = act(
    { screen: "today", topic: "", message: "", progress: null, problem: CANNOT_READ },
    { to: "words" },
    DATA,
    DAY,
    save,
  );
  assert.equal(broken.problem, CANNOT_READ, "the Words screen drops the problem");
  const shown = wordsView(broken, DATA, DAY);
  assert.equal(
    shown,
    `<p class="problem">${CANNOT_READ}</p>`,
    "with a problem the screen is not its sentence alone",
  );
});

test("C07.9: a search keeps the words whose Dutch or English holds the text", async () => {
  const { wordsView, findWords } = await load("findWords", "wordsView");
  const state = opened();
  assert.equal(state.search, "", "the Words screen does not open with an empty search");
  const search = (text) => act(state, { to: "search", text }, DATA, DAY, save);
  assert.equal(search("cafe").search, "cafe", "the search action does not set the search");
  assert.deepEqual(dutchOf(findWords(WORDS, "cafe")), ["café"], "cafe does not find café");
  assert.deepEqual(dutchOf(findWords(WORDS, "CAFÉ")), ["café"], "the search minds case or accents");
  assert.deepEqual(
    dutchOf(findWords(WORDS, "bicyc")),
    ["fiets"],
    "the search does not look in the English",
  );
  assert.deepEqual(
    dutchOf(findWords(WORDS, "  fiets ")),
    ["fiets"],
    "the search keeps the spaces around it",
  );
  assert.deepEqual(
    dutchOf(findWords(WORDS, "o")),
    ["huis", "café", "lopen", "weg", "boom"],
    "the words kept are not in the file's order",
  );
  assert.deepEqual(
    dutchOf(findWords(WORDS, "")),
    dutchOf(WORDS),
    "an empty search does not keep all",
  );
  assert.deepEqual(
    texts(wordsView(search("cafe"), DATA, DAY), "word-row"),
    ["café coffee house Box 1 due today"],
    "the screen does not show the words the search keeps",
  );
  const none = wordsView(search("xyz"), DATA, DAY);
  assert.deepEqual(texts(none, "word-row"), [], "a search that finds nothing shows a word");
  assert.ok(none.includes("No word matches."), "a search that finds nothing does not say so");
  const field = /<input type="search"[^>]* data-to="search"[^>]* value="cafe">/;
  assert.match(
    wordsView(search("cafe"), DATA, DAY),
    field,
    "the screen has no field with the search",
  );
  const today = { screen: "today", topic: "", message: "", progress: PROGRESS };
  const elsewhere = act(today, { to: "search", text: "cafe" }, DATA, DAY, save);
  assert.deepEqual(elsewhere, today, "the search changes a screen other than Words");
});

test("C07.10: the words missed three times or more are above the list, most first", async () => {
  const { wordsView } = await load("wordsView");
  const html = wordsView(opened(), DATA, DAY);
  const missed = texts(html, "missed-word").map((text) => text.split(" ")[0]);
  const atLeastThree = ["boom", "café", "lopen", "zee"];
  assert.deepEqual(
    [...missed].sort(),
    atLeastThree,
    "the missed words are not those with 3 or more",
  );
  assert.deepEqual(missed, ["boom", "café", "zee", "lopen"], "the missed words are not most first");
  assert.ok(html.includes('<p class="notes">Say ka-fee.</p>'), "a missed word has no notes");
  assert.ok(
    !html.includes('<p class="notes"></p>'),
    "a missed word without notes has an empty one",
  );
  assert.deepEqual(
    texts(html, "missed-word"),
    [
      "boom Missed 5 times",
      "café Missed 4 times Say ka-fee.",
      "zee Missed 4 times",
      "lopen Missed 3 times Irregular: liep, gelopen.",
    ],
    "the missed words are not those with 3 misses or more, most first, with their notes",
  );
  const heading = html.indexOf(HEADING);
  assert.ok(heading !== -1, "there is no missed heading");
  assert.ok(
    heading < html.indexOf('<li class="word-row">'),
    "the missed words are not above the list",
  );
  const few = { ...PROGRESS, words: { huis: PROGRESS.words.huis, fiets: PROGRESS.words.fiets } };
  assert.ok(
    !wordsView(opened(few), DATA, DAY).includes(HEADING),
    "a heading is shown with no missed word",
  );
  const searched = act(opened(), { to: "search", text: "boom" }, DATA, DAY, save);
  assert.ok(
    !wordsView(searched, DATA, DAY).includes(HEADING),
    "the missed words are shown during a search",
  );
});

// What app/words.js reads from the maintainer's sheet (the spec's "The files, exactly", C01.1 to
// C01.5). The module is loaded inside each test, so that on a tree without it each test fails by
// an assertion and not by an import error that prints an absolute path.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

async function load() {
  try {
    return await import("../app/words.js");
  } catch (error) {
    assert.fail(`app/words.js cannot be loaded: ${error.code ?? error.name}`);
  }
}

const header = "Dutch,English,Example,Category,Topic,Grammar,Notes,Learned";
const plain = [
  header,
  'huis,house,"Een huis.\nMooi.",Woorden,Wonen,het,Basis,2026-01-02',
  "boom,tree,Een boom.,Woorden,Natuur,de,Basis,2026-01-03",
].join("\n");
const expectedWords = [
  {
    row: 2,
    dutch: "huis",
    english: "house",
    example: "Een huis.\nMooi.",
    category: "Woorden",
    topic: "Wonen",
    grammar: "het",
    notes: "Basis",
    learned: "2026-01-02",
  },
  {
    row: 3,
    dutch: "boom",
    english: "tree",
    example: "Een boom.",
    category: "Woorden",
    topic: "Natuur",
    grammar: "de",
    notes: "Basis",
    learned: "2026-01-03",
  },
];

test("C01.1: a BOM, CRLF, other column order and an unknown column give the same words", async () => {
  const { readWords } = await load();
  const shuffled =
    [
      '\uFEFF"Learned",Notes,English,Extra,Grammar,Topic,Category,Example,Dutch',
      '2026-01-02,Basis,house,x,het,Wonen,Woorden,"Een huis.\r\nMooi.",huis',
      "2026-01-03,Basis,tree,x,de,Natuur,Woorden,Een boom.,boom",
    ].join("\r\n") + "\r\n";
  const fromPlain = readWords(plain);
  const fromShuffled = readWords(shuffled);
  assert.deepEqual(fromPlain.problems, []);
  assert.deepEqual(fromShuffled.problems, []);
  assert.deepEqual(fromShuffled.words, fromPlain.words);
  assert.deepEqual(fromPlain.words, expectedWords);
});

test("C01.2: a quoted cell keeps its commas, its doubled quotes and its line break", async () => {
  const { readWords } = await load();
  const text =
    'Dutch,English,Example\nhuis,house,"Een huis, een ""tuin""\nen een boom."\nboom,tree,\n';
  const { words, problems } = readWords(text);
  assert.deepEqual(problems, []);
  assert.equal(words.length, 2);
  assert.equal(words[0].example, 'Een huis, een "tuin"\nen een boom.');
  assert.equal(words[1].row, 3);

  // A blank line is a row whose cells are all empty: skipped, and its number still counted.
  const blank = readWords("Dutch,English\nhuis,house\n\nboom,tree\n");
  assert.deepEqual(blank.problems, []);
  assert.deepEqual(
    blank.words.map((w) => [w.row, w.dutch]),
    [
      [2, "huis"],
      [4, "boom"],
    ],
  );
});

test("C01.3: empty, spaces-only, repeated and one-cell rows give four problems in row order", async () => {
  const { readWords } = await load();
  const text = "Dutch,English\nHuis,house\n,empty\nboom,   \nHuis,again\nkort\nhuis,home\n";
  const { words, problems } = readWords(text);
  assert.deepEqual(problems, [
    "row 3: Dutch is empty",
    "row 4: English is empty",
    'row 5: "Huis" is already in row 2',
    "row 6: 1 cells, the header has 2",
  ]);
  assert.deepEqual(
    words.map((w) => [w.row, w.dutch]),
    [
      [2, "Huis"],
      [7, "huis"],
    ],
  );
});

test("C01.4: a missing column, a column twice, an open quote and an empty file give their problem", async () => {
  const { readWords } = await load();
  const missing = readWords("Dutch,Example\nhuis,x\n");
  assert.deepEqual(missing.problems, ["column English is missing"]);
  assert.deepEqual(missing.words, []);

  const twice = readWords("Dutch,English,Dutch\nhuis,house,huis\n");
  assert.deepEqual(twice.problems, ["column Dutch is there twice"]);
  assert.deepEqual(twice.words, []);

  const open = readWords('Dutch,English\nhuis,house\nboom,"tree\n');
  assert.deepEqual(open.problems, ["row 3: a quoted cell is not closed"]);
  assert.deepEqual(
    open.words.map((w) => w.dutch),
    ["huis"],
  );

  const empty = readWords("");
  assert.deepEqual(empty.problems, ["column Dutch is missing", "column English is missing"]);
  assert.deepEqual(empty.words, []);
});

test("C01.5: no file of app/ but main.js reads the clock, the page or the storage", () => {
  const folder = new URL("../app/", import.meta.url);
  const files = existsSync(folder) ? readdirSync(folder).filter((f) => f !== "main.js") : [];
  if (files.length === 0) assert.fail("no file of app/ to read");
  const tokens = ["Date.now", "new Date()", "document.", "window.", "localStorage", "fetch("];
  const found = [];
  for (const file of files) {
    const source = readFileSync(new URL(file, folder), "utf8");
    for (const token of tokens) {
      if (source.includes(token)) found.push(`${file}: ${token}`);
    }
  }
  assert.deepEqual(found, []);
});

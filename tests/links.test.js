// What app/links.js reads from the maintainer's sheets: the groups of words and the links between
// them (the spec's "The files, exactly", C01.6 to C01.9). The module is loaded inside each test, so
// that on a tree without it each test fails by an assertion and not by an import error that prints
// an absolute path.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

async function load() {
  try {
    return await import("../app/links.js");
  } catch (error) {
    assert.fail(`app/links.js cannot be loaded: ${error.code ?? error.name}`);
  }
}

const list = (...dutch) => dutch.map((d) => ({ dutch: d }));

test("C01.6: readGroups gives the groups and their words in the file's order", async () => {
  const { readGroups } = await load();
  const words = list("huis", "deur", "boom", "appel");
  const text = ["Group,Dutch", "Wonen,huis", "Wonen,deur", "Natuur,boom", "Natuur,appel"].join(
    "\n",
  );
  assert.deepEqual(readGroups(text, words), {
    groups: [
      { name: "Wonen", words: ["huis", "deur"] },
      { name: "Natuur", words: ["boom", "appel"] },
    ],
    problems: [],
  });
});

test("C01.7: an unknown word, a word in two groups and a group that starts again give the table's strings", async () => {
  const { readGroups } = await load();
  const words = list("huis", "deur", "boom", "kat", "hond");
  const text = [
    "Group,Dutch",
    "Wonen,huis",
    "Wonen,huiss",
    "Natuur,boom",
    "Natuur,huis",
    "Wonen,deur",
    "Dieren,deur",
    // Row 8 is one cell short: refused by the table, it ends no group, so row 9 is accepted.
    "Fruit",
    "Dieren,kat",
    // Row 10 is refused, and still ends "Dieren".
    "Planten,muis",
    "Dieren,hond",
  ].join("\n");
  assert.deepEqual(readGroups(text, words), {
    groups: [
      { name: "Wonen", words: ["huis"] },
      { name: "Natuur", words: ["boom"] },
      { name: "Dieren", words: ["kat"] },
    ],
    problems: [
      'row 3: "huiss" is not in the word list',
      'row 5: "huis" is already in group "Wonen"',
      'row 6: group "Wonen" already ended',
      'row 7: "deur" is already in group "Wonen"',
      "row 8: 1 cells, the header has 2",
      'row 10: "muis" is not in the word list',
      'row 11: group "Dieren" already ended',
    ],
  });
});

test("C01.8: readLinks gives a link of each kind with its six fields, and missing columns as empty", async () => {
  const { readLinks } = await load();
  const words = list(
    "groot",
    "klein",
    "werken",
    "de werker",
    "mooi",
    "prachtig",
    "liggen",
    "leggen",
  );
  const text = [
    "From,To,Kind,Note,Sentence,Other",
    "groot,klein,opposite,size,,",
    "werken,de werker,same root,,,",
    'mooi,prachtig,similar,"nice, very",,',
    "liggen,leggen,easy to confuse,lie or lay,Ik [lig] op bed.,leggen",
  ].join("\n");
  assert.deepEqual(readLinks(text, words), {
    links: [
      { from: "groot", to: "klein", kind: "opposite", note: "size", sentence: "", other: "" },
      { from: "werken", to: "de werker", kind: "same root", note: "", sentence: "", other: "" },
      {
        from: "mooi",
        to: "prachtig",
        kind: "similar",
        note: "nice, very",
        sentence: "",
        other: "",
      },
      {
        from: "liggen",
        to: "leggen",
        kind: "easy to confuse",
        note: "lie or lay",
        sentence: "Ik [lig] op bed.",
        other: "leggen",
      },
    ],
    problems: [],
  });
  assert.deepEqual(readLinks("From,To,Kind,Note\ngroot,klein,opposite,size", words), {
    links: [
      { from: "groot", to: "klein", kind: "opposite", note: "size", sentence: "", other: "" },
    ],
    problems: [],
  });
});

test("C01.9: unknown words, an unknown kind, a pair given again and a word linked to itself give the table's strings", async () => {
  const { readLinks } = await load();
  const words = list("a", "b", "c");
  const text = [
    "From,To,Kind,Note,Sentence,Other",
    "b,a,similar,,,",
    "huiss,a,opposite,,,",
    "a,c,synonym,,,",
    "a,b,opposite,,,",
    "c,huiss,similar,,,",
    "c,c,similar,,,",
    "a,c,synonym,,,",
    "x,x,similar,,,",
    "c,c,similar,,,",
    "a,b",
  ].join("\n");
  assert.deepEqual(readLinks(text, words), {
    links: [{ from: "b", to: "a", kind: "similar", note: "", sentence: "", other: "" }],
    problems: [
      'row 3: "huiss" is not in the word list',
      'row 4: unknown Kind "synonym"',
      'row 5: "a" and "b" are already linked in row 2',
      'row 6: "huiss" is not in the word list',
      'row 7: "c" is linked to itself',
      'row 8: unknown Kind "synonym"',
      'row 8: "a" and "c" are already linked in row 4',
      'row 9: "x" is not in the word list',
      'row 9: "x" is linked to itself',
      'row 10: "c" is linked to itself',
      "row 11: 2 cells, the header has 6",
    ],
  });
});

test("C05.1: readLinks refuses a Sentence without one [form], without its Other, with Other as the form, or on another kind", async () => {
  const { readLinks } = await load();
  const words = list(
    "weten",
    "kennen",
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
    "g",
    "h",
    "i",
    "j",
    "k",
    "l",
    "m",
    "n",
    "o",
    "p",
    "q",
    "r",
    "s",
    "t",
  );
  const text = [
    "From,To,Kind,Note,Sentence,Other",
    "kennen,weten,easy to confuse,,Ik [ken] hem.,weet", // row 2: right, kept
    "a,b,easy to confuse,same,,", // row 3: neither cell, kept
    "c,d,easy to confuse,,Ik ken hem.,weet", // row 4: no brackets
    "e,f,easy to confuse,,Ik [ken] [hem].,weet", // row 5: two
    "g,h,easy to confuse,,Ik [] hem.,weet", // row 6: empty
    "i,j,easy to confuse,,Ik [ken hem.,weet", // row 7: not closed
    "k,l,easy to confuse,,Ik [ken] hem.,", // row 8: no Other
    "m,n,easy to confuse,,,weet", // row 9: no Sentence
    "o,p,easy to confuse,,Ik [ken] hem.,ken", // row 10: Other is the form
    "q,r,similar,,Ik [ken] hem.,weet", // row 11: another kind
    "s,t,easy to confuse,,Ik [ ] hem.,weet", // row 12: blank
  ].join("\n");
  assert.deepEqual(readLinks(text, words), {
    links: [
      {
        from: "kennen",
        to: "weten",
        kind: "easy to confuse",
        note: "",
        sentence: "Ik [ken] hem.",
        other: "weet",
      },
      { from: "a", to: "b", kind: "easy to confuse", note: "same", sentence: "", other: "" },
    ],
    problems: [
      "row 4: Sentence needs one [form]",
      "row 5: Sentence needs one [form]",
      "row 6: Sentence needs one [form]",
      "row 7: Sentence needs one [form]",
      "row 8: Sentence and Other go together",
      "row 9: Sentence and Other go together",
      "row 10: Other is the right form",
      'row 11: only "easy to confuse" has a Sentence',
      "row 12: Sentence needs one [form]",
    ],
  });
});

test("C05.2: every easy-to-confuse link of words/links.csv has a Sentence or a Note, and one has a Sentence", async () => {
  const { readTable } = await import("../app/words.js");
  const text = readFileSync(new URL("../words/links.csv", import.meta.url), "utf8");
  const confusing = readTable(
    text,
    ["From", "To", "Kind"],
    ["From", "To", "Kind", "Note", "Sentence", "Other"],
  )
    .rows.map((r) => r.cells)
    .filter((c) => c.Kind === "easy to confuse");
  const neither = confusing
    .filter((c) => c.Sentence === "" && c.Note === "")
    .map((c) => `${c.From} and ${c.To}`);
  const withSentence = confusing.filter((c) => c.Sentence !== "").length;
  assert.deepEqual(
    { neither, someHaveASentence: withSentence > 0 },
    { neither: [], someHaveASentence: true },
  );
});

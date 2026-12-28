// What the maps are drawn from (the spec's C03.1, C03.2, C03.4 and C08.13): the topics of the groups, the pairs
// of a group, the neighbours of a word and the screen each tap goes to. Each test loads its
// module inside itself, so that a missing function fails by an assertion and not by an import
// error.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load(file, name) {
  const mod = await import(`../app/${file}`);
  assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

const word = (dutch, topic) => ({ dutch, english: dutch, topic });

const link = (from, to, kind) => ({ from, to, kind, note: "", sentence: "", other: "" });

test("C03.1: topicsOf gives the topics in their first group's order, each group with its number of words", async () => {
  const { topicsOf } = await load("links.js", "topicsOf");
  const words = [
    word("h", "Huis"),
    word("i", "Huis"),
    word("a", "Werk"),
    word("b", "Werk"),
    word("c", "Werk"),
    word("w", "Werk"),
    word("v", "Werk"),
  ];
  const groups = [
    { name: "G1", words: ["a", "b"] },
    { name: "G2", words: ["h", "w", "v"] },
    { name: "G3", words: ["c"] },
  ];
  assert.deepEqual(topicsOf(groups, words), [
    {
      topic: "Werk",
      groups: [
        { name: "G1", count: 2 },
        { name: "G3", count: 1 },
      ],
    },
    { topic: "Huis", groups: [{ name: "G2", count: 3 }] },
  ]);
  assert.deepEqual(topicsOf([], words), []);
});

test("C03.2: groupMap gives each link inside the group once, in the file's order, and the words in none", async () => {
  const { groupMap } = await load("links.js", "groupMap");
  const group = { name: "G", words: ["e", "a", "b", "c", "d"] };
  const links = [
    link("b", "c", "similar"),
    link("a", "b", "opposite"),
    link("a", "x", "similar"),
    link("c", "a", "same root"),
    link("y", "z", "similar"),
    link("x", "d", "easy to confuse"),
  ];
  const { pairs, alone } = groupMap(group, links);
  assert.deepEqual(pairs, [links[0], links[1], links[3]]);
  assert.equal(pairs.length, 3, "pairs count");
  assert.equal(pairs[0], links[0], "pair 0 is the link itself");
  assert.equal(pairs[1], links[1], "pair 1 is the link itself");
  assert.equal(pairs[2], links[3], "pair 2 is the link itself");
  assert.deepEqual(alone, ["e", "d"]);

  const single = groupMap({ name: "S", words: ["a"] }, links);
  assert.deepEqual(single, { pairs: [], alone: ["a"] });
});

test("C08.13: neighbours gives the other word, the kind and the note of each link naming the word, in the file's order", async () => {
  const { neighbours } = await load("links.js", "neighbours");
  const noted = (from, to, kind, note) => ({ ...link(from, to, kind), note });
  const links = [
    noted("a", "b", "opposite", "tegenover"),
    noted("c", "a", "same root", ""),
    noted("x", "y", "similar", "n"),
    noted("a", "z", "easy to confuse", "<i>&"),
  ];
  assert.deepEqual(neighbours("a", links), [
    { dutch: "b", kind: "opposite", note: "tegenover" },
    { dutch: "c", kind: "same root", note: "" },
    { dutch: "z", kind: "easy to confuse", note: "<i>&" },
  ]);
  assert.deepEqual(neighbours("q", links), []);
  assert.deepEqual(neighbours("y", links), [{ dutch: "x", kind: "similar", note: "n" }]);
});

test("C03.4: go gives the screen each tap names, back to the group or the list, next round the group", async () => {
  const { go } = await load("schedule.js", "go");
  const words = ["a", "b", "c", "d", "e"].map((d) => word(d, "T"));
  const groups = [
    { name: "G1", words: ["a", "b", "c"] },
    { name: "G2", words: ["d"] },
  ];
  const data = deepFreeze({ words, groups, links: [] });
  const M = deepFreeze({ screen: "maps" });
  const grp = (name) => deepFreeze({ screen: "group", name });
  const wd = (dutch) => deepFreeze({ screen: "word", dutch });
  const rows = [
    ["M", M, { to: "group", name: "G1" }, grp("G1")],
    ["grp G1", grp("G1"), { to: "word", dutch: "b" }, wd("b")],
    ["wd b", wd("b"), { to: "maps" }, M],
    ["wd b, to e", wd("b"), { to: "word", dutch: "e" }, wd("e")],
    ["back from b", wd("b"), { to: "back" }, grp("G1")],
    ["back from d", wd("d"), { to: "back" }, grp("G2")],
    ["back from e", wd("e"), { to: "back" }, M],
    ["back from group", grp("G1"), { to: "back" }, M],
    ["back from maps", M, { to: "back" }, M],
    ["next from a", wd("a"), { to: "next" }, wd("b")],
    ["next from b", wd("b"), { to: "next" }, wd("c")],
    ["next from c", wd("c"), { to: "next" }, wd("a")],
    ["next from d", wd("d"), { to: "next" }, wd("d")],
    ["next from e", wd("e"), { to: "next" }, wd("e")],
    ["next on group", grp("G1"), { to: "next" }, grp("G1")],
    ["next on maps", M, { to: "next" }, M],
    ["group Nope", wd("b"), { to: "group", name: "Nope" }, wd("b")],
    ["word zz", grp("G1"), { to: "word", dutch: "zz" }, grp("G1")],
  ];
  for (const [name, state, action, expected] of rows) {
    assert.deepEqual(go(state, action, data), expected, name);
  }
});

// Freezes an object and everything inside it, so that a rule which writes to a state or to the
// data throws instead of changing them.
function deepFreeze(value) {
  if (value && typeof value === "object") {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

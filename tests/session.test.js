// What app/schedule.js does with the words due and the new words of a day (the spec's "The rules,
// exactly", C02.5 to C02.8 and C02.11, and "The 40 days"). Each test loads the module inside
// itself, so that a missing function fails by an assertion and not by an import error.
import assert from "node:assert/strict";
import { test } from "node:test";

const word = (dutch, topic = "T", learned = "2026-12-01") => ({
  dutch,
  english: dutch,
  topic,
  learned,
});

async function load(name) {
  const mod = await import("../app/schedule.js");
  assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

test("C02.5: dueWords gives the words due that day or earlier, longest overdue first", async () => {
  const { dueWords } = await load("dueWords");
  const words = ["een", "vier", "twee", "drie", "vijf", "zes"].map((d) => word(d));
  const started = (due) => ({ box: 2, due, misses: 0, started: "2026-12-01" });
  const progress = {
    words: {
      een: started("2027-01-10"),
      vier: started("2027-01-08"),
      twee: started("2027-01-08"),
      drie: started("2027-01-05"),
      vijf: started("2027-01-11"),
      weg: started("2027-01-01"),
    },
  };
  const before = structuredClone(progress);

  assert.deepEqual(dueWords(words, progress, "2027-01-10"), ["drie", "vier", "twee", "een"]);
  assert.deepEqual(progress, before);
});

test("C02.6: session adds only as many new words as newPerDay leaves room for", async () => {
  const { session, answerWord } = await load("session");
  const D = "2027-01-10";
  const dueWord = (due, box) => ({ box, due, misses: 0, started: "2026-12-01" });

  // Two due words, N words started that day, K new words; the list is d1, d2, the s words, the n words.
  const build = (N, K) => {
    const sWords = Array.from({ length: N }, (_, i) => word(`s${i + 1}`));
    const nWords = Array.from({ length: K }, (_, i) => word(`n${i + 1}`));
    const words = [word("d1"), word("d2"), ...sWords, ...nWords];
    const progress = { words: { d1: dueWord("2027-01-09", 2), d2: dueWord("2027-01-09", 2) } };
    for (const w of sWords) {
      progress.words[w.dutch] = { box: 1, due: "2027-01-11", misses: 0, started: D };
    }
    return { data: { words, groups: [], links: [] }, progress };
  };

  const cases = [
    [3, 7, 8, ["d1", "d2", "n1", "n2", "n3", "n4", "n5"]],
    [8, 7, 8, ["d1", "d2"]],
    [9, 7, 8, ["d1", "d2"]],
    [0, 7, 0, ["d1", "d2"]],
    [0, 2, 8, ["d1", "d2", "n1", "n2"]],
  ];
  const got = cases.map(([N, K, newPerDay]) => {
    const { data, progress } = build(N, K);
    return session(data, progress, D, { newPerDay });
  });
  assert.deepEqual(
    got,
    cases.map(([, , , want]) => want),
  );

  // Asked again on the same day: the words answered that day do not come back, and the new
  // ones started on it count against newPerDay (3 - 2 = 1).
  const { data, progress } = build(0, 5);
  assert.deepEqual(session(data, progress, D, { newPerDay: 3 }), ["d1", "d2", "n1", "n2", "n3"]);
  let after = answerWord(progress, "d1", true, D);
  after = answerWord(after, "d2", false, D);
  after = answerWord(after, "n1", false, D);
  after = answerWord(after, "n2", true, D);
  assert.deepEqual(session(data, after, D, { newPerDay: 3 }), ["n3"]);
});

test("C02.7: new words come in the groups' order, then the ungrouped ones by learned date", async () => {
  const { session } = await load("session");
  const words = [
    word("v", "T", "2026-12-15"),
    word("q", "T", ""),
    word("r", "T", "2026-12-01"),
    word("s", "T", "2026-12-10"),
    word("t", "T", "2026-12-01"),
    word("u", "T", "2026-12-01"),
    word("p", "T", "2026-12-15"),
    word("w", "T", "2026-12-01"),
  ];
  const groups = [
    { name: "G1", words: ["u", "t"] },
    { name: "G2", words: ["w", "ghost", "r"] },
  ];
  const data = { words, groups, links: [] };
  const progress = { words: {}, pairs: {} };
  const day = "2027-01-10";

  assert.deepEqual(session(data, progress, day, { newPerDay: 20 }), [
    "u",
    "t",
    "w",
    "r",
    "s",
    "v",
    "p",
    "q",
  ]);
  assert.deepEqual(session(data, progress, day, { newPerDay: 3 }), ["u", "t", "w"]);
  // A progress with no words yet: every word is new.
  let fromEmpty;
  assert.doesNotThrow(() => {
    fromEmpty = session(data, {}, day, { newPerDay: 3 });
  }, "a progress with no words throws");
  assert.deepEqual(fromEmpty, ["u", "t", "w"]);
});

test("C02.8: with a topic, session holds only that topic's due and new words", async () => {
  const { session } = await load("session");
  const day = "2027-01-10";
  const due = (box, dueDay) => ({ box, due: dueDay, misses: 0, started: "2026-12-01" });
  const today = (box) => ({ box, due: "2027-01-11", misses: 0, started: day });
  const words = [
    word("a1", "A"),
    word("b1", "B"),
    word("a2", "A"),
    word("a3", "A"),
    word("b2", "B"),
    word("b3", "B"),
    word("a4", "A"),
  ];
  const groups = [{ name: "G", words: ["b2", "a3"] }];
  const data = { words, groups, links: [] };
  const progress = {
    words: {
      a1: due(2, "2027-01-09"),
      b1: due(2, "2027-01-09"),
      b3: today(1),
      a4: today(1),
    },
  };

  assert.deepEqual(session(data, progress, day, { newPerDay: 3, topic: "A" }), ["a1", "a3"]);
  assert.deepEqual(session(data, progress, day, { newPerDay: 3, topic: "B" }), ["b1", "b2"]);
  assert.deepEqual(session(data, progress, day, { newPerDay: 3 }), ["a1", "b1", "b2"]);
  assert.deepEqual(session(data, progress, day, { newPerDay: 3, topic: "Z" }), []);
});

test("C02.11: the 40 days give each day's session, and the boxes and due days after day 40", async () => {
  const { session, answerWord, addDays } = await load("session");
  const words = [
    word("a", "T", "2026-12-01"),
    word("b", "T", "2026-12-01"),
    word("c", "T", "2026-12-01"),
    word("d", "T", "2026-12-01"),
    word("e", "T", "2026-12-20"),
    word("f", "T", "2026-12-10"),
  ];
  const groups = [
    { name: "G1", words: ["b", "a"] },
    { name: "G2", words: ["c", "d"] },
  ];
  const data = { words, groups, links: [] };
  const misses = {
    2: ["d"],
    5: ["b"],
    26: ["a"],
  };

  const table = {
    1: ["b", "a"],
    2: ["a", "b", "c", "d"],
    3: ["c", "d", "f", "e"],
    4: ["e", "f"],
    5: ["a", "b"],
    6: ["b", "c", "d"],
    7: ["e", "f"],
    9: ["b"],
    12: ["a"],
    13: ["c", "d"],
    14: ["e", "f"],
    16: ["b"],
    26: ["a"],
    27: ["a", "c", "d"],
    28: ["e", "f"],
    30: ["a", "b"],
    37: ["a"],
  };
  const expected = Array.from({ length: 40 }, (_, i) => table[i + 1] ?? []);

  let progress = { words: {}, pairs: {} };
  const played = [];
  for (let i = 1; i <= 40; i++) {
    const date = addDays("2026-12-27", i - 1);
    const today = session(data, progress, date, { newPerDay: 2 });
    played.push(today);
    for (const w of today) {
      const knew = !(misses[i] ?? []).includes(w);
      progress = answerWord(progress, w, knew, date);
    }
  }
  assert.deepEqual(played, expected);

  const state = Object.fromEntries(
    Object.entries(progress.words).map(([w, s]) => [w, { box: s.box, due: s.due }]),
  );
  assert.deepEqual(state, {
    a: { box: 4, due: "2027-02-15" },
    b: { box: 5, due: "2027-02-24" },
    c: { box: 5, due: "2027-02-21" },
    d: { box: 5, due: "2027-02-21" },
    e: { box: 5, due: "2027-02-22" },
    f: { box: 5, due: "2027-02-22" },
  });
});

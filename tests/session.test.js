// What app/schedule.js does with the words due and the new words of a day (the spec's "The rules,
// exactly", C02.5, C02.7, C08.8 and C08.10). Each test loads the module inside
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

  assert.deepEqual(session(data, progress, day), ["u", "t", "w", "r", "s", "v", "p", "q"]);
  // A progress with no words yet: every word is new.
  let fromEmpty;
  assert.doesNotThrow(() => {
    fromEmpty = session(data, {}, day);
  }, "a progress with no words throws");
  assert.deepEqual(fromEmpty, ["u", "t", "w", "r", "s", "v", "p", "q"]);
});

test("C08.8: session gives every word to repeat, then every word not started, whatever newPerDay and the words started that day", async () => {
  const { session, answerWord } = await load("session");
  const D = "2027-01-10";
  const words = [
    word("d1", "A"),
    word("d2", "B"),
    ...["s1", "s2", "s3", "s4", "s5"].map((w) => word(w, "A")),
    ...["s6", "s7", "s8", "s9"].map((w) => word(w, "B")),
    word("n1", "A", "2026-12-15"),
    word("n2", "B"),
    word("n3", "A"),
    word("n4", "B", "2026-12-01"),
    word("n5", "A", ""),
  ];
  const data = { words, groups: [{ name: "G1", words: ["n3", "n2"] }], links: [] };
  const knew = ["s1", "s3", "s5", "s7", "s9"];

  for (const newPerDay of [0, 8]) {
    let progress = {
      version: 1,
      words: {
        d1: { box: 2, due: "2027-01-08", misses: 0, started: "2027-01-01" },
        d2: { box: 3, due: "2027-01-05", misses: 0, started: "2026-12-20" },
      },
      pairs: {},
      settings: { newPerDay, front: "English" },
    };
    for (const w of ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"]) {
      progress = answerWord(progress, w, knew.includes(w), D);
    }
    assert.deepEqual(
      session(data, progress, D),
      ["d2", "d1", "n3", "n2", "n4", "n1", "n5"],
      `newPerDay ${newPerDay}: every word to repeat, then every word not started`,
    );
    assert.deepEqual(
      session(data, progress, D, { topic: "A" }),
      ["d1", "n3", "n1", "n5"],
      `newPerDay ${newPerDay}: topic A`,
    );
    assert.deepEqual(
      session(data, progress, D, { topic: "B" }),
      ["d2", "n2", "n4"],
      `newPerDay ${newPerDay}: topic B`,
    );
    assert.deepEqual(
      session(data, progress, D, { topic: "Z" }),
      [],
      `newPerDay ${newPerDay}: topic Z`,
    );

    let after = answerWord(progress, "d2", true, D);
    after = answerWord(after, "d1", false, D);
    after = answerWord(after, "n3", false, D);
    assert.deepEqual(
      session(data, after, D),
      ["n2", "n4", "n1", "n5"],
      `newPerDay ${newPerDay}: a word answered on the day is not due on it again`,
    );
  }
});

test("C08.10: the 40 days give each day's session, and the boxes and due days after day 40", async () => {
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
  // The words answered each day beyond the ones due. The miss is in the loop: a, on day 12.
  const newOn = { 1: 3, 2: 0, 3: 1, 4: 0, 5: 2 };

  const table = {
    1: ["b", "a", "c", "d", "f", "e"],
    2: ["a", "b", "c", "d", "f", "e"],
    3: ["d", "f", "e"],
    4: ["d", "f", "e"],
    5: ["a", "b", "c", "f", "e"],
    6: ["e", "f"],
    7: ["d"],
    9: ["e", "f"],
    12: ["a", "b", "c"],
    13: ["a"],
    14: ["d"],
    16: ["a", "e", "f"],
    23: ["a"],
    26: ["b", "c"],
    28: ["d"],
    30: ["e", "f"],
    37: ["a"],
  };
  const expected = Array.from({ length: 40 }, (_, i) => table[i + 1] ?? []);

  let progress = { words: {}, pairs: {} };
  const played = [];
  for (let i = 1; i <= 40; i++) {
    const date = addDays("2026-12-27", i - 1);
    const today = session(data, progress, date);
    played.push(today);
    const due = today.filter((w) => progress.words[w] !== undefined);
    for (const w of today.slice(0, due.length + (newOn[i] ?? 0))) {
      progress = answerWord(progress, w, !(i === 12 && w === "a"), date);
    }
  }
  assert.deepEqual(played, expected, "the 40 days' sessions as played");

  const state = Object.fromEntries(
    Object.entries(progress.words).map(([w, s]) => [w, { box: s.box, due: s.due }]),
  );
  assert.deepEqual(
    state,
    {
      a: { box: 5, due: "2027-03-03" },
      b: { box: 5, due: "2027-02-20" },
      c: { box: 5, due: "2027-02-20" },
      d: { box: 5, due: "2027-02-22" },
      e: { box: 5, due: "2027-02-24" },
      f: { box: 5, due: "2027-02-24" },
    },
    "the boxes and due days after day 40",
  );
});

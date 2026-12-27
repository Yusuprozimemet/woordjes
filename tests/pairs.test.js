// What app/schedule.js does with the easy-to-confuse pairs (the spec's "The rules, exactly",
// C02.9 and C02.10). Each test loads the module inside itself, so that a missing function fails
// by an assertion and not by an import error.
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

const link = (from, to, over = {}) => ({
  from,
  to,
  kind: "easy to confuse",
  note: "n",
  sentence: "Ik [w] het.",
  other: "o",
  ...over,
});

const entry = (box) => ({ box, due: "2027-01-20", misses: 0, started: "2026-12-01" });

test("C02.9: readyPairs gives the easy-to-confuse links with a sentence whose words are known, new or due", async () => {
  const mod = await load("readyPairs");
  const { readyPairs, pairKey } = mod;
  assert.equal(typeof pairKey, "function", "no pairKey");
  const day = "2027-01-10";
  const words = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "m", "n", "p", "r"].map(
    (d) => word(d),
  );
  const links = [
    link("a", "b"),
    link("g", "h"),
    link("c", "d"),
    link("e", "f"),
    link("i", "r"),
    link("j", "k", { kind: "similar" }),
    link("m", "n", { sentence: "" }),
    link("p", "a"),
    link("x", "i"),
    link("i", "y"),
  ];
  const progress = {
    words: {
      a: entry(2),
      b: entry(3),
      c: entry(2),
      d: entry(5),
      e: entry(2),
      f: entry(2),
      g: entry(1),
      h: entry(2),
      i: entry(2),
      j: entry(2),
      k: entry(2),
      m: entry(2),
      n: entry(2),
      p: entry(2),
      x: entry(2),
      y: entry(2),
    },
    pairs: {
      [pairKey(links[0])]: { box: 2, due: "2027-01-10", misses: 0 },
      [pairKey(links[3])]: { box: 2, due: "2027-01-09", misses: 0 },
      [pairKey(links[7])]: { box: 2, due: "2027-01-11", misses: 0 },
    },
  };
  const data = { words, groups: [], links };
  const before = structuredClone(progress);

  const got = readyPairs(data, progress, day);
  assert.deepEqual(got, [links[0], links[2], links[3]]);
  assert.equal(got[0], links[0]);

  const noPairs = readyPairs(data, { words: progress.words }, day);
  assert.deepEqual(noPairs, [links[0], links[2], links[3], links[7]]);
  // A progress with no words yet: no pair is ready.
  let fromEmpty;
  assert.doesNotThrow(() => {
    fromEmpty = readyPairs(data, {}, day);
  }, "a progress with no words throws");
  assert.deepEqual(fromEmpty, []);

  assert.deepEqual(progress, before);
});

test("C02.10: answerPair moves the pair's box and, on a wrong answer, the From word's", async () => {
  const mod = await load("answerPair");
  const { answerPair, pairKey } = mod;
  assert.equal(typeof pairKey, "function", "no pairKey");
  const day = "2027-01-10";
  const link = {
    from: "weet",
    to: "ken",
    kind: "easy to confuse",
    note: "n",
    sentence: "Ik [weet] het.",
    other: "ken",
  };
  const swapped = { ...link, from: "ken", to: "weet" };
  const otherLink = { ...link, from: "omdat", to: "doordat" };
  const progress = {
    version: 1,
    settings: { newPerDay: 5 },
    words: {
      weet: { box: 3, due: "2027-01-12", misses: 2, started: "2026-12-01" },
      ken: { box: 4, due: "2027-01-15", misses: 1, started: "2026-12-02" },
    },
    pairs: {
      [pairKey(link)]: { box: 2, due: "2027-01-10", misses: 1 },
      [pairKey(otherLink)]: { box: 3, due: "2027-01-12", misses: 0 },
    },
  };
  const before = structuredClone(progress);
  assert.equal(pairKey(swapped), pairKey(link));
  assert.notEqual(pairKey(otherLink), pairKey(link));

  const r = answerPair(progress, link, true, day);
  assert.deepEqual(r.pairs[pairKey(link)], { box: 3, due: "2027-01-17", misses: 1 });
  assert.deepEqual(r.words, before.words);
  assert.deepEqual(r.pairs[pairKey(otherLink)], before.pairs[pairKey(otherLink)]);
  assert.equal(r.version, 1);
  assert.deepEqual(r.settings, { newPerDay: 5 });
  assert.equal(Object.keys(r.pairs).length, 2);

  assert.deepEqual(answerPair(progress, swapped, true, day), r);

  const w = answerPair(progress, link, false, day);
  assert.deepEqual(w.pairs[pairKey(link)], { box: 1, due: "2027-01-11", misses: 2 });
  assert.deepEqual(w.words.weet, {
    box: 1,
    due: "2027-01-11",
    misses: 2,
    started: "2026-12-01",
  });
  assert.deepEqual(w.words.ken, before.words.ken);
  assert.deepEqual(w.pairs[pairKey(otherLink)], before.pairs[pairKey(otherLink)]);
  assert.equal(w.version, 1);
  assert.deepEqual(w.settings, { newPerDay: 5 });

  const sw = answerPair(progress, swapped, false, day);
  assert.deepEqual(sw.words.ken, { box: 1, due: "2027-01-11", misses: 1, started: "2026-12-02" });
  assert.deepEqual(sw.words.weet, before.words.weet);

  const fresh = (box, misses) => ({
    words: progress.words,
    pairs: { [pairKey(link)]: { box, due: day, misses } },
  });
  const right = (box) => answerPair(fresh(box, 0), link, true, day).pairs[pairKey(link)];
  assert.deepEqual(right(1), { box: 2, due: "2027-01-13", misses: 0 });
  assert.deepEqual(right(3), { box: 4, due: "2027-01-24", misses: 0 });
  assert.deepEqual(right(4), { box: 5, due: "2027-02-09", misses: 0 });
  assert.deepEqual(right(5), { box: 5, due: "2027-02-09", misses: 0 });
  assert.deepEqual(answerPair(fresh(4, 0), link, false, day).pairs[pairKey(link)], {
    box: 1,
    due: "2027-01-11",
    misses: 1,
  });
  const newRight = answerPair({ words: progress.words }, link, true, day);
  assert.deepEqual(newRight.pairs[pairKey(link)], { box: 1, due: "2027-01-11", misses: 0 });
  const newWrong = answerPair({ words: progress.words }, link, false, day);
  assert.deepEqual(newWrong.pairs[pairKey(link)], { box: 1, due: "2027-01-11", misses: 1 });

  assert.deepEqual(answerPair({}, link, false, day).words, {
    weet: { box: 1, due: "2027-01-11" },
  });
  assert.deepEqual(progress, before);
});
